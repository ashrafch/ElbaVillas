import { PlanExplorer } from "@/components/plans/PlanExplorer"

// Right after the hero film: the same D and E homes, now floor by floor and room by room.
// With motion it overlaps the hero's last screen, which lands on its dusk facade (useHandoff).
export function PlansSection() {
  return <section id="piante" aria-labelledby="titolo-piante" className="relative z-[1] scroll-mt-0 motion-safe:-mt-[100svh]">
    <PlanExplorer />
  </section>
}
