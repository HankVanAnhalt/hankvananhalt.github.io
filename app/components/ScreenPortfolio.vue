<script setup lang="ts">
import { portfolioTabs } from '~/data/portfolio'
import generatedAspectRatios from '~/data/portfolio-aspect-ratios.generated.json'

const aspectRatios: Record<string, string> = generatedAspectRatios

// Projects shown per tab before "Show More".
const COLLAPSED_COUNT = 3

const selectedTab = ref('programming')

const isExpanded = ref(false)

watch(selectedTab, () => {
  isExpanded.value = false
})
</script>

<template>
  <UPageSection>
    <template #title>
      <SectionTitle class="gap-[2.5vw]">
        <span>Spice Rack</span>
        <UIcon name="i-noto:hot-pepper" />
      </SectionTitle>
    </template>

    <!-- Every project is in the prerendered HTML, so crawlers see them all: the inactive tab and the collapsed
         cards are only hidden. Their lazy images still load only once they are shown. -->
    <UTabs v-model="selectedTab" :items="portfolioTabs" :unmount-on-hide="false" class="w-full">
      <template #content="{ item }">
        <div class="w-full flex flex-col gap-8 mt-6">
          <UPageList class="w-full gap-5">

            <UPageCard 
              v-for="(project, index) in item.projects"
              :class="isExpanded || index < COLLAPSED_COUNT ? undefined : 'hidden'"
              :key="project.name" 
              :description="project.description"
              :to="project.to" 
              target="_blank" 
              orientation="horizontal" 
              reverse
            >
              <template #title>
                <div class="flex flex-col gap-2">
                  <!-- relative z-10 lifts the icons above the card's full-size link overlay so tooltips get hover -->
                  <div v-if="project.tools?.length" class="relative z-10 flex gap-2 items-center w-fit">
                    <UTooltip v-for="tool in project.tools" :key="tool.name" :text="tool.name">
                      <UIcon :name="tool.icon" :aria-label="tool.name" role="img" class="text-primary" />
                    </UTooltip>
                  </div>
                  <span class="text-xl font-bold text-highlighted">
                    {{ project.name }}
                  </span>
                </div>
              </template>
              <NuxtImg
                :src="project.cover"
                :alt="project.name"
                preset="cover"
                loading="lazy"
                :style="{ aspectRatio: aspectRatios[project.cover] }"
                class="w-full max-h-96 object-contain rounded-lg"
              />
            </UPageCard>

          </UPageList>

          <div v-if="item.projects.length > COLLAPSED_COUNT" class="flex justify-center mt-4">
            <UButton
              :label="isExpanded ? 'Show Less' : 'Show More'"
              :icon="isExpanded ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down'"
              variant="soft"
              @click="isExpanded = !isExpanded"
            />
          </div>
        </div>
      </template>
    </UTabs>
  </UPageSection>
</template>