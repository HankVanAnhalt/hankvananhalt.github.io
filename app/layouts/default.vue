<script setup lang="ts">
import { owner, socialLinks } from '~/data/site'

const postalAddress = [owner.name, ...owner.address]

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
          <LegalModal label="Imprint">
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
          </LegalModal>

          <LegalModal label="Privacy">
            <div>
              <p class="font-semibold text-highlighted">Controller / Verantwortlicher:</p>
              <p class="mt-1">
                <template v-for="line in postalAddress" :key="line">{{ line }}<br></template>
                <a :href="`mailto:${owner.email}`" class="text-primary hover:underline">E-Mail</a>
              </p>
            </div>

            <div>
              <p class="font-semibold text-highlighted">Hosting:</p>
              <p class="mt-1">This website is hosted on GitHub Pages by GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA. To deliver the site and keep it secure, GitHub processes technical data of every visit, such as your IP address, browser and time of access, in server logs (Art. 6(1)(f) GDPR). GitHub is certified under the EU-U.S. Data Privacy Framework. Details: <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" class="text-primary hover:underline">GitHub Privacy Statement</a>.</p>
              <p class="mt-1">Diese Website wird über GitHub Pages von GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA, bereitgestellt. Um die Seite auszuliefern und abzusichern, verarbeitet GitHub bei jedem Besuch technische Daten wie IP-Adresse, Browser und Zeitpunkt des Zugriffs in Server-Logs (Art. 6 Abs. 1 lit. f DSGVO). GitHub ist unter dem EU-U.S. Data Privacy Framework zertifiziert.</p>
            </div>

            <div>
              <p class="font-semibold text-highlighted">No cookies, no tracking / Keine Cookies, kein Tracking:</p>
              <p class="mt-1">This website sets no cookies and uses no analytics or tracking. Fonts, icons and images are served from this website itself; no third-party services are loaded. / Diese Website setzt keine Cookies und nutzt keine Analyse- oder Tracking-Dienste. Schriften, Icons und Bilder werden von dieser Website selbst ausgeliefert; es werden keine Dienste Dritter eingebunden.</p>
            </div>

            <div>
              <p class="font-semibold text-highlighted">Contact by e-mail / Kontakt per E-Mail:</p>
              <p class="mt-1">If you e-mail me, I use your address and message only to answer you and delete them once they are no longer needed (Art. 6(1)(b) and (f) GDPR). / Wenn Sie mir eine E-Mail schreiben, nutze ich Ihre Adresse und Nachricht nur zur Beantwortung und lösche sie, sobald sie nicht mehr benötigt werden (Art. 6 Abs. 1 lit. b und f DSGVO).</p>
            </div>

            <div>
              <p class="font-semibold text-highlighted">External links / Externe Links:</p>
              <p class="mt-1">Links to other sites (e.g. YouTube, GitHub, LinkedIn) only transfer data to them once you click them; from then on, their privacy policies apply. / Links zu anderen Seiten (z. B. YouTube, GitHub, LinkedIn) übertragen erst beim Anklicken Daten an diese; ab dann gelten deren Datenschutzerklärungen.</p>
            </div>

            <div class="border-t border-default pt-3 text-xs text-muted">
              <strong class="block mb-0.5 text-default">Your rights / Ihre Rechte:</strong>
              <p>You have the right to access, rectification, erasure, restriction of processing, data portability and to object (Art. 15–21 GDPR), and to lodge a complaint with a data protection supervisory authority. / Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15–21 DSGVO) sowie auf Beschwerde bei einer Datenschutz-Aufsichtsbehörde.</p>
            </div>
          </LegalModal>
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