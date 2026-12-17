'use client'

import { getCalApi } from '@calcom/embed-react'
import { ArrowRight, Mail, MessageCircle } from 'lucide-react'
import { useEffect } from 'react'
import { trackCalBookingAsLead, trackMetaEvent } from '@/lib/meta-pixel'
import { CONTACT_EMAIL, WHATSAPP_URL } from './contacts'

type Props = {
  calLabel: string
  directLabel: string
  whatsappLabel: string
  whatsappNumber: string
  emailLabel: string
}

export default function ContactActions({
  calLabel,
  directLabel,
  whatsappLabel,
  whatsappNumber,
  emailLabel,
}: Props) {
  useEffect(() => {
    ;(async () => {
      const cal = await getCalApi({ namespace: '30min' })
      cal('ui', { hideEventTypeDetails: false, layout: 'month_view' })
      trackCalBookingAsLead(cal)
    })()
  }, [])

  return (
    <div className="flex flex-col gap-8">
      <button
        type="button"
        data-cal-namespace="30min"
        data-cal-link="stellar-studio/30min"
        data-cal-config='{"layout":"month_view"}'
        className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-primaryds px-6 py-3 font-medium text-[#171718] transition-colors hover:bg-secondaryds focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        {calLabel}
        <ArrowRight className="size-4" aria-hidden="true" />
      </button>

      <div>
        <p className="mb-3 text-sm uppercase tracking-wide text-zinc-400">
          {directLabel}
        </p>
        <ul className="flex flex-col gap-3">
          <li>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackMetaEvent('Contact')}
              className="inline-flex items-center gap-3 text-white hover:text-secondaryds"
            >
              <MessageCircle className="size-5" aria-hidden="true" />
              <span>
                <span className="sr-only">{whatsappLabel}: </span>
                {whatsappNumber}
              </span>
            </a>
          </li>
          <li>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              onClick={() => trackMetaEvent('Contact')}
              className="inline-flex items-center gap-3 text-white hover:text-secondaryds"
            >
              <Mail className="size-5" aria-hidden="true" />
              <span>
                <span className="sr-only">{emailLabel}: </span>
                {CONTACT_EMAIL}
              </span>
            </a>
          </li>
        </ul>
      </div>
    </div>
  )
}
