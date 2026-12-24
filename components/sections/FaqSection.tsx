import { WhatsAppButton } from "@/components/layout/WhatsAppButton"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { faqs } from "@/lib/faqs"

export function FaqSection() {
  return (
    <section id="domande" aria-labelledby="titolo-domande" className="scroll-mt-18 bg-granito pt-4 pb-20 text-mare lg:pb-28">
      <div className="container-premium grid gap-10 border-t border-pietra/30 pt-16 lg:grid-cols-12 lg:gap-8 lg:pt-20">
        <div className="self-start lg:sticky lg:top-28 lg:col-span-4">
          <h2 id="titolo-domande" className="titolo lg:text-[clamp(2.5rem,4.2vw,3.75rem)]">Domande frequenti</h2>
          <p className="mt-4 text-pietra">Ne hai un’altra? Ti rispondiamo noi.</p>
          <WhatsAppButton className="btn btn-linea mt-6" />
        </div>
        <Accordion className="lg:col-span-7 lg:col-start-6">
          {faqs.map(({ question, answer }) => (
            <AccordionItem key={question} value={question} className="border-pietra/30">
              <AccordionTrigger className="items-center font-heading text-xl font-normal leading-snug sm:text-[1.6rem] gap-6 py-5 hover:no-underline **:data-[slot=accordion-trigger-icon]:size-5">{question}</AccordionTrigger>
              <AccordionContent className="testo max-w-[62ch] pb-6 text-pietra">{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
