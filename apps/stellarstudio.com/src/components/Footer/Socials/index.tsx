'use client'

import { useDictionary } from '@/hooks/useDictionary'
import {
  RiBehanceFill,
  RiDribbbleFill,
  RiInstagramFill,
  RiLinkedinFill,
  RiWhatsappFill,
} from 'react-icons/ri'

type Dictionary = ReturnType<typeof useDictionary>

// Deixe `route` vazio para esconder a rede até o perfil existir
const navSocialItems = (labels: Dictionary['headerAndFooter']) => [
  {
    icon: <RiWhatsappFill aria-hidden="true" />,
    label: labels.socialWhatsapp,
    route: 'https://wa.me/5561992898846',
  },
  {
    icon: <RiInstagramFill aria-hidden="true" />,
    label: labels.socialInstagram,
    route: 'https://www.instagram.com/stellarstudio.br/',
  },
  {
    icon: <RiLinkedinFill aria-hidden="true" />,
    label: labels.socialLinkedin,
    route: 'https://www.linkedin.com/company/stellarstudiobr',
  },
  {
    icon: <RiDribbbleFill aria-hidden="true" />,
    label: labels.socialDribbble,
    route: '',
  },
  {
    icon: <RiBehanceFill aria-hidden="true" />,
    label: labels.socialBehance,
    route: '',
  },
]

const FooterSocials = () => {
  const dict = useDictionary()
  const NavSocialItems = navSocialItems(dict.headerAndFooter)
  return (
    <ul className="flex space-x-4 text-gray-200 text-xl lg:text-4xl md:text-3xl mt-4">
      {NavSocialItems.filter((item) => item.route).map((item) => (
        <li key={item.label}>
          <a
            href={item.route}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className="bg-[#303030] rounded-full text-primary-foreground shadow-lg hover:bg-[#303030]/60 size-16 flex items-center justify-center"
          >
            {item.icon}
          </a>
        </li>
      ))}
    </ul>
  )
}

export default FooterSocials
