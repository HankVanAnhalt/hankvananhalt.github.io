<script setup lang="ts">
import { owner, postalAddress } from '~/data/site'
</script>

<template>
  <LegalPage title="Imprint">
    <div>
      <p class="font-semibold text-highlighted">
        Information pursuant to § 5 DDG / Angaben gemäß § 5 DDG:
      </p>
      <p class="mt-1">
        <template v-for="line in postalAddress" :key="line">{{ line }}<br></template>
      </p>
      <p class="mt-2">
        <strong>Contact / Kontakt:</strong><br>
        <a :href="`mailto:${owner.email}`" class="text-primary hover:underline">E-Mail</a>
      </p>
    </div>

    <div>
      <p class="font-semibold text-highlighted">
        Person responsible for content according to § 18 Abs. 2 MStV / Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV:
      </p>
      <p class="mt-1">
        <template v-for="line in postalAddress" :key="line">{{ line }}<br></template>
      </p>
    </div>

    <div class="border-t border-default pt-3 text-xs text-muted space-y-3">
      <div>
        <strong class="block mb-0.5 text-default">Copyright / Urheberrecht:</strong>
        <p>The content and works created on this website are subject to German copyright law. / Die durch den Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen dem deutschen Urheberrecht.</p>
      </div>
      <div>
        <strong class="block mb-0.5 text-default">Disclaimer / Haftungsausschluss:</strong>
        <p>As the operator of this website, I am responsible for my own content according to general laws. No liability is assumed for external links. / Als Betreiber dieser Webseite bin ich für eigene Inhalte nach den allgemeinen Gesetzen verantwortlich. Für externe Links wird keine Haftung übernommen.</p>
      </div>
    </div>
  </LegalPage>
</template>
