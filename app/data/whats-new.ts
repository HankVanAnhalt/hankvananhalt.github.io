export interface WhatsNewCard {
  title: string
  description: string
  icon: string
  img: string
  to: string
}

// Newest first.
export const whatsNewCards: WhatsNewCard[] = [
  {
    title: 'Released MitmTroll',
    description: 'Tired of closed-source HTTPS debuggers, I built an open source macOS menu bar app that runs mitmproxy as a WireGuard endpoint: no account, no third party, CA key stays on your Mac. Your own Python addons inspect and modify iPhone and iPad app traffic.',
    icon: 'i-simple-icons:apple',
    img: '/covers/MitmTroll.png',
    to: 'https://github.com/HankVanAnhalt/MitmTroll'
  },
  {
    title: 'Published LogoSonic',
    description: 'At LogoSonic, a spin-off of Max Planck research on music and movement, we turned facial exercises into music: the camera tracks your expressions and every movement becomes sound in real time.',
    icon: 'i-simple-icons:appstore',
    img: '/covers/LogoSonic.png',
    to: 'https://apps.apple.com/de/app/logosonic-mimik-training/id6818601432'
  },
  {
    title: 'Contributed to Open Source',
    description: 'Dived deep into RP2350 microcontroller audio processing and fixed streaming issues specific to macOS and TinyUSB, enabling bidirectional realtime audio over Bluetooth!',
    icon: 'i-simple-icons:raspberrypi',
    img: '/covers/Pico2W.png',
    to: 'https://github.com/awalol/DS5Dongle/pull/232'
  },
  {
    title: 'Shipped SQUATS',
    description: 'At JYMMiN, I develop serious games in health tech. As the sole developer, I have the pleasure of managing the whole distribution process, including publishing our public app SQUATS.',
    icon: 'i-simple-icons:googleplay',
    img: '/covers/squats.png',
    to: 'https://play.google.com/store/apps/details?id=com.JYMMiNGmbH.JYMMiN_SQUATS&hl=en'
  }
]
