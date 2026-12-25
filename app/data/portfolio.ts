export interface PortfolioTool {
  name: string
  icon: string
}

export interface PortfolioProject {
  name: string
  description: string
  cover: string
  to?: string
  tools?: PortfolioTool[]
}

export interface PortfolioTab {
  value: string
  label: string
  icon: string
  projects: PortfolioProject[]
}

const tools = {
  vue: { name: 'Vue.js', icon: 'i-simple-icons:vuedotjs' },
  nuxt: { name: 'Nuxt', icon: 'i-simple-icons:nuxtdotjs' },
  typescript: { name: 'TypeScript', icon: 'i-simple-icons:typescript' },
  astro: { name: 'Astro', icon: 'i-simple-icons:astro' },
  tailwind: { name: 'Tailwind CSS', icon: 'i-simple-icons:tailwindcss' },
  daisyui: { name: 'daisyUI', icon: 'i-simple-icons:daisyui' },
  unity: { name: 'Unity', icon: 'i-simple-icons:unity' },
  oculus: { name: 'Meta Quest', icon: 'i-simple-icons:oculus' },
  csharp: { name: 'C#', icon: 'i-simple-icons:csharp' },
  steam: { name: 'Steam Audio', icon: 'i-simple-icons:steam' },
  fmod: { name: 'FMOD', icon: 'i-simple-icons:fmod' },
  blender: { name: 'Blender', icon: 'i-simple-icons:blender' },
  juce: { name: 'JUCE', icon: 'i-simple-icons:juce' },
  cpp: { name: 'C++', icon: 'i-simple-icons:cplusplus' },
  affinity: { name: 'Affinity Designer', icon: 'i-streamline-logos:affinity-designer-logo-solid' },
  dj: { name: 'Pioneer DJ', icon: 'i-simple-icons:pioneerdj' },
  mixcloud: { name: 'Mixcloud', icon: 'i-simple-icons:mixcloud' },
  afterEffects: { name: 'After Effects', icon: 'i-mage:after-effects' },
  illustrator: { name: 'Illustrator', icon: 'i-mage:illustrator' },
  premiere: { name: 'Premiere Pro', icon: 'i-mage:premier-pro' },
  ableton: { name: 'Ableton', icon: 'i-cbi:abletonlive' },
  proTools: { name: 'Pro Tools', icon: 'i-simple-icons:protools' }
} satisfies Record<string, PortfolioTool>

export const portfolioTabs: PortfolioTab[] = [
  {
    value: 'programming',
    label: 'Programming',
    icon: 'i-lucide-code',
    projects: [
      {
        name: 'Spectral Games',
        description: "A web multiplayer game as a proof-of-concept for my Master's thesis, which investigates spectrogram perception through gamified studies. Your mission: Destroy the repetition sign and escape the notation system by solving the missing notes!",
        cover: '/covers/SpectralGames.png',
        to: 'https://www.youtube.com/watch?v=gIygX2AgAlg',
        tools: [tools.vue, tools.nuxt, tools.typescript]
      },
      {
        name: 'Sonic Structures',
        description: 'In a 1:1 Mixed Reality model of the Kulturpalast Dresden (Germany), visitors could move freely through the building wearing the Meta Quest 2 VR Headset. Your mission: create and pump up objects using sound, e.g. claps, shouts, or even farts. Then, push the objects around until all recorded sounds are played back. Publicly exhibited.',
        cover: '/covers/SonicStructures.png',
        to: 'https://www.youtube.com/watch?v=OtWQO-z2nW4',
        tools: [tools.unity, tools.oculus, tools.csharp]
      },
      {
        name: 'Enlarged Resonators',
        description: "An investigation into HRTF-based 3D audio using SteamAudio, utilizing a custom guitar model built in Blender. The core concept: How do shape and material impact sound? This application could serve as a prototyping tool for guitar manufacturing, allowing for the testing of experimental shapes without wasting wood.",
        cover: '/covers/EnlargedResonators.png',
        to: 'https://www.youtube.com/watch?v=bH3eeVFouNU',
        tools: [tools.unity, tools.steam, tools.fmod, tools.blender, tools.csharp]
      },
      {
        name: 'Earconizer',
        description: "This web application serves as a sample structure manager, synthesizing interdependent, layered earcons. The aim of this project is to investigate how earcons can convey semantic qualities similar to their visual counterparts—icons. A specific use case could be the sonification and scoring of interactive audio contexts, such as video games. Click or tap here to read our full paper.",
        cover: '/covers/Earcons.webp',
        to: 'https://dl.gi.de/items/5a918cec-c9e8-4c64-a719-ab774bdd1441',
        tools: [tools.vue, tools.nuxt, tools.typescript]
      },
      {
        name: 'Emotion Glyphs',
        description: "Finding the right sample is one of the most time-consuming tasks in music production, as traditional text-based filtering fails to capture a sound's true vibe. This web application introduces an alternative search method. By allowing producers to define audio characteristics via visual cues rather than words, it eliminates the subjective ambiguity inherent in the emotional evaluation of sound.",
        cover: '/covers/EmotionGlyphs.png',
        to: 'https://www.youtube.com/watch?v=asr4DOTdstE',
        tools: [tools.vue, tools.nuxt, tools.typescript]
      },
      {
        name: 'Basic EQ',
        description: 'A compact JUCE equalizer plugin in C++, exploring filter design, real-time parameter handling and plugin architecture.',
        cover: '/covers/BasicEQ.png',
        to: 'https://github.com/HankVanAnhalt/BasicEQ-Juce',
        tools: [tools.juce, tools.cpp]
      },
      {
        name: 'Adaptive DMX',
        description: 'This full-stack application serves as an adaptive DMX light controller that reacts dynamically to audio input. It is especially useful for live performances and visual entertainment, eliminating the need for a dedicated event technician.',
        cover: '/covers/DMX.png',
        to: 'https://www.youtube.com/watch?v=JrV1AWGM4yY',
        tools: [tools.vue, tools.nuxt, tools.typescript, tools.cpp]
      },
      {
        name: 'Hair Salon Website',
        description: 'A website for a hair salon, with services, opening hours and contact details at a glance. Built as a lightweight static site in Astro and hooked up to Pages CMS, so content can be edited without touching code.',
        cover: '/covers/HairSalon.png',
        to: 'https://friseursalon-olga-hanke.github.io',
        tools: [tools.astro, tools.tailwind, tools.daisyui]
      }
    ]
  },
  {
    value: 'media-design',
    label: 'Media Design',
    icon: 'i-lucide-palette',
    projects: [
      {
        name: 'Vinyl Face',
        description: "My logo. Inspired by the sound of vinyl and the 90s house scene, it can't wait to get behind the decks. 🪩 Wanna hear some DJ sets? Just click or tap on it.",
        cover: '/covers/Logo2.png',
        to: 'https://www.mixcloud.com/haenk-music/',
        tools: [tools.affinity, tools.dj, tools.mixcloud]
      },
      {
        name: 'Educational Cartoon',
        description: 'While working at Deutsche Telekom MMS, I independently created an animated movie focused on social engineering and digital safety. Managing the entire creation process alone — from asset creation, rigging and composing to color grading, audio production and sound scoring — this project was a fantastic opportunity to unite my various passions within media production.',
        cover: '/covers/Movie.png',
        to: 'https://www.youtube.com/watch?v=quQXdv5782M&list=PLJv-LhpWtkEd1CBosmlYyWit2J6yNluOJ&index=1',
        tools: [tools.afterEffects, tools.illustrator, tools.premiere, tools.ableton, tools.proTools]
      },
      {
        name: 'Escape Room',
        description: "Vector art designed for room identification at a Deutsche Telekom MMS team event.",
        cover: '/covers/EscapeRoom.png',
        tools: [tools.illustrator]
      },
      {
        name: 'Guitar Model',
        description: "A Blender model of an acoustic guitar, featuring a fully detailed interior of the resonance chamber. This served as the foundation for my 3D audio experiments found in the Programming Tab of this section.",
        cover: '/covers/GuitarBlender.png',
        tools: [tools.blender]
      },
      {
        name: 'Exploded View',
        description: "A conceptual illustration from my Data Visualization course. The exploded view shows the assembly instructions used to build a physical data visualization model out of 3D printed pieces.",
        cover: '/covers/ExplodedView.png',
        tools: [tools.illustrator]
      }
    ]
  }
]
