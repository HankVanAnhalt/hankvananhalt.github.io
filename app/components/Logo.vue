<template>
    <SvgoIcon
        ref="logoRef"
        name="logo-ring"
        class="logo-svg cursor-pointer rounded-full [-webkit-tap-highlight-color:transparent] focus:outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-primary"
        strategy="skipsvgo"
        role="button"
        tabindex="0"
        aria-label="Spin the logo"
        @click="pumpLogo"
        @keydown.enter.prevent="pumpLogo"
        @keydown.space.prevent="pumpLogo"
    />
</template>

<script setup lang="ts">
import { centre } from '~/data/logo-ring.json'

// The ring turns around the centre of the face artwork, the same point scripts/logo-ring.mjs builds the ring
// around. An SVG transform attribute takes it in SVG units, unlike CSS transform-origin, whose reference box
// differs between browsers for SVG elements.
const [ringCentreX, ringCentreY] = centre

const logoRef = ref<{ $el?: Element } | null>(null)
let ring: SVGElement | null = null
let rafId = 0
let observer: IntersectionObserver | null = null
let isVisible = false

let angle = 0
// Idle speed; 0 when the user prefers reduced motion, so the ring only moves after a click.
let baseVelocity = 0.2
let velocity = baseVelocity

const updateRotation = () => {
    if (!ring) return

    velocity = velocity > baseVelocity ? velocity * 0.96 : baseVelocity

    angle = (angle + velocity) % 360
    ring.setAttribute('transform', `rotate(${angle} ${ringCentreX} ${ringCentreY})`)

    // Stop the loop while scrolled out of view or once a reduced-motion spin has settled.
    if (!isVisible || velocity < 0.01) {
        rafId = 0
        return
    }
    rafId = requestAnimationFrame(updateRotation)
}

const startRotation = () => {
    if (!rafId && isVisible) rafId = requestAnimationFrame(updateRotation)
}

const pumpLogo = () => {
    velocity = Math.min(velocity + 5, 15)
    startRotation()
}

onMounted(() => {
    const el = logoRef.value?.$el
    if (!el) return

    ring = el.querySelector<SVGElement>('#RING_ROTATE')
    baseVelocity = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.2
    velocity = baseVelocity

    observer = new IntersectionObserver(([entry]) => {
        isVisible = !!entry?.isIntersecting
        startRotation()
    })
    observer.observe(el)
})

onBeforeUnmount(() => {
    cancelAnimationFrame(rafId)
    observer?.disconnect()
})
</script>
