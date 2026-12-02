export interface ComponentRelease {
  component: string | null
  version: string
}

export interface RepositoryMetadata {
  updatedAt: string | null
  sourceUrl: string | null
  visibility: 'public' | 'private'
  releases: ComponentRelease[] | null
  activity: { start: string; end: string; isCurrent: boolean; commits: number }[] | null
}
