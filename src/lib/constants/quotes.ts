export interface Quote {
  text: string;
  author: string;
}

// Curated, widely-attributed quotes on focus, discipline, time, and consistency.
export const QUOTES: Quote[] = [
  { text: "Kita adalah apa yang kita lakukan berulang-ulang. Maka keunggulan bukanlah tindakan, melainkan kebiasaan.", author: "Aristoteles" },
  { text: "Disiplin adalah jembatan antara tujuan dan pencapaian.", author: "Jim Rohn" },
  { text: "Kamu tidak naik ke level tujuanmu; kamu turun ke level sistemmu.", author: "James Clear" },
  { text: "Waktu yang dinikmati saat disia-siakan bukanlah waktu yang sia-sia.", author: "Bertrand Russell" },
  { text: "Bukan karena waktu kita sedikit, tapi karena banyak yang kita sia-siakan.", author: "Seneca" },
  { text: "Yang penting bukan seberapa sibuk dirimu, melainkan untuk apa kamu sibuk.", author: "Henry David Thoreau" },
  { text: "Sukses adalah penjumlahan dari upaya kecil yang diulang hari demi hari.", author: "Robert Collier" },
  { text: "Fokus pada satu hal sampai selesai, baru pindah ke berikutnya.", author: "Cal Newport" },
  { text: "Rahasia untuk maju adalah memulai.", author: "Mark Twain" },
  { text: "Hari ini yang kau tunda, besok belum tentu kau punya.", author: "Pepatah" },
  { text: "Sebaik-baik amal adalah yang konsisten walau sedikit.", author: "Nabi Muhammad ﷺ" },
  { text: "Barang siapa mengenal nilai waktu, ia mengenal nilai kehidupan.", author: "Imam Ali bin Abi Thalib" },
  { text: "Perjalanan seribu mil dimulai dari satu langkah.", author: "Lao Tzu" },
  { text: "Jangan menghitung hari, buatlah hari-harimu berarti.", author: "Muhammad Ali" },
  { text: "Cara terbaik memprediksi masa depan adalah dengan menciptakannya.", author: "Peter Drucker" },
  { text: "Energimu, bukan waktumu, yang menentukan produktivitasmu.", author: "Tony Schwartz" },
  { text: "Apa yang diukur, akan membaik.", author: "Peter Drucker" },
  { text: "Mulai dari tempatmu berada. Gunakan yang kau punya. Lakukan yang kau bisa.", author: "Arthur Ashe" },
  { text: "Motivasi membuatmu memulai. Kebiasaan membuatmu bertahan.", author: "Jim Ryun" },
  { text: "Kualitas hidupmu ditentukan oleh kualitas fokusmu.", author: "Tony Robbins" },
];

/** Deterministic quote for a given ISO date (offset from technique seed). */
export function quoteOfTheDay(iso: string): Quote {
  const seed = iso.split("-").reduce((a, p) => a + Number(p), 0);
  return QUOTES[(seed * 7 + 3) % QUOTES.length];
}
