<script setup lang="ts">
import { owner, socialLinks } from '~/data/site'

// Fixed locale and time zone so the prerendered HTML and the client render the same string.
const lastUpdated = new Date(useRuntimeConfig().public.lastUpdated)
const formatDate = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'Europe/Berlin' }).format(lastUpdated)
const lastUpdatedLabel = formatDate({ day: 'numeric', month: 'short', year: 'numeric' })
const copyrightYear = formatDate({ year: 'numeric' })
</script>

<template>
  <div class="flex flex-col min-h-dvh">

    <main class="grow container mx-auto px-4">
      <slot />
    </main>

    <USeparator type="solid" class="h-px" />

    <UFooter>
      <template #left>
        <span class="text-sm text-muted">
          © {{ copyrightYear }} {{ owner.name }}
          <span aria-hidden="true">·</span>
          Last updated <time :datetime="lastUpdated.toISOString()">{{ lastUpdatedLabel }}</time>
        </span>
      </template>

      <template #right>
        <div class="flex items-center gap-4">
          <ULink to="/imprint" raw class="text-sm text-muted hover:underline hover:text-toned">Imprint</ULink>
          <ULink to="/privacy" raw class="text-sm text-muted hover:underline hover:text-toned">Privacy</ULink>
        </div>
      </template>

      <template #default>
        <UButton
          v-for="link in socialLinks"
          :key="link.label"
          :icon="link.icon"
          :to="link.to"
          :aria-label="link.label"
          target="_blank"
          color="neutral"
          variant="ghost"
        />
      </template>
    </UFooter>
  </div>
</template>