<script setup lang="ts">
import type { PageFeatureProps } from '@nuxt/ui'
import type { RichTextPart } from '~/types/rich-text'

// A feature with `parts` renders them as its description, in order: plain text, inline links and
// highlighted terms (see the #features slot below). A whole-feature `to` would not work there: its
// overlay link covers the card and swallows clicks on inner links.
type AboutFeature = PageFeatureProps & { parts?: RichTextPart[] }

const features: AboutFeature[] = [
  {
    title: 'Coordinates',
    icon: 'i-material-symbols:location-on-rounded',
    ui: { description: 'whitespace-pre-line' },
    parts: [
      { term: 'Base:' }, ' Berlin, Germany\n',
      { term: 'Lang:' }, ' German (native), English (fluent)\n',
      { term: 'Work:' }, ' Remote, Hybrid'
    ]
  },
  {
    title: 'Core Stack',
    icon: 'i-material-symbols:memory',
    ui: { description: 'whitespace-pre-line' },
    parts: [
      { term: 'Code:' }, ' C++ (JUCE, RP2350, TinyUSB), C# (Unity, FMOD), Python, Swift, TypeScript (Nuxt, Astro)\n',
      { term: 'Assets:' }, ' Ableton, Pro Tools, FMOD Studio, Adobe CC, Affinity, Blender\n',
      { term: 'Ship:' }, ' Git (GitHub, GitLab), CI/CD (GitHub Actions), internal & external test tracks, App Store & Google Play releases'
    ]
  },
  {
    title: 'How do you work?',
    description: 'Like jazz: learn the rules, then improvise. You never stop learning, whether in music, cooking, skating or code.',
    icon: 'i-game-icons:saxophone'
  },
  {
    title: "What's your take on AI?", 
    description: 'Accelerate thinking & streamline workflows to spend more time on what matters: building, testing and shipping. Hands-on with Hugging Face models and local LLMs.', 
    icon: 'i-hugeicons:artificial-intelligence-04'
  },
  {
    title: 'What else?', 
    description: 'Fueled by 909s, guitars, steez and world cuisine. Built in the 90s, refined by Y2K & remastered ever since.', 
    icon: 'i-material-symbols:person-heart'
  },
  {
    title: 'My kryptonite?',
    parts: [
      'Too many passions, too few hours. And a totally-under-control case of ',
      { label: 'Gear Acquisition Syndrome', to: 'https://unipress.hud.ac.uk/plugins/books/27/' },
      '.'
    ],
    icon: 'i-material-symbols:diamond' // a green crystal, like the real thing
  }
]

const featureItems = features.map(({ parts, ...props }) => ({ props, parts }))

</script>

<template>
  <UPageSection
    description="My artistic foundation started with years of classical guitar training up to the highest music school level — a discipline that sparked my curiosity for the mechanics and effects of sound. That passion soon branched out from strings to silicon, leading me deep into digital signal processing and synthesizing, professional editing software, game engines and immersive media. The strings never left, though: they matter more than ever. Today I work where these worlds meet: from microcontroller audio and DSP to game engines and shipped apps, speaking the language of both developers and artists. Let's shape the future of entertainment and creative software! 🚀"
    :ui="
    {
      description: 'text-left'
    }"
  >
    <template #title>
      <SectionTitle class="gap-[2.5vw]">
        <span>Meet the Chef</span>
        <UIcon name="i-noto:cook" />
      </SectionTitle>
    </template>

    <template #features>
      <UPageFeature v-for="{ props, parts } in featureItems" :key="props.title" as="li" v-bind="props">
        <template v-if="parts" #description>
          <RichText :parts="parts" />
        </template>
      </UPageFeature>
    </template>
  </UPageSection>
</template>