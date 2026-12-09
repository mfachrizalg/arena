"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

// The form carries react-hook-form and zod. Fetch it once the panel nears the viewport, not with the page.
const RegistrationForm = lazy(() =>
  import("@/components/detail/registration-form").then((m) => ({ default: m.RegistrationForm })),
);

type Props = {
  trainingId: string;
  trainingTitle: string;
  schedules: { id: string; label: string }[];
};

// #pendaftaran stays on this wrapper, so the hero CTA, schedule buttons and mobile bar find it before the form loads.
export function LazyRegistrationForm(props: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} id="pendaftaran" className="scroll-mt-44 self-start lg:sticky lg:top-44">
      {near ? (
        <Suspense fallback={<FormPlaceholder />}>
          <RegistrationForm {...props} />
        </Suspense>
      ) : (
        <FormPlaceholder />
      )}
    </div>
  );
}

function FormPlaceholder() {
  return <Skeleton aria-hidden="true" className="h-[44rem] w-full rounded-3xl" />;
}
