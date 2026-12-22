import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { faqs } from "@/lib/faqs"

export function FaqSection() {
  return (
    <section id="domande" aria-labelledby="titolo-domande" className="scroll-mt-18 bg-granito py-20 text-mare lg:py-32">
      <div className="container-premium grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-20">
        <h2 id="titolo-domande" className="titolo">Domande frequenti</h2>
        <Accordion>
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
