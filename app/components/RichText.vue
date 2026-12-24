<script setup lang="ts">
import type { RichTextPart } from '~/types/rich-text'

defineProps<{ parts: RichTextPart[] }>()
</script>

<template>
  <template v-for="(part, index) in parts" :key="index">
    <template v-if="typeof part === 'string'">{{ part }}</template>
    <ULink v-else-if="'to' in part" :to="part.to" target="_blank" raw class="text-primary hover:underline">{{ part.label }}</ULink>
    <span v-else class="font-medium text-primary">{{ part.term }}</span>
  </template>
</template>
