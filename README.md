# Tajweed Data

An open per-rule tajweed index of the whole Quran: all 6,236 verses annotated across 22 tajweed classes, plus the correction research that came out of building it. The dataset is derived from openly licensed sources only, and it cross-validates exactly against the Quran Foundation API on 14 of its rules.

It exists because Indonesian tajweed teachers need machine-searchable verse lists per rule combination (for lesson examples and practice sheets), and the datasets commonly used by apps deviate from mainstream Indonesian tajweed scholarship in one systematic way (see the ya-nida finding below).

## What is in this repository

| Path | Contents |
|---|---|
| `data/tajweed_release.json` | The dataset: per verse, the word list and rule occurrences (4.0 MB) |
| `data/release_index.json` | Rule → total occurrences + list of verse keys (342 KB) |
| `data/release_stats.json` | Per-rule counts, build statistics, and the full cross-validation report against the Quran Foundation dataset |
| `data/reclass-mad.json` | Correction list: 372 verses to reclassify + 248 verses to add (see below) |
| `data/selisih-lam-qamariyah.json` | Set difference for the lam qamariyyah class vs another implementation, for cross-checking |
| `docs/temuan-taksonomi-mad.md` | Research write-up of the misclassification finding, with sources (Bahasa Indonesia) |
| `docs/bahan-lanjutan.md` | Follow-up material: lam qamariyyah revision, mad iwad list, corrections (Bahasa Indonesia) |
| `scripts/build_release.mjs` | The zero-dependency Node.js build script, included for transparency (see Reproduce) |

## Dataset format

```json
{
  "2:21": {
    "w": ["يَٰٓأَيُّهَا", "ٱلنَّاسُ", "ٱتَّقُوا", "رَبَّكُمُ"],
    "r": [
      { "rule": "mad_jaiz_munfashil", "wi": 0 },
      { "rule": "lam_syamsiyyah_geminate", "wi": 1 }
    ]
  }
}
```

- Key: `"surah:verse"`.
- `w`: verse words (Uthmani text, split on spaces).
- `r`: rule occurrences; `wi` is the 0-based word index the rule was anchored to. `wi: -1` means the occurrence could not be anchored to a word (21% of occurrences, see limitations).
- Rule identifiers use Indonesian transliteration (`ikhfa_haqiqi`, `idgham_bighunnah`, `mad_wajib_muttashil`, ...). The 22 classes and their counts are listed in `data/release_stats.json`.

## Methodology

1. **Base annotation**: the golden/cpfair lineage ([cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed), CC BY 4.0), 18 rule classes, mapped to a 22-class taxonomy.
2. **Fixes**: 31 sites where the source marks `ha+hamzah` words (like `هَٰٓؤُلَاءِ`) as obligatory mad instead of permissible mad, inconsistent with the source's own treatment of the `أ` variant.
3. **Text-derived classes** the source lacks, derived directly from the Uthmani text with deterministic scans: izhar halqi, izhar syafawi, lam qamariyyah, lam syamsiyyah, lam syamsiyyah geminate, and a qalqalah kubra/sughra split by pause marks (following the classical per-letter-at-waqf definition).
4. **Re-anchoring**: the source's annotation indexes do not align with its own text field (only 13/114 surahs align at 95%+), so positions are re-anchored to the text by rule-specific character matching within an 8-character window. Result: 44,056 of 55,883 occurrences anchored (79%).
5. **Cross-validation** against the Quran Foundation tajweed markup (as a reference only, not as a source): 14 of 22 classes match with Jaccard 1.000 at the verse-set level. The remaining differences are definitional and documented in `data/release_stats.json`, for example qalqalah kubra (164 here vs 742 there: classical definition marks the letter at an actual pause, theirs marks the last word) and the lam classes (this dataset counts `ٱل` anywhere in a word, not only word-initial). The munfasil count also matches an independent count by tilawa.ai exactly (3,172).

The Quran Foundation markup is never redistributed here (its developer terms forbid build-time bundling); it is used only as a validation reference during development.

## The ya-nida finding

While auditing, 713 sites were found where mainstream datasets follow the rasm (orthography) instead of the i'rab (grammar) and mark permissible mad (mad jaiz munfashil) as obligatory mad (mad wajib muttashil). Three pattern families, all involving hamzah:

- `يَا` (vocative ya) fused with a following hamzah word: 173 sites
- `هَا` (attention ha) fused with a following hamzah word: 45 sites
- word-final permissible mad followed by a hamzah-initial word: 495 sites

Mainstream references (IslamOnline's tajweed section, the Moroccan Habous ministry curriculum, standard Indonesian tajweed textbooks) classify all three as munfashil. `data/reclass-mad.json` contains the correction: 372 verses to reclassify and 248 verses to add to the permissible-mad class. The full argument with sources is in `docs/temuan-taksonomi-mad.md`.

This correction package was contributed to [Tajwidy](https://tajwidy.web.id), an Indonesian tajwid practice app, which applied it in full on 21 Nov 2026.

## Known limitations

Stated plainly, because this is a research dataset:

- **mad_tabii coverage**: 4,160 verses here. An audit of another implementation (Tajwidy's, after their own fixes) suggests ~5,996 verses are possible; re-deriving this class from text is the top item on the roadmap.
- **Unanchored occurrences**: 21% of occurrences have no word index (`wi: -1`), which means no word-level highlighting for those in a UI.
- **Deliberately excluded classes**: hukum ra, mad silah, saktah, and the mad lazim sub-types are not included because automatic derivation is error-prone without manual verification.
- The docs are in Bahasa Indonesia; the dataset keys and rule identifiers are language-neutral.

## Reproduce

```sh
node scripts/build_release.mjs
```

The script is zero-dependency Node.js (developed with v22). It is included for transparency of the methodology above. It requires two local inputs that are deliberately not redistributed in this repository: the golden-lineage dataset (obtainable from the cpfair/quran-tajweed lineage, CC BY 4.0) and a Quran Foundation-derived audit dataset (obtainable from the Quran Foundation API with your own credentials; their terms do not allow redistribution). Adapt the two input paths at the top of the script accordingly. The committed files in `data/` are the build outputs of this script.

## License and attribution

- **Data** (`data/` and the derivations described above): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Base annotation from [cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed) (CC BY 4.0); include that attribution when you use this dataset. The underlying Uthmani text comes from the [Tanzil.net](https://tanzil.net/download) Uthmani text as distributed with the cpfair project; Tanzil.net terms of use apply to the original text file. Cross-validation reference: Quran Foundation API (not redistributed).
- **Code** (`scripts/`): MIT, see [LICENSE](LICENSE).
- If the mad reclassification helps your project, the requested credit format is in `docs/temuan-taksonomi-mad.md`.

## Ringkasan (Bahasa Indonesia)

Dataset tajwid terbuka untuk seluruh Al-Quran: 6.236 ayat beranotasi 22 kelas hukum tajwid, plus riset koreksi klasifikasi yang lahir dari proses pembuatannya. Bahan dasarnya bersumber dari lineage cpfair/quran-tajweed (CC BY 4.0), bukan dari bundle API berbayar-izinkan; markup Quran Foundation hanya dipakai sebagai pembanding validasi (14 dari 22 kelas cocok eksak dengan Jaccard 1.000; selisih sisanya adalah beda definisi yang didokumentasikan).

Temuan utama: 713 situs di dataset mainstream mengikuti rasm alih-alih i'rab, menandai mad jaiz munfashil sebagai mad wajib muttashil (keluarga pola ya-nida, ha-tanbih, dan mad ujung kata sebelum hamzah). Koreksinya (372 ayat reclass + 248 ayat tambahan) tersedia di `data/reclass-mad.json` dan telah diterapkan penuh oleh Tajwidy (tajwidy.web.id) pada 21 Nov 2026. Keterbatasan yang diketahui dicatat terbuka di README (cakupan mad_tabii, 21% posisi tanpa anchor kata, kelas yang sengaja ditunda). Data CC BY 4.0, kode MIT.
