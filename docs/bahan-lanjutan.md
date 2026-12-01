# Bahan lanjutan — untuk Tajwidy

Pelengkap `temuan-taksonomi-mad.md` + `reclass-mad.json`. Semua bebas dipakai; angka verifikasi disertakan.

## 1. `selisih-lam-qamariyah.json` — selisih himpunan lam qamariyah

**REVISI 21 Nov (koreksi penting):** versi awal dokumen ini mengklaim 461 ayat "kelewat" di Tajwidy — **klaim itu salah**, akibat bug di derivasi kami: kata `ٱلَّذِى/ٱلَّذِينَ` (satu lam + syadda) ikut terhitung qamariyyah. Setelah diperbaiki, kondisi sebenarnya:

- himpunan kami (perbaikan): 3.247 ayat · Tajwidy (update 21 Nov): 3.304 ayat — **Tajwidy sedikit lebih lengkap**
- ada di kami, tidak di Tajwidy: **1 ayat** (89:14)
- ada di Tajwidy, tidak di kami: **58 ayat** — mayoritas kata pembawanya jenis `ٱلَّذِى` / `ٱلسَّ` / `ٱلنَّ` (kemungkinan kelas edge-case encoding syadda yang sama, di sisi Tajwidy)

Kedua himpunan 98% identik; sisa selisih kecil dan tidak perlu ditindaklanjuti kecuali ingin diperiksa santai.

## 2. `mad-iwad-waqf.json` — daftar mad iwad (kelas yang belum ada di data QF)

Mad iwad = tanwin fathah yang dibaca alif saat berhenti (contoh: `هُدًۭى` saat waqf dibaca *hudal-*). Kelas ini tidak ada sama sekali di data QF maupun di practice-index. Daftar ini berisi **3.103 posisi** tanwin-fathah yang berada di titik berhenti resmi (bertanda waqf/mu'anaqah: ۖ ۗ ۘ ۛ ۢ ۣ ۭ) — pada posisi itulah iwad berlaku saat qari berhenti.

Catatan: daftar ini belum termasuk tanwin-fathah di ujung ayat (tanpa tanda waqf) — bisa dilengkapi dengan cara yang sama kalau mau dijadikan kelas filter sendiri.

## 3. Koreksi temuan #2 (mad waqf tengah ayat)

Klaim awal "±226 mad di tanda waqf tengah ayat tidak tertandai" ternyata **berlebihan** setelah dirinci: sebagian besar ternyata mad di **ujung ayat** dengan kata terakhir yang panjang (mis. `...غَٰفِلٍ عَمَّا تَعْمَلُونَ`) — posisi ini sudah tercakup di kelas mad-'aridh yang ada. Yang betul-betul tengah-ayat dan bertanda waqf terdeteksi andal hanya **±15 posisi** (contoh: `شَىْءٍۢ` di 2:148 — lin saat berhenti). Jika ingin ditambahkan ke kelas mad-aridh/lin, daftarnya kecil dan mudah diverifikasi manual.

Maaf atas angka awal yang terlalu besar — lebih baik dikoreksi sekarang daripada bikin kerja tambahan.

## Yang sengaja belum disertakan

- **Hukum ra, madd silah, saktah, sub-jenis mad lazim**: derivasi otomatisnya rawan salah (kasus khilaf seperti ra jawazul wajhain butuh daftar terverifikasi manual). Kalau suatu saat mau ditambahkan sebagai kelas filter, lebih aman dikerjakan dan diverifikasi bersama dari awal.
- Indeks anotasi pada dataset pembanding (quranjson/cpfair) ternyata tidak selalu sejajar dengan teksnya (13/114 surah rapi) — karena itu semua derivasi posisi di dokumen ini memakai teks langsung, bukan indeks.
