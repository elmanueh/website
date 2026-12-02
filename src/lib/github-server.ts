import type { ComponentRelease, RepositoryMetadata } from '@/types/github'

const TTL = 15 * 60 * 1000
const ACTIVITY_BLOCKS = 13
const ACTIVITY_INTERVAL = 7 * 24 * 60 * 60 * 1000
const ACTIVITY_ANCHOR = Date.UTC(1970, 0, 5)
const REQUEST_TIMEOUT = 10_000
const ACTIVITY_TIMEOUT = 20_000
const MAX_ACTIVITY_PAGES = 50
const RELEASE_TIMEOUT = 15_000
const MAX_RELEASE_PAGES = 50
const cache = new Map<string, { data: RepositoryMetadata; expiresAt: number }>()
const pending = new Map<string, Promise<RepositoryMetadata>>()
let retryAt = 0

async function github(path: string, token: string | undefined, timeout = REQUEST_TIMEOUT) {
  if (!token) throw new Error('GitHub token is not configured')
  if (Date.now() < retryAt) throw new Error('GitHub requests are temporarily paused')
  const response = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2026-03-10'
    },
    signal: AbortSignal.timeout(timeout)
  })
  if (
    response.status === 429 ||
    (response.status === 403 &&
      (response.headers.has('retry-after') || response.headers.get('x-ratelimit-remaining') === '0'))
  ) {
    const delay = Number(response.headers.get('retry-after'))
    const reset = Number(response.headers.get('x-ratelimit-reset')) * 1000 || 0
    retryAt = delay > 0 ? Date.now() + delay * 1000 : Math.max(reset, Date.now() + 60_000)
  }
  return response
}

function getActivityBlockStart(timestamp: number): number {
  return ACTIVITY_ANCHOR + Math.floor((timestamp - ACTIVITY_ANCHOR) / ACTIVITY_INTERVAL) * ACTIVITY_INTERVAL
}

function createActivityPeriods(timestamp: number) {
  // Fixed Monday-to-Sunday weeks. Shift the window only when a new block begins.
  const currentStart = getActivityBlockStart(timestamp)
  // Twelve completed weeks (84 days) plus the current week approximate three months.
  const start = currentStart - (ACTIVITY_BLOCKS - 1) * ACTIVITY_INTERVAL
  const periods = Array.from({ length: ACTIVITY_BLOCKS }, (_, index) => ({
    start: new Date(start + index * ACTIVITY_INTERVAL).toISOString(),
    end: new Date(start + (index + 1) * ACTIVITY_INTERVAL - 1).toISOString(),
    isCurrent: start + index * ACTIVITY_INTERVAL === currentStart,
    commits: 0
  }))
  return { start, periods }
}

async function fetchActivity(
  path: string,
  token: string | undefined,
  hasCommits: boolean
): Promise<RepositoryMetadata['activity']> {
  const now = new Date()
  const end = now.getTime()
  const { start, periods } = createActivityPeriods(end)
  if (!hasCommits) return periods
  const query = new URLSearchParams({
    since: new Date(start).toISOString(),
    until: now.toISOString(),
    per_page: '100'
  })

  // Bound API work; omit the chart rather than return an incomplete history.
  const deadline = Date.now() + ACTIVITY_TIMEOUT
  for (let page = 1; page <= MAX_ACTIVITY_PAGES; page++) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) return null
    const response = await github(`${path}/commits?${query}&page=${page}`, token, Math.min(REQUEST_TIMEOUT, remaining))
    if (response.status === 409) return page === 1 ? periods : null
    if (!response.ok) return null
    const commits = (await response.json()) as { commit?: { committer?: { date?: unknown } } }[]
    if (!Array.isArray(commits)) return null
    for (const commit of commits) {
      const date = commit.commit?.committer?.date
      const timestamp = typeof date === 'string' ? Date.parse(date) : Number.NaN
      if (Number.isNaN(timestamp)) return null
      if (timestamp >= start && timestamp <= end) {
        const period = periods[Math.floor((timestamp - start) / ACTIVITY_INTERVAL)]
        period.commits++
      }
    }
    if (!response.headers.get('link')?.includes('rel="next"')) return periods
  }
  return null
}

async function fetchMetadata(repository: string, token: string | undefined): Promise<RepositoryMetadata> {
  const path = `/repos/${repository.split('/').map(encodeURIComponent).join('/')}`
  // Refresh visibility on cache misses; expired metadata is never served.
  const response = await github(path, token)
  if (!response.ok) throw new Error('Repository metadata is unavailable')
  const repo = (await response.json()) as { private?: unknown }
  if (typeof repo.private !== 'boolean') throw new Error('Invalid repository visibility')

  const updatedAt = await fetchLatestCommitDate(path, token)
  const [activity, releases] = await Promise.all([
    fetchActivity(path, token, updatedAt !== null).catch(() => null),
    fetchLatestReleases(path, token).catch(() => null)
  ])
  return {
    updatedAt,
    sourceUrl: repo.private ? null : `https://github.com/${repository}`,
    visibility: repo.private ? 'private' : 'public',
    releases,
    activity
  }
}

async function fetchLatestCommitDate(path: string, token: string | undefined): Promise<string | null> {
  const response = await github(`${path}/commits?per_page=1`, token)
  if (response.status === 409) return null
  if (!response.ok) throw new Error('Repository commits are unavailable')
  const commits = (await response.json()) as { commit?: { committer?: { date?: unknown } } }[]
  const date = commits[0]?.commit?.committer?.date
  if (typeof date !== 'string' || Number.isNaN(Date.parse(date))) {
    throw new TypeError('Invalid commit date')
  }
  return date
}

type GithubRelease = {
  tag_name: string
  draft: boolean
  prerelease: boolean
  published_at: string | null
}

function selectLatestReleases(releases: GithubRelease[]): ComponentRelease[] {
  const latest = new Map<string | null, ComponentRelease>()
  const published = releases
    .filter((release) => !release.draft && !release.prerelease && release.published_at !== null)
    .sort((a, b) => Date.parse(b.published_at ?? '') - Date.parse(a.published_at ?? ''))

  for (const release of published) {
    // Standalone: v1.2.3; component: frontend/v1.2.3.
    const match = /^(?:([a-z0-9-]+)\/)?(v\d+\.\d+\.\d+)$/.exec(release.tag_name)
    if (!match) continue

    const component = match[1] ?? null
    if (!latest.has(component)) {
      latest.set(component, { component, version: match[2] })
    }
  }

  return [...latest.values()].sort((a, b) => (a.component ?? '').localeCompare(b.component ?? ''))
}

async function fetchLatestReleases(path: string, token: string | undefined): Promise<ComponentRelease[] | null> {
  const releases: GithubRelease[] = []
  const deadline = Date.now() + RELEASE_TIMEOUT

  for (let page = 1; page <= MAX_RELEASE_PAGES; page++) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) return null
    const response = await github(
      `${path}/releases?per_page=100&page=${page}`,
      token,
      Math.min(REQUEST_TIMEOUT, remaining)
    )
    if (!response.ok) return null
    const entries = (await response.json()) as GithubRelease[]
    if (!Array.isArray(entries)) return null
    releases.push(...entries)

    if (!response.headers.get('link')?.includes('rel="next"')) {
      return selectLatestReleases(releases)
    }
  }

  // Never present a partially scanned release history as complete.
  return null
}

export function getRepositoryMetadata(repository: string, token: string | undefined): Promise<RepositoryMetadata> {
  const cached = cache.get(repository)
  if (cached && cached.expiresAt > Date.now()) return Promise.resolve(cached.data)
  const existing = pending.get(repository)
  if (existing) return existing
  const request = fetchMetadata(repository, token)
    .then((data) => {
      cache.set(repository, { data, expiresAt: Date.now() + TTL })
      return data
    })
    .finally(() => pending.delete(repository))
  pending.set(repository, request)
  return request
}

// Browser caching shares the server's expiry instead of extending it another 15 minutes.
export function getRepositoryMetadataMaxAge(repository: string): number {
  const cached = cache.get(repository)
  return cached ? Math.max(0, Math.floor((cached.expiresAt - Date.now()) / 1000)) : 0
}
