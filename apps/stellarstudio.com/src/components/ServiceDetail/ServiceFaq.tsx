import { PlusIcon, XIcon } from 'lucide-react'

// <details>/<summary> nativo: as respostas ficam no HTML do servidor mesmo
// fechadas, com teclado (Enter/Espaço) e leitor de tela de graça.
export default function ServiceFaq({
  items,
}: {
  items: { q: string; a: string }[]
}) {
  return (
    <div className="w-full space-y-4">
      {items.map((item) => (
        <details
          key={item.q}
          name="service-faq"
          className="group rounded-lg bg-[#E8DED0] px-6 py-2"
        >
          <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-md py-4 text-left text-lg font-normal text-neutral-800 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-xl [&::-webkit-details-marker]:hidden">
            <span>{item.q}</span>
            <span className="relative size-6 shrink-0 translate-y-0.5" aria-hidden="true">
              <PlusIcon className="absolute inset-0 size-6 text-primaryds transition-all duration-200 ease-in-out group-open:scale-0 group-open:opacity-0" />
              <XIcon className="absolute inset-0 size-6 scale-0 text-primaryds opacity-0 transition-all duration-200 ease-in-out group-open:scale-100 group-open:opacity-100" />
            </span>
          </summary>
          <div className="pt-0 pb-4 text-base text-zinc-600">{item.a}</div>
        </details>
      ))}
    </div>
  )
}
