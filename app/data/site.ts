export const owner = {
  name: 'Maximilian Hanke',
  email: 'ankunft.matches-7v@icloud.com',
  address: ['Goethestr. 23', '06862 Dessau-Roßlau']
}

export const postalAddress = [owner.name, ...owner.address]

export interface SocialLink {
  label: string
  icon: string
  to: string
}

export const socialLinks: SocialLink[] = [
  { label: 'GitHub', icon: 'i-simple-icons:github', to: 'https://github.com/HankVanAnhalt' },
  { label: 'LinkedIn', icon: 'i-simple-icons:linkedin', to: 'https://www.linkedin.com/in/maximilian-hanke/' },
  { label: 'Discord', icon: 'i-simple-icons:discord', to: 'https://discord.com/users/526415452075982850' },
  { label: 'Soundcloud', icon: 'i-simple-icons:soundcloud', to: 'https://soundcloud.com/haenk-audio' },
  { label: 'Mixcloud', icon: 'i-simple-icons:mixcloud', to: 'https://www.mixcloud.com/haenk-music/' }
]
