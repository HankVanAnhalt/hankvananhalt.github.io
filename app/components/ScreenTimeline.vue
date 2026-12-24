<script setup lang="ts">
import { owner } from '~/data/site'
import { education, experience } from '~/data/timeline'

const columns = [
  { heading: 'Experience', icon: 'i-material-symbols:work-history', items: experience },
  { heading: 'Education', icon: 'i-material-symbols:history-edu', items: education }
]

// UTimeline colours every step before the active one, so marking the last step active paints the whole line green.
// Without icons the indicators shrink from avatars to dots, centred on the first line (the date, 20px high).
const timelineUi = {
  indicator: 'size-3 mt-1',
  wrapper: 'mt-0',
  date: 'text-sm/5',
  title: 'text-base',
  description: 'text-sm/6 pb-8 whitespace-pre-line'
}

// The last section closes the page: contact centred, back-to-top on the right of a 3-column grid (see :ui below).
const mailto = `mailto:${owner.email}`
</script>

<template>
  <UPageSection :ui="{ footer: 'mt-24', links: 'grid grid-cols-3 items-center' }">
    <template #title>
      <SectionTitle class="gap-[2.5vw]">
        <span>Slow Cooked</span>
        <UIcon name="i-noto:pot-of-food" />
      </SectionTitle>
    </template>

    <template #body>
      <div class="grid gap-12 md:grid-cols-2">
        <div v-for="column in columns" :key="column.heading">
          <h3 class="flex items-center gap-2 mb-6 text-2xl font-bold text-highlighted">
            <UIcon :name="column.icon" class="text-primary" />
            {{ column.heading }}
          </h3>

          <UTimeline :items="column.items" :default-value="column.items.length - 1" :ui="timelineUi">
            <template #date="{ item }">
              {{ item.date }}<template v-if="item.note">{{ ` · ${item.note}` }}</template>
            </template>
            <template #description="{ item }">
              <RichText v-if="Array.isArray(item.description)" :parts="item.description" />
              <template v-else>{{ item.description }}</template>
            </template>
            <template #title="{ item }">
              {{ item.title }}{{ ' · ' }}<ULink :to="item.org.to" target="_blank" raw class="text-primary hover:underline">{{ item.org.label }}</ULink>
            </template>
          </UTimeline>
        </div>
      </div>
    </template>

    <template #links>
      <!-- Target of the "Get in touch" link on the landing screen. A cable comes out of a socket above this wrapper
           into the button; for visitors who followed the link, it draws itself again and the button fades in below
           it (see .resurface-line in main.css). The wrapper carries the cable, so fading the button can't hide it. -->
      <div id="contact" class="resurface-line flex col-start-2 justify-self-center">
        <UButton label="CONTACT" :to="mailto" icon="i-material-symbols:mail" size="xl" />
      </div>
      <UButton
        to="#"
        icon="i-lucide-chevron-up"
        size="xl"
        color="neutral"
        variant="soft"
        aria-label="Back to top"
        class="justify-self-end"
      />
    </template>
  </UPageSection>
</template>
