"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// Scroll-spy: the last section whose top has passed the line under the sticky bar is the active tab.
export function SectionTabs({ items }: { items: { id: string; label: string }[] }) {
  const idKey = items.map((i) => i.id).join(" ");
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const ids = idKey.split(" ");
    function update() {
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 180) current = id;
      }
      setActive(current);
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [idKey]);

  return (
    <nav aria-label="Bagian pelatihan" className="sticky top-(--header-h) z-30 border-b border-border bg-white/90 backdrop-blur-md">
      <ul className="container-page flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActive(item.id)}
                className={cn(
                  "relative block px-4 py-4 font-heading text-sm font-semibold transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="tab-underline"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary"
                  />
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
