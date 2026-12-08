import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Mail, Phone } from "lucide-react";
import { FOOTER_NAV } from "@/lib/nav";

function StrokeIcon({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {children}
    </svg>
  );
}

// lucide-react 1.x dropped its brand icons. These are Feather paths (MIT), drawn in the same stroke style.
function LinkedinIcon({ className }: { className?: string }) {
  return (
    <StrokeIcon className={className}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </StrokeIcon>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <StrokeIcon className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </StrokeIcon>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <StrokeIcon className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </StrokeIcon>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <StrokeIcon className={className}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </StrokeIcon>
  );
}

const SOCIALS = [
  { label: "LinkedIn", href: "https://www.linkedin.com/", Icon: LinkedinIcon },
  { label: "Instagram", href: "https://www.instagram.com/", Icon: InstagramIcon },
  { label: "Facebook", href: "https://www.facebook.com/", Icon: FacebookIcon },
  { label: "YouTube", href: "https://www.youtube.com/", Icon: YoutubeIcon },
  { label: "TikTok", href: "https://www.tiktok.com/", Icon: TikTokIcon },
];

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-navy text-white">
      <div className="container-page grid gap-12 py-16 lg:grid-cols-12 lg:gap-8">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Image src="/brand/logo-white.png" alt="Fresh Consultant" width={126} height={64} unoptimized className="h-14 w-auto self-start" />
          <div className="flex flex-col gap-4 border-y border-white/20 py-5">
            <p className="font-heading font-semibold">PT FRESH GALANG MANDIRI</p>
            <p className="max-w-xl leading-relaxed text-white/85">
              No. 41/B1, Perum Nitikan Jaya Residence Jl. Nitikan Baru, Sorosutan, Kec. Umbulharjo, Kota Yogyakarta, Daerah Istimewa Yogyakarta 55162
            </p>
          </div>
          <div className="flex flex-wrap gap-10">
            <div className="flex flex-col gap-3">
              <p className="text-sm text-white/85">Terdaftar di</p>
              <Image src="/brand/alpk3.png" alt="ALPK3 Indonesia" width={140} height={48} unoptimized className="h-12 w-auto rounded-full" />
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-sm text-white/85">Tersertifikasi</p>
              <div className="flex items-center gap-3">
                <Image src="/brand/iso-9001.png" alt="ISO 9001:2015" width={48} height={48} unoptimized className="size-12 rounded-full" />
                <Image src="/brand/iso-45001.png" alt="ISO 45001:2018" width={48} height={48} unoptimized className="size-12 rounded-full" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:col-span-5">
          <div className="flex flex-col gap-4">
            <p className="font-heading text-lg font-medium text-footer-heading">Navigasi</p>
            <nav aria-label="Navigasi footer" className="flex flex-col gap-3">
              {FOOTER_NAV.map((item) => (
                <Link key={item.href} href={item.href} className="w-fit font-heading transition-opacity hover:opacity-75">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex flex-col gap-4">
            <p className="font-heading text-lg font-medium text-footer-heading">Butuh bantuan?</p>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary">
                <Phone className="size-5" aria-hidden />
              </span>
              <div className="flex flex-col">
                <span className="font-heading">Kontak</span>
                <a href="tel:+622744221986" className="text-white/85 hover:text-white">(0274) 422-1986</a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary">
                <Mail className="size-5" aria-hidden />
              </span>
              <div className="flex flex-col">
                <span className="font-heading">Email</span>
                <a href="mailto:fresh_consultant@yahoo.com" className="text-sm text-white/85 [overflow-wrap:anywhere] hover:text-white">fresh_consultant@yahoo.com</a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page flex flex-col gap-6 border-t border-white/20 py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-white/85">Copyright 2026. PT FRESH GALANG MANDIRI</p>
        <ul className="flex items-center gap-3">
          {SOCIALS.map(({ label, href, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex size-10 items-center justify-center rounded-full bg-primary transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Icon className="size-4" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
