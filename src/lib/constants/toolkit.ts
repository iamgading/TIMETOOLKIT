export interface Technique {
  id: string;
  title: string;
  description: string;
  source: string;
  action: string;
}

export const TECHNIQUES: Technique[] = [
  {
    id: "two-minute",
    title: "2-Minute Rule",
    description: "Kalau sebuah tugas butuh <2 menit, kerjakan sekarang juga.",
    source: "David Allen, GTD",
    action: "Sebutkan satu tugas 2 menit. Kerjakan sekarang.",
  },
  {
    id: "five-minute-start",
    title: "5-Minute Start",
    description: "Komit cuma 5 menit. Memulai mengalahkan inersia.",
    source: "Behavioral activation research",
    action: "Pilih tugas paling dihindari. Set timer 5 menit. Buka filenya saja.",
  },
  {
    id: "phone-jail",
    title: "Phone Jail",
    description: "HP di ruangan lain atau telungkup. Tak terlihat = tak terpikir.",
    source: "Digital minimalism, Cal Newport",
    action: "Balik HP-mu sekarang. Satu blok, nol notifikasi.",
  },
  {
    id: "implementation-intention",
    title: "Implementation Intention",
    description: "Rencana spesifik 2–3x lebih mungkin dijalankan.",
    source: "Peter Gollwitzer, 1999",
    action: "Tulis: 'Saya akan ___ jam ___ di ___'",
  },
  {
    id: "energy-matching",
    title: "Energy Matching",
    description: "Cocokkan tingkat kesulitan tugas dengan level energi.",
    source: "Ultradian rhythm research (~90 menit)",
    action: "Nilai energimu 1–5. Pilih tugas yang cocok.",
  },
  {
    id: "shutdown-ritual",
    title: "Shutdown Ritual",
    description: "Akhiri hari kerja: review rencana, set prioritas besok, ucap 'shutdown complete'.",
    source: "Cal Newport, Deep Work",
    action: "Review blok hari ini. Set prioritas #1 besok. Tutup semuanya.",
  },
  {
    id: "finish-line",
    title: "Finish Line Trick",
    description: "Definisikan 'selesai' sebelum mulai. Tujuan kabur → prokrastinasi tak terbatas.",
    source: "Goal-setting theory, Locke & Latham",
    action: "Tulis: 'Selesai berarti ___'. Sekarang kerjakan ke arah itu.",
  },
  {
    id: "task-batching",
    title: "Task Batching",
    description: "Kelompokkan tugas kecil sejenis dalam satu blok waktu.",
    source: "Context-switching research (~23 menit refocus)",
    action: "Daftar 3 tugas kecil sejenis. Kerjakan dalam satu blok 30 menit.",
  },
  {
    id: "one-three-five",
    title: "The 1-3-5 Rule",
    description: "Tiap hari: 1 hal besar, 3 hal sedang, 5 hal kecil. Tidak lebih.",
    source: "Daily planning heuristic",
    action: "Tulis 1-3-5 untuk hari ini.",
  },
  {
    id: "sixty-six-day",
    title: "66-Day Commitment",
    description: "Kebiasaan baru butuh ~66 hari pengulangan untuk jadi otomatis.",
    source: "Phillippa Lally, UCL",
    action: "Pilih satu kebiasaan. Lacak selama 66 hari. Mulai hari ini.",
  },
];

/** Deterministic "technique of the day" based on the date. */
export function techniqueOfTheDay(iso: string): Technique {
  const seed = iso.split("-").reduce((a, p) => a + Number(p), 0);
  return TECHNIQUES[seed % TECHNIQUES.length];
}
