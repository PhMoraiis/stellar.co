'use client'

import { useLenis } from 'lenis/react'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import SwitcherOrigin from '@/components/SwitcherLanguage'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { useDictionary } from '@/hooks/useDictionary'
import type { Lang } from '@/lib/i18n'
import { isSectionActive, type NavLink } from '@/lib/nav'

const SCROLL_OFFSET = -120
const SCROLL_FALLBACK_MS = 800

type Props = {
  links: NavLink[]
  lang: Lang
  /** Cor e fundo do botão, conforme o header em que ele aparece. */
  className?: string
}

export default function MobileMenu({ links, lang, className = '' }: Props) {
  const dict = useDictionary()
  const t = dict.headerAndFooter
  const pathname = usePathname()
  const lenis = useLenis()
  const [open, setOpen] = useState(false)
  const pendingHash = useRef<string | null>(null)
  const fallbackTimer = useRef<number | undefined>(undefined)

  // Enquanto a gaveta está aberta, o Lenis não rola a página de trás
  useEffect(() => {
    if (!open) return
    lenis?.stop()
    return () => lenis?.start()
  }, [open, lenis])

  useEffect(() => () => window.clearTimeout(fallbackTimer.current), [])

  const flushHash = useCallback(() => {
    const id = pendingHash.current
    if (!id) return
    pendingHash.current = null
    const target = document.getElementById(id)
    if (!target) return
    if (lenis) {
      lenis.scrollTo(target, {
        offset: SCROLL_OFFSET,
        duration: 1.5,
        easing: (x: number) => Math.min(1, 1.001 - 2 ** (-10 * x)),
      })
    } else {
      target.scrollIntoView()
    }
  }, [lenis])

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, link: NavLink) => {
    // Âncora na própria home: fecha e só então rola (com a gaveta aberta o body está travado)
    if (link.href.startsWith('#')) {
      event.preventDefault()
      pendingHash.current = link.href.slice(1)
      window.clearTimeout(fallbackTimer.current)
      fallbackTimer.current = window.setTimeout(flushHash, SCROLL_FALLBACK_MS)
    }
    setOpen(false)
  }

  return (
    <Drawer
      direction="right"
      autoFocus
      open={open}
      onOpenChange={setOpen}
      onAnimationEnd={(isOpen) => {
        if (!isOpen) flushHash()
      }}
    >
      <DrawerTrigger asChild>
        <button
          type="button"
          aria-label={t.menu}
          aria-expanded={open}
          className={`md:hidden inline-flex size-11 cursor-pointer items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryds ${className}`}
        >
          <Menu className="size-6" aria-hidden="true" />
        </button>
      </DrawerTrigger>
      <DrawerContent
        aria-describedby={undefined}
        lang={lang}
        className="border-l border-white/10 bg-[#171718] font-movatif text-white"
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <DrawerTitle className="font-movatif text-2xl font-normal uppercase text-white">
            {t.menu}
            <span className="text-primaryds">.</span>
          </DrawerTitle>
          <DrawerClose asChild>
            <button
              type="button"
              aria-label={t.closeMenu}
              className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryds"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </DrawerClose>
        </div>

        <nav aria-label={t.menu} className="mt-6 px-6">
          <ul className="flex flex-col">
            {links.map((link) => {
              const sectionPage = link.section === 'services' || link.section === 'cases'
              const exact = pathname === link.href
              const active = sectionPage && isSectionActive(pathname, link.href)
              return (
                <li key={link.name} className="border-b border-white/10">
                  <Link
                    href={link.href}
                    onClick={(event) => handleClick(event, link)}
                    aria-current={exact ? 'page' : undefined}
                    data-active={active ? 'true' : undefined}
                    className={`flex min-h-14 items-center text-3xl uppercase focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primaryds ${
                      active ? 'text-primaryds' : 'text-white'
                    }`}
                  >
                    {link.name}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col gap-6 p-6">
          <button
            type="button"
            data-cal-namespace="30min"
            data-cal-link="stellar-studio/30min"
            data-cal-config='{"layout":"month_view"}'
            onClick={() => setOpen(false)}
            className="flex w-full cursor-pointer items-center justify-center rounded-md bg-primaryds px-6 py-3 text-lg font-medium text-[#171718] transition-colors hover:bg-secondaryds focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span className="mr-2 inline-block size-2 rounded-full bg-[#171718]" aria-hidden="true" />
            {t.btn}
          </button>
          <div className="flex justify-start">
            <SwitcherOrigin onSwitch={() => setOpen(false)} />
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
