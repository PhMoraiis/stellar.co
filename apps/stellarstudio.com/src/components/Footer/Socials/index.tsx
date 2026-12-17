import {
  RiBehanceFill,
  RiDribbbleFill,
  RiInstagramFill,
  RiLinkedinFill,
  RiWhatsappFill,
} from 'react-icons/ri'

// Deixe `route` vazio para esconder a rede até o perfil existir
const NavSocialItems = [
  {
    icon: <RiWhatsappFill aria-hidden="true" />,
    label: 'WhatsApp da Stellar Studio',
    route: 'https://wa.me/5561992898846',
  },
  {
    icon: <RiInstagramFill aria-hidden="true" />,
    label: 'Instagram da Stellar Studio',
    route: 'https://www.instagram.com/stellarstudio.br/',
  },
  {
    icon: <RiLinkedinFill aria-hidden="true" />,
    label: 'LinkedIn da Stellar Studio',
    route: 'https://www.linkedin.com/company/stellarstudiobr',
  },
  {
    icon: <RiDribbbleFill aria-hidden="true" />,
    label: 'Dribbble da Stellar Studio',
    route: '',
  },
  {
    icon: <RiBehanceFill aria-hidden="true" />,
    label: 'Behance da Stellar Studio',
    route: '',
  },
]

const FooterSocials = () => {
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
