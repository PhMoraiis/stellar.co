'use client'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

export default function ServiceFaq({
  items,
}: {
  items: { q: string; a: string }[]
}) {
  return (
    <Accordion type="single" collapsible className="w-full space-y-4">
      {items.map((item, i) => (
        <AccordionItem
          key={item.q}
          value={`item-${i}`}
          className="rounded-lg border-none bg-[#E8DED0] px-6 py-2"
        >
          <AccordionTrigger className="text-lg font-normal text-neutral-800 hover:no-underline md:text-xl">
            {item.q}
          </AccordionTrigger>
          <AccordionContent className="text-base text-zinc-600">
            {item.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
