export type Project = {
  number: string
  name: string
  category: string
  description: string
  year: string
  status: string
  url?: string
}

export const projects: Project[] = [
  {
    number: '01',
    name: 'ERDIXO',
    category: 'Digital tools',
    description: 'A growing collection of useful, minimal tools for everyday digital work.',
    year: '2026',
    status: 'In progress',
    url: 'https://erdixo.pages.dev',
  },
  {
    number: '02',
    name: 'MONTRA',
    category: 'Personal finance',
    description: 'A considered way to track money, accounts, budgets, and everyday decisions.',
    year: '2026',
    status: 'In progress',
    url: 'https://montra.my.id',
  },
  {
    number: '03',
    name: 'LO SALES',
    category: 'Business systems',
    description: 'An internal sales document workflow, from order to invoice.',
    year: '2026',
    status: 'In progress',
  },
  {
    number: '04',
    name: 'LO FACILITY',
    category: 'Operations',
    description: 'A lightweight workspace for operational coordination and facility activities.',
    year: '2026',
    status: 'In progress',
    url: 'https://lo-facility.vercel.app',
  },
]

export const journal = [
  { date: 'COMING SOON', category: 'Notes', title: 'A place for thoughts that deserve more than a status update.' },
  { date: 'FIELD NOTES', category: 'Process', title: 'Building small systems to make everyday work feel lighter.' },
  { date: 'OPEN ENDED', category: 'Reflection', title: 'Learning to make room for curiosity, not just productivity.' },
]

export const experiments = [
  { id: 'EXP.001', name: 'Interface studies', detail: 'Small explorations in typography, layout, and interaction.' },
  { id: 'EXP.002', name: 'Useful utilities', detail: 'Tiny tools designed to solve one problem at a time.' },
  { id: 'EXP.003', name: 'Digital garden', detail: 'A living archive of ideas, references, and unfinished thoughts.' },
]
