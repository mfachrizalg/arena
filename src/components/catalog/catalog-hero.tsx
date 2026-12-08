import Image from "next/image";

export function CatalogHero() {
  return (
    <section className="relative isolate flex h-[min(72svh,560px)] items-end overflow-hidden bg-navy text-white md:h-[560px] xl:h-[650px]">
      <Image src="/images/hero-pelatihan.jpg" alt="" fill preload unoptimized sizes="100vw" className="-z-10 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-navy via-navy/40 to-transparent" />
      <div className="container-page flex flex-col gap-4 pb-12 md:pb-16">
        <p className="animate-in font-heading text-sm font-semibold tracking-wider uppercase fade-in-0 slide-in-from-bottom-4 duration-700 motion-reduce:animate-none">
          Program Pelatihan
        </p>
        <div className="flex gap-4">
          <span aria-hidden className="w-1.5 shrink-0 animate-in rounded-full bg-primary fade-in-0 duration-700 motion-reduce:animate-none" />
          <h1 className="max-w-2xl animate-in text-[28px] leading-tight fade-in-0 slide-in-from-bottom-4 delay-100 duration-700 md:text-[32px] xl:text-[36px] xl:leading-[45px] motion-reduce:animate-none">
            Kembangkan Kompetensi, Siapkan Diri untuk Tantangan Profesional
          </h1>
        </div>
      </div>
    </section>
  );
}
