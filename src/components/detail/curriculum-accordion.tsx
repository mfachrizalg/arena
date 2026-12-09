"use client";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

type Group = { key: string; label: string; jp: number; modules: { title: string; hours: number }[] };

export function CurriculumAccordion({ groups }: { groups: Group[] }) {
  return (
    <Accordion type="multiple" defaultValue={groups.map((g) => g.key)} className="flex flex-col gap-3">
      {groups.map((group) => (
        <AccordionItem key={group.key} value={group.key} className="rounded-2xl border border-border bg-white px-5">
          <AccordionTrigger className="font-heading text-base font-semibold">
            {group.label} · {group.jp} JP
          </AccordionTrigger>
          <AccordionContent>
            <ul className="flex flex-col divide-y divide-border">
              {group.modules.map((m, i) => (
                <li key={`${i}-${m.title}`} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <span>{m.title}</span>
                  <span className="shrink-0 text-muted-foreground">{m.hours} JP</span>
                </li>
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
