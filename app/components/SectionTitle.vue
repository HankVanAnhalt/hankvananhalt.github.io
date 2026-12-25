<template>
  <span class="text-[10vw] landscape:text-[8vw] font-black leading-none tracking-tight flex items-center text-nowrap">
    <!-- A span, not a heading: UPageSection already wraps its title slot in an <h2>, and browsers split nested
         headings apart, which breaks hydration. -->
    <slot />
  </span>
</template>
