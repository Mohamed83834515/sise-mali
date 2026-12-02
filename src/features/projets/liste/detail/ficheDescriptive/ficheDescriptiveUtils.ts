import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  AlignmentType,
  BorderStyle,
  Document,
  Packer,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx'

export function computeFenetreAnnees(annee: number): FicheFenetreAnnees {
  return {
    cumule_date: `31/12/${annee - 1}`,
    realise: annee - 1,
    estimation: annee,
    previsions: [annee + 1, annee + 2, annee + 3],
  }
}

export function formatMoney(val: number | string | undefined | null): string {
  const num = Number(val ?? 0)
  if (!Number.isFinite(num)) return '0,00'
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

export function formatMoneyInt(val: number | string | undefined | null): string {
  const num = Number(val ?? 0)
  if (!Number.isFinite(num)) return '0'
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 2,
  }).format(num)
}

export const RUBRIQUES_LABELS: Record<FicheRubriqueIntrant, string> = {
  PERSONNEL: 'PERSONNEL',
  FORMATION: 'FORMATION',
  EQUIPEMENT: 'ÉQUIPEMENT',
  AUTRE: 'AUTRE',
}

export const SOURCES_INTERIEURES_ORDER: FicheSourceFinancementInterieur[] = [
  'EQUIP-INVESTISSEMENT',
  'COLLECTIVITE',
  'COMMUNAUTE',
  'AUTOFINANCEMENT',
  'AUTRE',
]

export function getPeriodColumns(fenetre: FicheFenetreAnnees): Array<{
  annee: number
  type_periode: FicheTypePeriodeResultat
  label: string
}> {
  return [
    {
      annee: fenetre.realise,
      type_periode: 'REALISE',
      label: `Réalisé (${fenetre.realise})`,
    },
    {
      annee: fenetre.estimation,
      type_periode: 'ESTIMATION',
      label: `Estimation (${fenetre.estimation})`,
    },
    ...fenetre.previsions.map((yr) => ({
      annee: yr,
      type_periode: 'PREVISION' as const,
      label: `Prévision (${yr})`,
    })),
  ]
}

export function getDepensePeriodColumns(fenetre: FicheFenetreAnnees): Array<{
  annee: number
  type_periode: FicheTypePeriodeDepense
  label: string
}> {
  return [
    {
      annee: fenetre.realise,
      type_periode: 'CUMULE',
      label: `Cum. ${fenetre.cumule_date}`,
    },
    {
      annee: fenetre.realise,
      type_periode: 'REALISE',
      label: `Réal. ${fenetre.realise}`,
    },
    {
      annee: fenetre.estimation,
      type_periode: 'ESTIMATION',
      label: `Estimation ${fenetre.estimation}`,
    },
    ...fenetre.previsions.map((yr) => ({
      annee: yr,
      type_periode: 'PREVISION' as const,
      label: `Prévision ${yr}`,
    })),
  ]
}

export function exportFicheDescriptivePdf(
  fiche: FicheDescriptive,
  projet: Projet,
  helpers: {
    getLocaliteName: (id: number | null | undefined) => string
    getPhaseName: (id: number) => string
    getActeurName: (id: number | null | undefined) => string
  }
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const fenetre = fiche.fenetre_annees ?? computeFenetreAnnees(fiche.annee)
  const periods = getPeriodColumns(fenetre)
  const depPeriods = getDepensePeriodColumns(fenetre)
  const pageWidth = doc.internal.pageSize.getWidth()

  // En-tête officiel
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text("MINISTÈRE DE L'ÉCONOMIE ET DES FINANCES", 14, 14)
  doc.setFont('helvetica', 'italic')
  doc.setFontSize(8.5)
  doc.text('DIRECTION NATIONALE DE LA PLANIFICATION DU DÉVELOPPEMENT (DNPD)', 14, 19)

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(10)
  doc.text('République du Mali', pageWidth - 14, 14, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8)
  doc.text('Un Peuple — Un But — Une Foi', pageWidth - 14, 19, { align: 'right' })

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(12)
  doc.text(
    `FICHE DESCRIPTIVE — ${projet.intitule_projet ?? projet.sigle_projet} (${fiche.annee})`,
    pageWidth / 2,
    27,
    { align: 'center' }
  )

  let y = 33
  const sectionHeader = (title: string) => {
    if (y > 180) {
      doc.addPage()
      y = 16
    }
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(9.5)
    doc.text(title, 14, y)
    y += 3
  }

  // Section 1
  const s1 = fiche.section_1_renseignements ?? {}
  sectionHeader('1. RENSEIGNEMENTS SIGNALÉTIQUES ET ADMINISTRATIFS')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    body: [
      ['Projet', String(s1.projet ?? s1.intitule_projet ?? projet.intitule_projet ?? '—'), 'Ref (RNP)', String(s1.ref_rnp ?? projet.code_projet ?? '—')],
      ['Gestionnaire', String(s1.gestionnaire ?? '—'), 'Durée (AN)', `${projet.duree_projet ?? '—'} ans`],
      ['Service', String(s1.service ?? '—'), 'Début / Fin', `${String(s1.debut ?? projet.date_demarrage_projet ?? '—')} / ${String(s1.fin ?? '—')}`],
      ['Secteur / Sous-secteur', `${String(s1.secteur ?? '—')} / ${String(s1.sous_secteur ?? '—')}`, 'Coût (FCFA)', formatMoneyInt(Number(s1.cout ?? projet.budget_projet ?? 0))],
      ['Nature / Envergure', `${String(s1.nature ?? '—')} / ${String(s1.envergure ?? '—')}`, 'Financement', String(s1.financement ?? '—')],
    ],
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  // Section 2
  const s2 = fiche.section_2_zones
  sectionHeader('2. LOCALISATION ADMINISTRATIVE DES ACTIVITÉS ET DU FINANCEMENT')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    head: [['Région', 'Cercle', 'Commune', 'Village', 'Précision']],
    body:
      s2?.zones_intervention?.length
        ? s2.zones_intervention.map((z) => [
            helpers.getLocaliteName(z.region),
            helpers.getLocaliteName(z.cercle),
            helpers.getLocaliteName(z.commune),
            helpers.getLocaliteName(z.village),
            z.precision || '—',
          ])
        : [['—', '—', '—', '—', 'Aucune zone renseignée']],
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  // Section 3
  const s3 = fiche.section_3_calendrier
  const calYears = [fenetre.realise, fenetre.estimation, ...fenetre.previsions]
  sectionHeader("3. CALENDRIER D'AVANCEMENT")
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    head: [['Phase', 'Sous-phase', ...calYears.map(String)]],
    body:
      s3?.sous_phases?.length
        ? s3.sous_phases.map((sp) => [
            helpers.getPhaseName(sp.phase),
            sp.nom_sous_phase || '—',
            ...calYears.map((yr) =>
              sp.annees?.find((a) => a.annee === yr)?.statut ? 'X' : ''
            ),
          ])
        : [['—', 'Aucune sous-phase', ...calYears.map(() => '')]],
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  // Section 4
  const s4 = fiche.section_4_resultats
  sectionHeader('4. RÉSULTATS ATTENDUS ET/OU ATTEINTS (EXTRANTS)')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    head: [
      [
        'Spécification',
        'Unité',
        'Niveau Cible',
        `Cumulé ${fenetre.cumule_date}`,
        ...periods.map((p) => p.label),
      ],
    ],
    body:
      s4?.resultats?.length
        ? s4.resultats.map((r) => [
            r.specification,
            r.unite,
            String(r.niveau_cible),
            String(r.cumule_precedent),
            ...periods.map((p) => {
              const found = r.valeurs?.find(
                (v) => v.annee === p.annee && v.type_periode === p.type_periode
              )
              return String(found?.valeur ?? 0)
            }),
          ])
        : [['—', '—', '0', '0', ...periods.map(() => '0')]],
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  // Section 5 & 6
  const s5 = fiche.section_5_activites_moyens
  sectionHeader('5. ACTIVITÉS ET MOYENS / INTRANTS')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    head: [['Rubrique', 'Description']],
    body: (s5?.moyens_intrants ?? []).map((m) => [
      RUBRIQUES_LABELS[m.rubrique] ?? m.rubrique,
      m.description || '—',
    ]),
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  const s6 = fiche.section_6_objectifs
  sectionHeader('6. OBJECTIFS')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 1.5 },
    head: [['Catégorie', 'Intitulé']],
    body:
      s6?.objectifs?.length
        ? s6.objectifs.map((o) => [
            o.categorie === 'GENERAL' ? 'Objectif général' : 'Objectif spécifique',
            o.intitule,
          ])
        : [['—', 'Aucun objectif défini']],
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  // Section 7
  const s7 = fiche.section_7_financement_exterieur
  sectionHeader('7. IDENTIFICATION ET PROJECTION DU FINANCEMENT EXTÉRIEUR')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 6.5, cellPadding: 1.2 },
    head: [
      [
        'Bailleur',
        'Cd Accord',
        'Sign.',
        'RNA',
        'Nature',
        'Mt Accord',
        `Décaissé ${fenetre.cumule_date}`,
        ...periods.flatMap((p) => [`${p.label} AE`, `${p.label} CP`]),
      ],
    ],
    body:
      s7?.financements?.length
        ? s7.financements.map((f) => [
            helpers.getActeurName(f.bailleur),
            f.code_accord || '—',
            f.date_signature || '—',
            f.rna || '—',
            f.nature || '—',
            formatMoney(f.montant_accord),
            formatMoney(f.decaisse_cumule),
            ...periods.flatMap((p) => {
              const l = f.lignes?.find(
                (x) => x.annee === p.annee && x.type_periode === p.type_periode
              )
              return [formatMoney(l?.ae ?? 0), formatMoney(l?.cp ?? 0)]
            }),
          ])
        : [['—', '—', '—', '—', '—', '0,00', '0,00', ...periods.flatMap(() => ['0,00', '0,00'])]],
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  // Section 8
  const s8 = fiche.section_8_financement_interieur
  sectionHeader('8. SITUATION ET PROJECTION DU FINANCEMENT INTÉRIEUR')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 6.5, cellPadding: 1.2 },
    head: [
      [
        'Source de financement',
        `Décaissé ${fenetre.cumule_date}`,
        ...periods.flatMap((p) => [`${p.label} AE`, `${p.label} CP`]),
      ],
    ],
    body: (s8?.financements ?? []).map((f) => [
      f.source,
      formatMoney(f.decaisse_cumule),
      ...periods.flatMap((p) => {
        const l = f.lignes?.find(
          (x) => x.annee === p.annee && x.type_periode === p.type_periode
        )
        return [formatMoney(l?.ae ?? 0), formatMoney(l?.cp ?? 0)]
      }),
    ]),
  })
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6

  // Section 9
  const s9 = fiche.section_9_depenses
  sectionHeader('9. SUIVI ET PRÉVISION DES DÉPENSES TOTALES')
  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { fontSize: 6.5, cellPadding: 1.2 },
    head: [
      [
        'Nature des dépenses',
        ...depPeriods.flatMap((p) => [`${p.label} TOT`, `${p.label} INT`, `${p.label} EXT`]),
      ],
    ],
    body: (s9?.depenses ?? []).map((d) => [
      d.nature_depense,
      ...depPeriods.flatMap((p) => {
        const l = d.lignes?.find(
          (x) => x.annee === p.annee && x.type_periode === p.type_periode
        )
        const vInt = Number(l?.valeur_int ?? 0)
        const vExt = Number(l?.valeur_ext ?? 0)
        const vTot = l?.valeur_totale != null ? Number(l.valeur_totale) : vInt + vExt
        return [formatMoney(vTot), formatMoney(vInt), formatMoney(vExt)]
      }),
    ]),
  })

  doc.save(`fiche-descriptive-${projet.code_projet ?? projet.id_projet}-${fiche.annee}.pdf`)
}

function makeDocxCell(
  text: string,
  options?: { bold?: boolean; shaded?: boolean; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; colSpan?: number }
) {
  return new TableCell({
    columnSpan: options?.colSpan,
    shading: options?.shaded
      ? { type: ShadingType.CLEAR, fill: 'F1F5F9' }
      : undefined,
    borders: {
      top: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
      bottom: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
      left: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
      right: { style: BorderStyle.SINGLE, size: 4, color: 'CBD5E1' },
    },
    children: [
      new Paragraph({
        alignment: options?.align ?? AlignmentType.LEFT,
        spacing: { before: 40, after: 40 },
        children: [
          new TextRun({
            text,
            bold: options?.bold,
            size: 16,
            font: 'Calibri',
          }),
        ],
      }),
    ],
  })
}

function makeDocxTable(headers: string[], rows: string[][]) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: headers.map((h) =>
          makeDocxCell(h, { bold: true, shaded: true, align: AlignmentType.CENTER })
        ),
      }),
      ...rows.map(
        (r) =>
          new TableRow({
            children: r.map((cell) => makeDocxCell(cell)),
          })
      ),
    ],
  })
}

function makeDocxSectionTitle(text: string) {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 20,
        font: 'Calibri',
      }),
    ],
  })
}

export async function exportFicheDescriptiveWord(
  fiche: FicheDescriptive,
  projet: Projet,
  helpers: {
    getLocaliteName: (id: number | null | undefined) => string
    getPhaseName: (id: number) => string
    getActeurName: (id: number | null | undefined) => string
  }
) {
  const fenetre = fiche.fenetre_annees ?? computeFenetreAnnees(fiche.annee)
  const periods = getPeriodColumns(fenetre)
  const depPeriods = getDepensePeriodColumns(fenetre)
  const s1 = fiche.section_1_renseignements ?? {}
  const s2 = fiche.section_2_zones
  const s3 = fiche.section_3_calendrier
  const s4 = fiche.section_4_resultats
  const s5 = fiche.section_5_activites_moyens
  const s6 = fiche.section_6_objectifs
  const s7 = fiche.section_7_financement_exterieur
  const s8 = fiche.section_8_financement_interieur
  const s9 = fiche.section_9_depenses
  const calYears = [fenetre.realise, fenetre.estimation, ...fenetre.previsions]

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { orientation: PageOrientation.LANDSCAPE },
            margin: { top: 600, right: 600, bottom: 600, left: 600 },
          },
        },
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: "MINISTÈRE DE L'ÉCONOMIE ET DES FINANCES — DNPD | RÉPUBLIQUE DU MALI",
                bold: true,
                size: 20,
              }),
            ],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
            children: [
              new TextRun({
                text: `FICHE DESCRIPTIVE — ${projet.intitule_projet ?? projet.sigle_projet} (${fiche.annee})`,
                bold: true,
                size: 24,
              }),
            ],
          }),

          makeDocxSectionTitle('1. RENSEIGNEMENTS SIGNALÉTIQUES ET ADMINISTRATIFS'),
          makeDocxTable(
            ['Champ', 'Valeur', 'Champ', 'Valeur'],
            [
              ['Projet', String(s1.projet ?? s1.intitule_projet ?? projet.intitule_projet ?? '—'), 'Ref (RNP)', String(s1.ref_rnp ?? projet.code_projet ?? '—')],
              ['Gestionnaire', String(s1.gestionnaire ?? '—'), 'Durée (AN)', `${projet.duree_projet ?? '—'} ans`],
              ['Service', String(s1.service ?? '—'), 'Début / Fin', `${String(s1.debut ?? projet.date_demarrage_projet ?? '—')} / ${String(s1.fin ?? '—')}`],
              ['Secteur / Sous-secteur', `${String(s1.secteur ?? '—')} / ${String(s1.sous_secteur ?? '—')}`, 'Coût (FCFA)', formatMoneyInt(Number(s1.cout ?? projet.budget_projet ?? 0))],
              ['Nature / Envergure', `${String(s1.nature ?? '—')} / ${String(s1.envergure ?? '—')}`, 'Financement', String(s1.financement ?? '—')],
            ]
          ),

          makeDocxSectionTitle('2. LOCALISATION ADMINISTRATIVE DES ACTIVITÉS ET DU FINANCEMENT'),
          makeDocxTable(
            ['Région', 'Cercle', 'Commune', 'Village', 'Précision'],
            s2?.zones_intervention?.length
              ? s2.zones_intervention.map((z) => [
                  helpers.getLocaliteName(z.region),
                  helpers.getLocaliteName(z.cercle),
                  helpers.getLocaliteName(z.commune),
                  helpers.getLocaliteName(z.village),
                  z.precision || '—',
                ])
              : [['—', '—', '—', '—', 'Aucune zone renseignée']]
          ),

          makeDocxSectionTitle("3. CALENDRIER D'AVANCEMENT"),
          makeDocxTable(
            ['Phase', 'Sous-phase', ...calYears.map(String)],
            s3?.sous_phases?.length
              ? s3.sous_phases.map((sp) => [
                  helpers.getPhaseName(sp.phase),
                  sp.nom_sous_phase || '—',
                  ...calYears.map((yr) =>
                    sp.annees?.find((a) => a.annee === yr)?.statut ? '✓' : '-'
                  ),
                ])
              : [['—', 'Aucune sous-phase', ...calYears.map(() => '-')]]
          ),

          makeDocxSectionTitle('4. RÉSULTATS ATTENDUS ET/OU ATTEINTS (EXTRANTS)'),
          makeDocxTable(
            ['Spécification', 'Unité', 'Niveau Cible', `Cumulé ${fenetre.cumule_date}`, ...periods.map((p) => p.label)],
            s4?.resultats?.length
              ? s4.resultats.map((r) => [
                  r.specification,
                  r.unite,
                  String(r.niveau_cible),
                  String(r.cumule_precedent),
                  ...periods.map((p) =>
                    String(
                      r.valeurs?.find(
                        (v) => v.annee === p.annee && v.type_periode === p.type_periode
                      )?.valeur ?? 0
                    )
                  ),
                ])
              : [['—', '—', '0', '0', ...periods.map(() => '0')]]
          ),

          makeDocxSectionTitle('5. ACTIVITÉS ET MOYENS / INTRANTS'),
          makeDocxTable(
            ['Rubrique', 'Description'],
            (s5?.moyens_intrants ?? []).map((m) => [
              RUBRIQUES_LABELS[m.rubrique] ?? m.rubrique,
              m.description || '—',
            ])
          ),

          makeDocxSectionTitle('6. OBJECTIFS'),
          makeDocxTable(
            ['Catégorie', 'Intitulé'],
            s6?.objectifs?.length
              ? s6.objectifs.map((o) => [
                  o.categorie === 'GENERAL' ? 'Objectif général' : 'Objectif spécifique',
                  o.intitule,
                ])
              : [['—', 'Aucun objectif défini']]
          ),

          makeDocxSectionTitle('7. IDENTIFICATION ET PROJECTION DU FINANCEMENT EXTÉRIEUR'),
          makeDocxTable(
            [
              'Bailleur',
              'Cd Accord',
              'Sign.',
              'RNA',
              'Nature',
              'Mt Accord',
              `Décaissé ${fenetre.cumule_date}`,
              ...periods.flatMap((p) => [`${p.label} AE`, `${p.label} CP`]),
            ],
            s7?.financements?.length
              ? s7.financements.map((f) => [
                  helpers.getActeurName(f.bailleur),
                  f.code_accord || '—',
                  f.date_signature || '—',
                  f.rna || '—',
                  f.nature || '—',
                  formatMoney(f.montant_accord),
                  formatMoney(f.decaisse_cumule),
                  ...periods.flatMap((p) => {
                    const l = f.lignes?.find(
                      (x) => x.annee === p.annee && x.type_periode === p.type_periode
                    )
                    return [formatMoney(l?.ae ?? 0), formatMoney(l?.cp ?? 0)]
                  }),
                ])
              : [['—', '—', '—', '—', '—', '0,00', '0,00', ...periods.flatMap(() => ['0,00', '0,00'])]]
          ),

          makeDocxSectionTitle('8. SITUATION ET PROJECTION DU FINANCEMENT INTÉRIEUR'),
          makeDocxTable(
            [
              'Source de financement',
              `Décaissé ${fenetre.cumule_date}`,
              ...periods.flatMap((p) => [`${p.label} AE`, `${p.label} CP`]),
            ],
            (s8?.financements ?? []).map((f) => [
              f.source,
              formatMoney(f.decaisse_cumule),
              ...periods.flatMap((p) => {
                const l = f.lignes?.find(
                  (x) => x.annee === p.annee && x.type_periode === p.type_periode
                )
                return [formatMoney(l?.ae ?? 0), formatMoney(l?.cp ?? 0)]
              }),
            ])
          ),

          makeDocxSectionTitle('9. SUIVI ET PRÉVISION DES DÉPENSES TOTALES'),
          makeDocxTable(
            [
              'Nature des dépenses',
              ...depPeriods.flatMap((p) => [`${p.label} TOT`, `${p.label} INT`, `${p.label} EXT`]),
            ],
            (s9?.depenses ?? []).map((d) => [
              d.nature_depense,
              ...depPeriods.flatMap((p) => {
                const l = d.lignes?.find(
                  (x) => x.annee === p.annee && x.type_periode === p.type_periode
                )
                const vInt = Number(l?.valeur_int ?? 0)
                const vExt = Number(l?.valeur_ext ?? 0)
                const vTot = l?.valeur_totale != null ? Number(l.valeur_totale) : vInt + vExt
                return [formatMoney(vTot), formatMoney(vInt), formatMoney(vExt)]
              }),
            ])
          ),
        ],
      },
    ],
  })

  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `fiche-descriptive-${projet.code_projet ?? projet.id_projet}-${fiche.annee}.docx`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
