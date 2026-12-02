import type { Translations } from '@/i18n/types'

export const en = {
  anchors: { home: 'home', projects: 'projects' },
  meta: {
    home: {
      title: 'Manuel Bernabé Rodríguez | Backend Software Engineer (.NET)',
      description:
        'Portfolio of Manuel Bernabé Rodríguez, a .NET backend developer. Experience building APIs and integrations, with projects in architecture, testing and automation.',
      imageAlt: 'Manuel Bernabé Rodríguez’s portfolio, Backend Software Engineer (.NET). C# · .NET · ASP.NET Core.'
    },
    clashOfClans: {
      title: 'Clash of Clans API | elmanueh'
    },
    notFound: {
      title: 'Page not found | elmanueh'
    }
  },
  header: {
    home: 'Home',
    projects: 'Projects',
    homeAria: 'elmanueh — Home',
    navigationAria: 'Main navigation',
    languageSelectorAria: 'Select language',
    switchTo: { es: 'Switch to Spanish', en: 'Switch to English' }
  },
  hero: {
    location: 'Orihuela, Alicante, Spain',
    summary:
      'I design and build maintainable REST APIs and enterprise software, with a particular interest in software architecture, automation and infrastructure.',
    stackLead: 'My core stack is',
    cvLabel: 'View CV',
    profileAria: 'Profile of Manuel Bernabé Rodríguez',
    profileAlt: 'Portrait of Manuel Bernabé Rodríguez',
    focusEyebrow: 'Focus',
    focusTitle: 'Backend and architecture',
    focusDescription: 'Maintainable services, system integration and delivery lifecycle automation.'
  },
  projects: {
    eyebrow: 'Portfolio',
    title: 'Projects',
    description: 'Academic and personal work focused on backend development, architecture, data and web applications.',
    cardEyebrow: 'Project',
    previewAlt: 'Preview of',
    technologiesLabel: 'Technologies used in',
    linkLabels: {
      source: 'View source code',
      app: 'View application'
    }
  },
  projectDetail: {
    eyebrow: 'Case study',
    onThisPage: 'On this page',
    backToProjects: 'Back to projects',
    openCaseStudy: 'View case study for',
    emptyTitle: 'Coming soon',
    emptyDescription: 'More details about this project.',
    enlargeImage: 'Enlarge image',
    closeImage: 'Close image',
    imagePreview: 'Enlarged image'
  },
  github: {
    lastCommit: 'Last updated',
    loadingData: 'Loading project data',
    dataUnavailable: 'Project data could not be loaded. Reload the page to try again.',
    activityUnavailable: 'Project activity could not be loaded.',
    valueUnavailable: 'Unavailable',
    noCommits: 'No commits',
    activityPeriod: 'Activity over the last 3 months',
    present: 'Present',
    repository: 'Repository',
    publicRepository: 'Public',
    privateRepository: 'Private',
    latestRelease: 'Version',
    componentReleases: 'Component versions',
    projectRelease: 'Project',
    noReleases: 'No version'
  },
  social: {
    github: "Manuel's GitHub profile",
    linkedin: "Manuel's LinkedIn profile",
    mail: 'Email contacto@elmanueh.es'
  },
  notFound: {
    eyebrow: 'Page not found',
    heading: 'This page does not exist.',
    description: 'It may have moved or the address may be incorrect. Either way, there is nothing to show here.',
    backHome: 'Back to home',
    navigationAria: 'Continue browsing'
  },
  clashOfClans: {
    heading: 'Clash Of Clans',
    searchPrefix: 'Look up information about a',
    searchHighlight: 'clan',
    searchButton: 'SEARCH',
    columns: {
      Clan: 'Clan',
      Player: 'Player',
      Name: 'Name',
      Role: 'Role',
      TownHall: 'TH',
      LootCapital: 'Capital +',
      AddCapital: 'Capital -',
      ClanGames: 'Games',
      WarPreference: 'War',
      WarAttacks: 'War attacks'
    },
    values: { member: 'Member', admin: 'Elder', coLeader: 'Co-leader', leader: 'Leader', in: 'Yes', out: 'No' },
    fetchError: 'The clan data could not be loaded.'
  }
} satisfies Translations
