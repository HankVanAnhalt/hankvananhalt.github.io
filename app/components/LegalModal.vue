<script setup lang="ts">
defineProps<{
  label: string
}>()
</script>

<template>
  <UModal>
    <UButton
      :label="label"
      variant="link"
      color="neutral"
      class="p-0 text-sm text-muted hover:underline hover:text-toned"
    />

    <template #content>
      <div class="p-6 min-h-0 overflow-y-auto">
        <h3 class="text-xl font-bold mb-4 text-highlighted">
          {{ label }}
        </h3>

        <div class="space-y-4 text-sm text-toned leading-relaxed">
          <slot />
        </div>
      </div>
    </template>
  </UModal>
</template>
