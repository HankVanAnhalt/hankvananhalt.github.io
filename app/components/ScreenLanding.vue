<template>
  <!-- pb-28 keeps the content clear of the contact link pinned to the bottom edge. -->
  <div class="relative flex flex-col-reverse landscape:flex-row justify-center items-center gap-[5vw] h-dvh pt-10 pb-28">

    <WelcomeText class="flex-1 text-[9vw] portrait:text-[14vw]" />

    <Logo class="flex-1"/>

    <!-- Minimal on purpose: thin uppercase like the CONTACT button it scrolls to, above a cable pointing down.
         A ring of light expands from the text's centre across the letters and down the cable (see main.css).
         The source stays "Get in touch", so screen readers don't spell it out. -->
    <a
      href="#contact"
      class="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-[0.6em] whitespace-nowrap text-[clamp(0.875rem,1.7vw,1.5rem)] portrait:text-[3.4vw] font-extralight uppercase tracking-[0.2em] leading-none rounded-sm focus:outline-none focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-8"
    >
      <!-- letter-spacing also trails the last letter; the negative margin keeps the text centred over the line -->
      <span class="text-shimmer -me-[0.2em]">Get in touch</span>
      <!-- The screen is a wall with two sockets: this cable hangs down from the text and plugs into the first;
           it comes out of the second above the contact button. Fixed px size, so the cable stays 1.5px. -->
      <span aria-hidden="true" class="scroll-line w-[30px] h-[48px]" />
    </a>

  </div>
</template>
