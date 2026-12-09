import { BadgeCheck } from "lucide-react";

export function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="divide-y divide-border rounded-3xl bg-muted px-6 py-2">
      {items.map((item, i) => (
        <li key={`${i}-${item}`} className="flex items-center gap-3 py-4">
          <BadgeCheck aria-hidden className="size-5 shrink-0 text-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
