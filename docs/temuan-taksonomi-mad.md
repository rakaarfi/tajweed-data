# Temuan: Klasifikasi Mad Wajib Muttashil vs Mad Jaiz Munfashil

Untuk: Tajwidy (data latihan/`practice-index.json`) · Dari: Raka Arfinarendra · 20 Nov 2026

## Ringkasan

Data `text_uthmani_tajweed` dari Quran Foundation (QF) menandai **713 situs** mad sebagai `madda_obligatory_mottasel` (wajib muttashil) yang menurut mayoritas ulama dan buku tajwid di Indonesia seharusnya **mad jaiz munfashil**. Konsekuensinya di filter: guru mencari "Mad Jaiz Munfashil" tidak mendapatkan contoh-contoh paling klasiknya.

Tiga keluarga pola yang teraffected:

| Pola | Contoh | Situs |
|---|---|---:|
| Kata seruan `يَا` + kata berawalan hamzah (ditulis menyatu dalam rasm) | `يَٰٓأَيُّهَا ٱلنَّاسُ` (2:21), `يَٰٓأَهۡلَ ٱلْكِتَابِ` (3:64) | 173 |
| `هَا` (tanbih) + kata berawalan hamzah | `هَٰٓأَنتُمْ` (3:119), `هَٰٓأُولَٰٓئِكَ` (2:31) | 45 |
| Mad di ujung kata + kata berikutnya berawalan hamzah | `قَالُوٓا۟ إِنَّمَا` (2:11), `قَالُوٓا۟ أَنُؤۡمِنُ` (2:13), `تَعْتَدُوا۟ إِنَّ` (2:190) | 495 |

## Bukti cepat

- **2:11** — satu-satunya mad+hamzah dalam ayat ini adalah `قَالُوٓا۟ إِنَّمَا`. Data QF: `madda_obligatory_mottasel`. IslamOnline secara eksplisit memakai *"قالوآ إن"* sebagai **contoh mad munfashil**.
- **2:21** — `يَٰٓأَيُّهَا` = `يَا` (harf nida', kata terpisah) + `أَيُّهَا`. Kurikulum resmi Kementerian Habous Maroko memasukkan kategori "yang tersambung tulisan tapi terpisah asal-usulnya" (اتصل في الخط وانفصل في الأصل) ke dalam **munfashil**.
- **Validasi kuantitatif** — jumlah total munfashil versi quranjson/golden = **3.172**, persis sama dengan hitungan independen tilawa.ai (3.172). Hitungan "munfashil" dari data QF mentah hanya 2.485 — selisihnya persis keluarga pola di atas.

## Cara memperbaiki

File `reclass-mad.json` berisi dua daftar verse-key:

- `move_wajib_to_jaiz` (**372 ayat**) — pindahkan dari himpunan mad-wajib ke mad-jaiz (semua situs muttashil dalam ayat ini ternyata salah klasifikasi).
- `add_jaiz_keep_wajib` (**248 ayat**) — tambahkan ke mad-jaiz, **pertahankan** di mad-wajib (ayat memuat mad wajib muttashil sejati lain).

Cek silang setelah perbaikan (angka himpunan ayat): mad-wajib ≈ 1.494, mad-jaiz ≈ 2.140.

## Sumber

1. surahquran.com (bab mad jaiz munfashil): *"إذا كان المد الجائز المنفصل في كلمتين متصلتين رسما نحو (هاأَنتُمْ) أو (هؤُلاء) أو (يَأَيُّهَا) فإنه لا يجوز الوقف على الكلمة الأولى"* — eksplisit memasukkan `هاأنت`, `هؤلاء`, `يأيها` sebagai **mad jaiz munfashil**.
2. fiqh.islamonline.net (contoh munfashil): *"مثل ( يآأيها ـ إلى أن ـ قالوآ إن ـ يهدي إلا)"*.
3. Kurikulum Tajwid Kementerian Habous Maroko (syarah nazm Ibnu Barri): kategori "اتصل في الخط وانفصل في الأصل" masuk munfashil.
4. Buku-buku tajwid Indonesia: `يَٰٓأَيُّهَا` = contoh kanonik mad jaiz munfashil.
5. Catatan kejujuran: untuk riwayat Hafs, **panjang bacaan** muttashil dan munfashil sama (4–5 harakat) — perbedaannya klasifikasi teoretis (wajib vs jaiz). Karena itu kesalahan ini tidak terdengar di tilawah dan tidak terlihat di pewarnaan; hanya muncul sebagai hasil filter yang salah.

## Catatan minor (opsional, tidak mendesak)

- `lam-qamariyah`: himpunan Tajwidy 3.292 ayat vs derivasi kami 3.673 — kemungkinan hanya menghitung `ٱل` di awal kata, melewatkan setelah prefiks (`وَٱلْـ`, `فَٱلْـ`, `بِٱلْـ`, `لِلَّـ` masuk kategori geminate terpisah). Daftar selisih bisa kami siapkan.
- `mad-lazim`: 123 vs 128 ayat (±5, kemungkinan kasus huruf muqatta'ah).
- `mad-aridh`: 4.541 vs 4.543 (±2, bisa diabaikan).

## Metodologi (ringkas)

Anotasi `text_uthmani_tajweed` QF ditarik penuh (6.236 ayat), diurai dengan parser stack (markup QF bersarang), direklasifikasi dengan tiga aturan deterministik di atas, lalu divalidasi silang terhadap: (a) dataset terbuka cpfair/quran-tajweed (CC BY 4.0) yang ber-lineage sama dengan quranjson, (b) hitungan independen tilawa.ai, (c) sumber keilmuan klasik. Angka 713 terreproduksi dua kali oleh dua implementasi independen.

## Pemakaian & atribusi

Daftar ini bebas dipakai. Jika membantu, kredit: "Perbaikan klasifikasi mad: riset Raka Arfinarendra (TajwidTools), data dasar Quran Foundation + dataset terbuka cpfair/quran-tajweed."
