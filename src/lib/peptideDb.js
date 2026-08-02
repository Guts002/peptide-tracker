// Umfangreiche Datenbank bekannter Peptide – für die Such-/Scrollauswahl im Formular.
// Sortiert nach Häufigkeit der Verwendung im Biohacking-/Longevity-Bereich.

export const PEPTIDE_DB = [
  // ---- GLP-1 / Stoffwechsel ----
  { name: 'Retatrutide', category: 'GLP-1 / Stoffwechsel', aliases: ['GIP/GLP-1/Glucagon-Triagonist'] },
  { name: 'Tirzepatide', category: 'GLP-1 / Stoffwechsel', aliases: ['Mounjaro', 'GIP/GLP-1'] },
  { name: 'Semaglutide', category: 'GLP-1 / Stoffwechsel', aliases: ['Wegovy', 'Ozempic'] },
  { name: 'Liraglutide', category: 'GLP-1 / Stoffwechsel', aliases: ['Victoza', 'Saxenda'] },
  { name: 'AOD-9604', category: 'GLP-1 / Stoffwechsel', aliases: ['AOD9604', 'Fettstoffwechsel-Fragment'] },
  { name: 'HGH Frag 176-191', category: 'GLP-1 / Stoffwechsel', aliases: ['AOD 176-191', 'HGH Fragment'] },
  { name: 'Tesofensine Peptide', category: 'GLP-1 / Stoffwechsel', aliases: [] },

  // ---- Wachstumshormon-Sekretagoge ----
  { name: 'Ipamorelin', category: 'GHRP / Sekretagoge', aliases: ['Ipamorelin acetate'] },
  { name: 'CJC-1295', category: 'GHRP / Sekretagoge', aliases: ['CJC1295', 'Mod GRF 1-29'] },
  { name: 'CJC-1295 with DAC', category: 'GHRP / Sekretagoge', aliases: ['CJC 1295 DAC'] },
  { name: 'GHRP-2', category: 'GHRP / Sekretagoge', aliases: ['Growth Hormone Releasing Peptide 2'] },
  { name: 'GHRP-6', category: 'GHRP / Sekretagoge', aliases: ['Growth Hormone Releasing Peptide 6'] },
  { name: 'Sermorelin', category: 'GHRP / Sekretagoge', aliases: ['GRF 1-29'] },
  { name: 'Tesamorelin', category: 'GHRP / Sekretagoge', aliases: ['Egrifta'] },
  { name: 'Hexarelin', category: 'GHRP / Sekretagoge', aliases: [] },
  { name: 'MK-677', category: 'GHRP / Sekretagoge', aliases: ['Ibutamoren', 'Ibutamoren Mesylate'] },

  // ---- Regeneration / Gelenke / Haut ----
  { name: 'BPC-157', category: 'Regeneration', aliases: ['Body Protection Compound'] },
  { name: 'TB-500', category: 'Regeneration', aliases: ['Thymosin Beta-4', 'TB4'] },
  { name: 'GHK-Cu', category: 'Regeneration', aliases: ['Copper Tripeptide', 'GHK Copper'] },
  { name: 'KPV', category: 'Regeneration', aliases: ['Tripeptide KPV', 'Anti-Inflammatorisch'] },
  { name: 'A-Rod 002', category: 'Regeneration', aliases: [] },
  { name: 'Pentadecapeptide BPC', category: 'Regeneration', aliases: [] },

  // ---- Immunsystem / Thymus ----
  { name: 'Thymosin Alpha-1', category: 'Immunsystem', aliases: ['TA-1', 'Thymalfasin', 'Zadaxin'] },
  { name: 'Thymosin Beta-4', category: 'Immunsystem', aliases: ['TB-4', 'TB4'] },
  { name: 'LL-37', category: 'Immunsystem', aliases: ['Antimicrobial Peptide'] },
  { name: 'Epitalon', category: 'Immunsystem', aliases: ['Epithalon', 'Epithalamin'] },
  { name: 'Pinealon', category: 'Immunsystem', aliases: [] },
  { name: 'Vilon', category: 'Immunsystem', aliases: [] },

  // ---- Kognition / Gehirn ----
  { name: 'Semax', category: 'Kognition', aliases: ['Semax 0.1%', 'N-Acetyl Semax'] },
  { name: 'Selank', category: 'Kognition', aliases: [] },
  { name: 'NA-Semax Amidate', category: 'Kognition', aliases: ['NA Semax Amidate'] },
  { name: 'Dihexa', category: 'Kognition', aliases: [] },
  { name: 'Cerebrolysin', category: 'Kognition', aliases: ['Cere'] },
  { name: 'P21', category: 'Kognition', aliases: [] },
  { name: 'Noopept', category: 'Kognition', aliases: ['N-Phenylacetyl-L-prolylglycine ethyl ester'] },
  { name: 'Semorelin', category: 'Kognition', aliases: [] },
  { name: 'NSI-189', category: 'Kognition', aliases: [] },

  // ---- Stimmung / Antidepressiv ----
  { name: 'Anamorelin', category: 'Stimmung', aliases: [] },
  { name: '9-MBC', category: 'Stimmung', aliases: ['9-Methyl-beta-carboline'] },

  // ---- Sexualität / Bräune ----
  { name: 'Melanotan II', category: 'Sexualität / Bräune', aliases: ['MT-2'] },
  { name: 'PT-141', category: 'Sexualität / Bräune', aliases: ['Bremelanotide'] },
  { name: 'Melanotan I', category: 'Sexualität / Bräune', aliases: ['MT-1', 'Afamelanotide'] },

  // ---- Mitochondrien / Energie ----
  { name: 'MOTS-c', category: 'Mitochondrien', aliases: ['MOTS c'] },
  { name: 'SS-31', category: 'Mitochondrien', aliases: ['Elamipretide', 'Bendavia'] },
  { name: 'NAD+', category: 'Mitochondrien', aliases: ['Nicotinamid-Adenin-Dinukleotid'] },
  { name: 'NMN', category: 'Mitochondrien', aliases: ['Nicotinamid-Mononukleotid'] },
  { name: 'NR', category: 'Mitochondrien', aliases: ['Nicotinamid-Ribosid'] },
  { name: 'Folate Peptide', category: 'Mitochondrien', aliases: [] },

  // ---- Langlebigkeit / Senolytika ----
  { name: 'Fisetin', category: 'Langlebigkeit', aliases: ['Senolytikum'] },
  { name: 'Rapamycin', category: 'Langlebigkeit', aliases: ['Sirolimus'] },
  { name: 'Sulforaphane', category: 'Langlebigkeit', aliases: [] },
  { name: 'Apigenin', category: 'Langlebigkeit', aliases: [] },
  { name: 'Quercetin', category: 'Langlebigkeit', aliases: [] },
  { name: 'Glycine', category: 'Langlebigkeit', aliases: [] },
  { name: 'Taurine', category: 'Langlebigkeit', aliases: [] },

  // ---- Schilddrüse / Hormone ----
  { name: 'HGH (Somatropin)', category: 'Hormone', aliases: ['Wachstumshormon'] },
  { name: 'IGF-1 LR3', category: 'Hormone', aliases: ['Long R3 IGF-1'] },
  { name: 'IGF-1 DES', category: 'Hormone', aliases: [] },
  { name: 'Gonadorelin', category: 'Hormone', aliases: ['GnRH', 'LHRH'] },
  { name: 'Kisspeptin-10', category: 'Hormone', aliases: [] },
  { name: 'ACTH 1-24', category: 'Hormone', aliases: [] },

  // ---- Schlaf / Entspannung ----
  { name: 'DSIP', category: 'Schlaf', aliases: ['Delta Sleep Inducing Peptide'] },
  { name: 'GABA Peptide', category: 'Schlaf', aliases: [] },

  // ---- Antioxidantien / Schutz ----
  { name: 'Glutathione', category: 'Antioxidantien', aliases: ['GSH'] },
  { name: 'N-Acetyl Cysteine', category: 'Antioxidantien', aliases: ['NAC'] },
  { name: 'ALA', category: 'Antioxidantien', aliases: ['Alpha-Liponsäure'] },
  { name: 'CoQ10 Peptide', category: 'Antioxidantien', aliases: [] },
  { name: 'PQQ', category: 'Antioxidantien', aliases: ['Pyrroloquinolinchinon'] },

  // ---- Haut / Beauty ----
  { name: 'Matrixyl 3000', category: 'Haut / Beauty', aliases: [] },
  { name: 'Matrixyl Synthe6', category: 'Haut / Beauty', aliases: [] },
  { name: 'Argireline', category: 'Haut / Beauty', aliases: ['Acetyl Hexapeptide-8'] },
  { name: 'Copper Tripeptide-1', category: 'Haut / Beauty', aliases: ['GHK-Cu'] },
  { name: 'Palmitoyl Pentapeptide-4', category: 'Haut / Beauty', aliases: [] },

  // ---- Sonstige / Lab ----
  { name: 'Hyaluronsäure Peptid', category: 'Sonstige', aliases: [] },
  { name: 'Collagen Peptide', category: 'Sonstige', aliases: [] },
  { name: 'Creatine Peptide', category: 'Sonstige', aliases: [] },
  { name: 'Beta-Alanine', category: 'Sonstige', aliases: [] },
  { name: 'L-Carnitine', category: 'Sonstige', aliases: ['L-Carnitine L-Tartrate'] }
]

export const PEPTIDE_CATEGORIES = [...new Set(PEPTIDE_DB.map(p => p.category))]

export function searchPeptides(query) {
  const q = query.trim().toLowerCase()
  const list = q ? PEPTIDE_DB.filter(p =>
    p.name.toLowerCase().includes(q) ||
    p.aliases.some(a => a.toLowerCase().includes(q)) ||
    p.category.toLowerCase().includes(q)
  ) : PEPTIDE_DB
  // Dedupe nach Name (Sicherheitsnetz)
  const seen = new Set()
  return list.filter(p => {
    if (seen.has(p.name)) return false
    seen.add(p.name)
    return true
  })
}
