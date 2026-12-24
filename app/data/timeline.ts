import type { RichTextPart } from '~/types/rich-text'

export interface TimelineEntry {
  date: string
  /** Shown after the date, e.g. the type of employment. */
  note?: string
  title: string
  org: { label: string, to: string }
  description?: string | RichTextPart[]
}

// Newest first.
export const experience: TimelineEntry[] = [
  {
    date: '2026 – present',
    note: 'Part-time',
    title: 'Software Engineer & Sound Designer',
    org: { label: 'LogoSonic', to: 'https://logo-sonic.com/' },
    description: [
      'Max Planck spin-off. Sole developer of the ',
      { label: 'LogoSonic iOS app', to: 'https://apps.apple.com/de/app/logosonic-mimik-training/id6818601432' },
      ', which turns facial expressions into music in real time.'
    ]
  },
  {
    date: '2024 – present',
    note: 'Part-time',
    title: 'Software Engineer & Sound Designer',
    org: { label: 'JYMMiN', to: 'https://jymmin.com/' },
    description: [
      'Sole developer of serious games in health tech, including ',
      { label: 'SQUATS', to: 'https://play.google.com/store/apps/details?id=com.JYMMiNGmbH.JYMMiN_SQUATS&hl=en' },
      ', from architecture to store release.'
    ]
  },
  {
    date: '2021 – 2024',
    note: 'Working student',
    title: 'Media Designer',
    org: { label: 'Deutsche Telekom MMS', to: 'https://www.telekom-mms.com/' },
    description: 'Explainer films end to end: vector art, motion graphics, narration, sound design and original music.'
  },
  {
    date: '2016 – 2021',
    note: 'Working student',
    title: '1st-Level Tech Support',
    org: { label: 'MAGIX', to: 'https://www.magix.com/' },
    description: 'Supported users of professional audio and video editing software, reproduced bugs and tested pre-release builds.'
  },
  {
    date: '2015',
    note: 'Internship',
    title: 'Audio Producer',
    org: { label: 'Funkhaus Halle', to: 'https://www.funkhaus-halle.de/' }
  }
]

export const education: TimelineEntry[] = [
  {
    date: '2024',
    title: 'M.Sc. Media Computer Science',
    org: { label: 'TU Dresden', to: 'https://tu-dresden.de/?set_language=en' },
    description: 'Immersive Media & Audio.\nThesis: Spectral Games, a multiplayer study on spectrogram perception.'
  },
  {
    date: '2020',
    title: 'B.Sc. Media Computer Science',
    org: { label: 'TU Dresden', to: 'https://tu-dresden.de/?set_language=en' },
    description: 'Computer Science & Media Design.\nThesis: Visualization of Multiple Spectrograms, combining several audio sources into one interactive view.'
  },
  {
    date: '2015',
    title: 'Advanced Level Certificate in Classical Guitar',
    org: { label: 'German Association of Music Schools', to: 'https://www.musikschulen.de/' },
    description: [
      'Classical guitar, orchestra, ensemble and music theory at ',
      { label: 'Music School "Heinrich Berger", Coswig', to: 'https://musikschule-coswig-anhalt.de/Startseite/' },
      '.\nAdvanced tuition in electric guitar at ',
      { label: 'Music School "Kurt Weill", Dessau', to: 'https://verwaltung.dessau-rosslau.de/musikschule.html' },
      '.'
    ]
  }
]
