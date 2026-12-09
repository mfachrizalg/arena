export type NavLink = { label: string; href: string };
export type NavItem = { label: string; href?: string; children?: NavLink[] };

export const PELATIHAN_MENU: NavLink[] = [
  { label: "Sertifikasi", href: "/pelatihan#sertifikasi" },
  { label: "Non Sertifikasi", href: "/pelatihan#non-sertifikasi" },
  { label: "Daftarkan Kebutuhan", href: "/pendaftaran" },
];

export const PRIMARY_NAV: NavItem[] = [
  { label: "Beranda", href: "/pelatihan" },
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "Pelatihan", children: PELATIHAN_MENU },
  { label: "Artikel", href: "/artikel" },
  { label: "Aktivitas", href: "/aktivitas" },
  { label: "Kontak", href: "/kontak" },
];

export const FOOTER_NAV: NavLink[] = [
  { label: "Beranda", href: "/pelatihan" },
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "Kontak", href: "/kontak" },
  { label: "Artikel", href: "/artikel" },
  { label: "Aktivitas", href: "/aktivitas" },
];
