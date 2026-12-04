import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabaseReady = Boolean(url && key && !url.includes("YOUR_PROJECT_ID") && !key.includes("YOUR_SUPABASE"));
export const supabase = supabaseReady ? createClient(url!, key!) : null;

export type ContentKind = "projects" | "posts" | "lab_entries";
export type ContentItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category?: string | null;
  url?: string | null;
  cover_image?: string | null;
  published?: boolean;
  created_at?: string;
};

export const demoProjects: ContentItem[] = [
  { id: "p1", title: "ERDIXO", slug: "erdixo", description: "A collection of practical digital tools for everyday creative work.", category: "Digital tools", url: "https://erdixo.pages.dev", published: true },
  { id: "p2", title: "MONTRA", slug: "montra", description: "A personal finance tracker built to make everyday money decisions clearer.", category: "Finance", url: "https://montra.my.id", published: true },
  { id: "p3", title: "LO SALES", slug: "lo-sales", description: "An internal sales-document workflow for Lingkar Organik.", category: "Business system", published: true },
  { id: "p4", title: "LO FACILITY", slug: "lo-facility", description: "A lightweight facility and operations management system.", category: "Operations", url: "https://lo-facility.vercel.app", published: true }
];
export const demoPosts: ContentItem[] = [
  { id: "a1", title: "Membangun sesuatu, satu langkah kecil", slug: "membangun-sesuatu", description: "Catatan tentang proses belajar, merancang, dan menyelesaikan sesuatu tanpa harus terburu-buru.", category: "Notes", published: true, created_at: "2026-11-20" },
  { id: "a2", title: "Ruang untuk bereksperimen", slug: "ruang-eksperimen", description: "Mengapa tidak semua ide harus langsung menjadi produk.", category: "Reflection", published: true, created_at: "2026-10-12" }
];
export const demoLab: ContentItem[] = [
  { id: "l1", title: "Small web utilities", slug: "small-web-utilities", description: "Eksperimen membangun alat kecil yang cepat, sederhana, dan berguna.", category: "Web", published: true },
  { id: "l2", title: "Interface studies", slug: "interface-studies", description: "Eksplorasi layout editorial, tipografi, dan interaksi antarmuka.", category: "Design", published: true }
];