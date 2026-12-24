<script setup lang="ts">
import { whatsNewCards } from '~/data/whats-new'

// One carousel for both orientations: the layout switches purely in CSS (portrait: / landscape: variants),
// so the prerendered HTML is already correct for every device and only one autoplay timer runs.

// The carousel centers the active card; the neighbours peeking in on both sides fade out towards the edges.
// --peek is how much of the viewport each neighbour takes: (100% - card basis) / 2.
const fadingViewport = '[mask-image:linear-gradient(to_right,transparent,black_var(--peek),black_calc(100%_-_var(--peek)),transparent)]'

const carouselUi = {
  viewport: `${fadingViewport} [--peek:10%] sm:[--peek:25%] landscape:[--peek:25%]`,
  container: 'items-stretch',
  item: 'basis-4/5 sm:basis-1/2 landscape:basis-1/2 px-2 landscape:px-3',
  // Further below the cards than the theme's -bottom-7; the wrapper's bottom padding (pb-12) reserves the space.
  dots: '-bottom-11'
}

// Autoplay starts only in the browser and only without prefers-reduced-motion; it pauses while hovered or focused
// and stops for good once the visitor drags, clicks or uses the dots.
const autoplay = ref<false | { delay: number, stopOnMouseEnter: boolean }>(false)
onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    autoplay.value = { delay: 8000, stopOnMouseEnter: true }
  }
})

// Same as orientation="horizontal" (which only kicks in at lg), but limited to landscape screens.
const cardUi = {
  container: 'landscape:lg:grid-cols-2 landscape:lg:items-center',
  wrapper: 'landscape:h-full'
}
</script>

<template>
  <UPageSection>
    <template #title>
      <SectionTitle class="gap-[5vw]">
        <UIcon name="i-noto:cooking" class="text-[1.6em] shrink-0 select-none" />
        <span class="block"> What's<br>cookin' </span>
        <span class="text-[2.1em]">?</span>
      </SectionTitle>
    </template>

    <div class="w-full pt-8 pb-12">
      <UCarousel
        v-slot="{ item }"
        :items="whatsNewCards"
        loop
        dots
        :autoplay="autoplay"
        :ui="carouselUi"
      >
        <UPageCard
          :title="item.title"
          :description="item.description"
          :icon="item.icon"
          :to="item.to"
          target="_blank"
          variant="soft"
          class="h-full"
          :ui="cardUi"
        >
          <NuxtImg
            :src="item.img"
            :alt="item.title"
            preset="card"
            loading="lazy"
            class="rounded-lg aspect-square object-contain portrait:mx-auto landscape:max-h-40 landscape:md:max-h-full"
          />
        </UPageCard>
      </UCarousel>
    </div>
  </UPageSection>
</template>
