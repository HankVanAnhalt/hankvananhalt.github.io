<script setup lang="ts">
defineProps<{
  reverse?: boolean
}>()

const icons = [
  'i-simple-icons:github',
  'i-simple-icons:gitlab',
  'i-simple-icons:jira',
  'i-simple-icons:confluence',
  'i-cbi:abletonlive',
  'i-simple-icons:juce',
  'i-simple-icons:protools',
  'i-simple-icons:cplusplus',
  'i-simple-icons:dotnet',
  'i-simple-icons:vuedotjs',
  'i-simple-icons:typescript',
  'i-simple-icons:webgl',
  'i-simple-icons:tailwindcss',
  'i-simple-icons:daisyui',
  'i-simple-icons:python',
  'i-simple-icons:nuxt',
  'i-simple-icons:astro',
  'i-simple-icons:swift',
  'i-simple-icons:android',
  'i-simple-icons:ios',
  'i-simple-icons:unity',
  'i-simple-icons:fmod',
  'i-simple-icons:blender',
  'i-simple-icons:oculus',
  'i-mage:adobe',
  'i-streamline-logos:affinity-designer-logo-solid',
  'i-game-icons:guitar-bass-head'
]
</script>

<template>
  <UMarquee
    :reverse="reverse"
    :ui="{
      root: '[--duration:60s]',
      content: 'motion-reduce:[animation-play-state:paused]'
    }"
  >
    <UIcon v-for="icon in icons" :key="icon" :name="icon" class="size-10 shrink-0" />
  </UMarquee>
</template>
