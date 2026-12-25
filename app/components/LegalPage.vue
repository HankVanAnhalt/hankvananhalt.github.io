<script setup lang="ts">
const { title } = defineProps<{
  title: string
}>()

// Reachable without JavaScript and linkable, but kept out of search results: the pages contain a private address.
useSeoMeta({
  title: `${title} – HÆNK.`,
  ogTitle: `${title} – HÆNK.`,
  robots: 'noindex'
})
</script>

<template>
  <article class="max-w-3xl mx-auto py-16">
    <UButton to="/" label="Back" icon="i-lucide-arrow-left" color="neutral" variant="link" class="p-0 mb-8" />

    <h1 class="text-3xl font-bold mb-8 text-highlighted">
      {{ title }}
    </h1>

    <div class="space-y-4 text-sm text-toned leading-relaxed">
      <slot />
    </div>
  </article>
</template>
