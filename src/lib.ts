import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabaseReady = Boolean(url && key && !url.includes("YOUR_PROJECT_ID") && !key.includes("YOUR_SUPABASE"));
export const supabase = supabaseReady ? createClient(url!, key!) : null;

export type ContentItem = {
  id: string;
  title: string;
  slug?: string;
  description: string;
  content?: string | null;
  category?: string | null;
  url?: string | null;
  cover_image?: string | null;
  section?: "experience" | "education" | "skill" | "certification";
  subtitle?: string | null;
  period?: string | null;
  sort_order?: number;
  published?: boolean;
  published_at?: string | null;
  created_at?: string;
};

export type Profile = { name: string; headline: string; intro: string; about: string; location: string; email: string; github: string; linkedin: string; photo_url: string };

export const defaultProfile: Profile = {
  name: "Erdinus",
  headline: "Informatics Graduate · IT & Finance Administration",
  intro: "Saya tertarik pada pengembangan web, produk digital, dan bagaimana teknologi bisa membantu pekerjaan sehari-hari menjadi lebih sederhana.",
  about: "Saya lulusan Informatika dari Universitas Mercu Buana Yogyakarta. Saat ini saya bekerja sebagai Finance Administrator di Lingkar Organik, dengan pengalaman di administrasi keuangan, operasional bisnis, dan pengembangan web.\n\nDi luar pekerjaan, saya senang mengembangkan website dan aplikasi kecil, serta mendokumentasikan hal-hal yang sedang saya pelajari.",
  location: "Sleman, Yogyakarta",
  email: "erdinus19@gmail.com",
  github: "https://github.com/erdthedev",
  linkedin: "https://www.linkedin.com/in/erdinus-6b4a312a4/",
  photo_url: ""
};

export const defaultProjects: ContentItem[] = [
  { id: "p1", title: "ERDIXO", slug: "erdixo", description: "Kumpulan alat digital praktis untuk pekerjaan kreatif sehari-hari.", category: "Digital tools", url: "https://erdixo.pages.dev" },
  { id: "p2", title: "MONTRA", slug: "montra", description: "Web pencatatan keuangan pribadi agar keputusan soal uang sehari-hari lebih jelas.", category: "Finance", url: "https://www.montra.my.id/" }
];

const row = (section: ContentItem["section"], sort_order: number, title: string, subtitle = "", period = "", description = ""): ContentItem =>
  ({ id: `${section}-${sort_order}`, section, sort_order, title, subtitle, period, description });

export const defaultEntries: ContentItem[] = [
  row("experience", 1, "Lingkar Organik", "Finance Administrator", "Mar 2021 — Sekarang", "Mengelola administrasi penjualan (sales order, dokumen pengiriman, ongkos kirim, invoice, verifikasi uang muka), pencatatan di Mekari Jurnal, laporan penjualan dan validasi data keuangan, membantu administrasi pajak termasuk faktur PPN keluaran, serta mendukung operasional lewat pengelolaan data dan alat digital."),
  row("experience", 2, "LKP Teknosmart Computer Course", "Teknisi Komputer", "Jul 2019", "Instal ulang sistem operasi, memasang dan mengonfigurasi aplikasi, serta membantu perawatan dan troubleshooting komputer."),
  row("experience", 3, "Primekom", "Teknisi Komputer", "Apr 2018", "Perawatan komputer, instalasi sistem operasi dan aplikasi, serta diagnosis masalah perangkat keras dan lunak."),
  row("education", 1, "Universitas Mercu Buana Yogyakarta", "S1 Informatika · S.Kom.", "Sep 2021 — Agu 2025"),
  row("education", 2, "SMK GKPI 1 Pematangsiantar", "Teknik Komputer dan Jaringan", "Jun 2018 — Apr 2020"),
  row("skill", 1, "Web Development", "", "", "PHP, Laravel, MySQL, PostgreSQL, HTML & CSS, JavaScript"),
  row("skill", 2, "Tools & Produktivitas", "", "", "Git & GitHub, Supabase, Cloudflare, Microsoft Excel"),
  row("skill", 3, "Keuangan & Operasional", "", "", "Mekari Jurnal, Administrasi Keuangan, Rekapitulasi Data, Pelaporan"),
  ...["PHP dan MySQL", "Laravel Framework", "Membangun Aplikasi Gen AI dengan Microsoft Azure", "Belajar Penerapan Data Science dengan Microsoft Fabric", "Gemini di Gmail"].map((t, i) => row("certification", i + 1, t))
];
