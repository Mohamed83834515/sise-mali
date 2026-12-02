import { useState } from 'react'
import { FileDown, FileText, Loader2, X } from 'lucide-react'
import logoMali from '@/assets/images/logo-mali.png'
import { MaliFlag } from '@/components/others/mali-flag'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  RUBRIQUES_LABELS,
  SOURCES_INTERIEURES_ORDER,
  computeFenetreAnnees,
  exportFicheDescriptivePdf,
  exportFicheDescriptiveWord,
  formatMoney,
  getDepensePeriodColumns,
  getPeriodColumns,
} from './ficheDescriptiveUtils'
import { Section1Renseignements } from './sections/Section1Renseignements'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  fiche: FicheDescriptive
  projet: Projet
  helpers: {
    getLocaliteName: (id: number | null | undefined) => string
    getPhaseName: (id: number) => string
    getActeurName: (id: number | null | undefined) => string
  }
}

export function FicheDescriptiveExportPreviewDialog({
  open,
  onOpenChange,
  fiche,
  projet,
  helpers,
}: Props) {
  const [isExportingWord, setIsExportingWord] = useState(false)

  const fenetre = fiche.fenetre_annees ?? computeFenetreAnnees(fiche.annee)
  const periods = getPeriodColumns(fenetre)
  const depPeriods = getDepensePeriodColumns(fenetre)
  const calYears = [fenetre.realise, fenetre.estimation, ...fenetre.previsions]

  const s2 = fiche.section_2_zones
  const zones = s2?.zones_intervention ?? []
  const finRegions = s2?.financements_regions ?? []
  const s3 = fiche.section_3_calendrier?.sous_phases ?? []
  const s4 = fiche.section_4_resultats?.resultats ?? []
  const s5 = fiche.section_5_activites_moyens
  const s6 = fiche.section_6_objectifs?.objectifs ?? []
  const s7 = fiche.section_7_financement_exterieur?.financements ?? []
  const s8 = fiche.section_8_financement_interieur?.financements ?? []
  const s9 = fiche.section_9_depenses?.depenses ?? []

  const handleWordExport = async () => {
    setIsExportingWord(true)
    try {
      await exportFicheDescriptiveWord(fiche, projet, helpers)
    } finally {
      setIsExportingWord(false)
    }
  }

  // Group section 3 by phase
  const phasesMap = new Map<number, FicheSousPhaseItem[]>()
  for (const sp of s3) {
    const arr = phasesMap.get(sp.phase) ?? []
    arr.push(sp)
    phasesMap.set(sp.phase, arr)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className='flex h-[94vh] w-[96vw] max-w-[1440px] flex-col gap-0 overflow-hidden p-0 sm:max-w-[1440px]'
      >
        {/* Bandeau titre bleu */}
        <DialogHeader className='flex flex-row items-center justify-between border-b bg-sky-500 px-5 py-3 text-white'>
          <DialogTitle className='text-base font-bold tracking-tight text-white'>
            Export Fiche Descriptive ({projet.intitule_projet ?? projet.sigle_projet})
          </DialogTitle>
          <button
            type='button'
            onClick={() => onOpenChange(false)}
            className='rounded-full bg-red-500 p-1 text-white transition hover:bg-red-600'
            aria-label='Fermer'
          >
            <X className='h-4 w-4' />
          </button>
        </DialogHeader>

        {/* Barre d'actions Export */}
        <div className='flex flex-wrap items-center justify-end gap-3 border-b bg-white px-5 py-3'>
          <div className='min-w-[160px] rounded border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-800'>
            {fiche.annee}
          </div>
          <Button
            type='button'
            size='sm'
            onClick={() => exportFicheDescriptivePdf(fiche, projet, helpers)}
            className='h-9 bg-red-500 hover:bg-red-600 text-white font-semibold'
          >
            <FileDown className='mr-1.5 h-4 w-4' />
            Exporter en PDF
          </Button>
          <Button
            type='button'
            size='sm'
            disabled={isExportingWord}
            onClick={handleWordExport}
            className='h-9 bg-sky-500 hover:bg-sky-600 text-white font-semibold'
          >
            {isExportingWord ? (
              <Loader2 className='mr-1.5 h-4 w-4 animate-spin' />
            ) : (
              <FileText className='mr-1.5 h-4 w-4' />
            )}
            Exporter en Word
          </Button>
        </div>

        {/* Aperçu du document */}
        <div className='flex-1 overflow-y-auto bg-slate-100/60 p-4 sm:p-6'>
          <div className='mx-auto space-y-6 rounded-lg border border-sky-300 bg-white p-5 sm:p-7 shadow-xs'>
            {/* En-tête officiel Mali / MEF / DNPD */}
            <div className='flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between'>
              <div className='flex items-center gap-3'>
                <img
                  src={logoMali}
                  alt='Armoiries du Mali'
                  className='h-12 w-12 object-contain'
                />
                <div>
                  <div className='text-sm font-bold tracking-wide text-slate-700 uppercase'>
                    MINISTÈRE DE L&apos;ÉCONOMIE ET DES FINANCES
                  </div>
                  <div className='text-xs italic text-slate-500'>
                    DIRECTION NATIONALE DE LA PLANIFICATION DU DÉVELOPPEMENT (DNPD)
                  </div>
                </div>
              </div>

              <div className='flex flex-col items-start sm:items-end'>
                <span className='text-xs font-bold text-slate-700'>
                  République du Mali
                </span>
                <MaliFlag width={110} height={5} className='my-1 rounded-xs' />
                <span className='text-[11px] font-medium text-slate-600'>
                  Un Peuple — Un But — Une Foi
                </span>
              </div>
            </div>

            {/* Section 1 */}
            <Section1Renseignements fiche={fiche} projet={projet} />

            {/* Section 2 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                2. LOCALISATION ADMINISTRATIVE DES ACTIVITÉS ET DU FINANCEMENT
              </h3>
              <div className='grid grid-cols-1 gap-3 lg:grid-cols-12'>
                <div className='lg:col-span-8 overflow-x-auto'>
                  <table className='w-full border-collapse border border-slate-300 text-xs'>
                    <thead>
                      <tr className='bg-slate-100'>
                        <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>Régions</th>
                        <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>Cercles</th>
                        <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>Communes</th>
                        <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>Villages</th>
                        <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>Précision</th>
                      </tr>
                      <tr className='h-3 bg-sky-500'>
                        <th colSpan={5} className='border border-slate-300 p-0' />
                      </tr>
                    </thead>
                    <tbody>
                      {zones.length === 0 ? (
                        <tr>
                          <td colSpan={5} className='border border-slate-300 px-2 py-2 text-center text-slate-400 italic'>
                            Aucune zone renseignée
                          </td>
                        </tr>
                      ) : (
                        zones.map((z, idx) => (
                          <tr key={idx}>
                            <td className='border border-slate-300 px-2 py-1.5 font-medium'>
                              {helpers.getLocaliteName(z.region)}
                            </td>
                            <td className='border border-slate-300 px-2 py-1.5'>
                              {helpers.getLocaliteName(z.cercle)}
                            </td>
                            <td className='border border-slate-300 px-2 py-1.5'>
                              {helpers.getLocaliteName(z.commune)}
                            </td>
                            <td className='border border-slate-300 px-2 py-1.5'>
                              {helpers.getLocaliteName(z.village)}
                            </td>
                            <td className='border border-slate-300 px-2 py-1.5'>
                              {z.precision || '-'}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className='lg:col-span-4 overflow-x-auto'>
                  <table className='w-full border-collapse border border-slate-300 text-xs'>
                    <thead>
                      <tr className='bg-slate-100'>
                        <th colSpan={2} className='border border-slate-300 px-2 py-1.5 text-center font-bold uppercase'>
                          RÉPARTITION FINANCEMENT
                        </th>
                      </tr>
                      <tr className='bg-slate-50'>
                        <th className='border border-slate-300 px-2 py-1 text-left font-semibold'>Région</th>
                        <th className='w-24 border border-slate-300 px-2 py-1 text-right font-semibold'>(%)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {finRegions.map((f, idx) => (
                        <tr key={idx}>
                          <td className='border border-slate-300 px-2 py-1.5 font-medium'>
                            {f.est_ensemble_pays
                              ? 'Ensemble du pays'
                              : helpers.getLocaliteName(f.region)}
                          </td>
                          <td className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>
                            {Number(f.pourcentage_financement || 0).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Section 3 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                3. CALENDRIER D&apos;AVANCEMENT
              </h3>
              <div className='overflow-x-auto'>
                <table className='w-full border-collapse border border-slate-300 text-xs'>
                  <thead>
                    <tr className='bg-slate-100'>
                      <th rowSpan={2} className='border border-slate-300 px-3 py-1.5 text-center font-bold uppercase'>
                        PHASES / ÉTAPES
                      </th>
                      <th className='border border-slate-300 px-2 py-1 text-center font-bold uppercase'>OBSERVÉS</th>
                      <th className='border border-slate-300 px-2 py-1 text-center font-bold uppercase'>PROBABLES</th>
                      <th colSpan={fenetre.previsions.length} className='border border-slate-300 px-2 py-1 text-center font-bold uppercase'>
                        PRÉVISIBLES
                      </th>
                    </tr>
                    <tr className='bg-slate-50'>
                      {calYears.map((yr) => (
                        <th key={yr} className='w-20 border border-slate-300 px-2 py-1 text-center font-semibold'>
                          {yr}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {phasesMap.size === 0 ? (
                      <tr>
                        <td colSpan={1 + calYears.length} className='border border-slate-300 px-2 py-2 text-center text-slate-400 italic'>
                          Aucune phase planifiée
                        </td>
                      </tr>
                    ) : (
                      Array.from(phasesMap.entries()).map(([phaseId, items]) => (
                        <>
                          <tr key={`p-${phaseId}`} className='bg-slate-100/80 font-semibold italic'>
                            <td colSpan={1 + calYears.length} className='border border-slate-300 px-2 py-1.5'>
                              {helpers.getPhaseName(phaseId)}
                            </td>
                          </tr>
                          {items.map((sp, i) => (
                            <tr key={`sp-${phaseId}-${i}`}>
                              <td className='border border-slate-300 px-3 py-1.5'>
                                {sp.nom_sous_phase || '-'}
                              </td>
                              {calYears.map((yr) => (
                                <td key={yr} className='border border-slate-300 px-2 py-1.5 text-center font-bold'>
                                  {sp.annees?.find((a) => a.annee === yr)?.statut ? '✓' : '-'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 4 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                4. RÉSULTATS ATTENDUS ET/OU ATTEINTS (EXTRANTS)
              </h3>
              <div className='overflow-x-auto'>
                <table className='w-full border-collapse border border-slate-300 text-xs'>
                  <thead>
                    <tr className='bg-slate-100'>
                      <th rowSpan={3} className='border border-slate-300 px-2 py-1.5 text-center font-bold'>Spécification / Désignation</th>
                      <th rowSpan={3} className='border border-slate-300 px-2 py-1.5 text-center font-bold'>Unité</th>
                      <th rowSpan={3} className='border border-slate-300 px-2 py-1.5 text-center font-bold'>Niveau Cible</th>
                      <th colSpan={1 + periods.length} className='border border-slate-300 px-2 py-1 text-center font-bold uppercase'>
                        SUIVI EXÉCUTION PHYSIQUE
                      </th>
                    </tr>
                    <tr className='bg-slate-50'>
                      <th className='border border-slate-300 px-2 py-1 text-center font-semibold'>Cumulé</th>
                      <th className='border border-slate-300 px-2 py-1 text-center font-semibold'>Réalisé</th>
                      <th className='border border-slate-300 px-2 py-1 text-center font-semibold'>Estimation</th>
                      <th colSpan={fenetre.previsions.length} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Prévision</th>
                    </tr>
                    <tr className='bg-slate-50'>
                      <th className='border border-slate-300 px-2 py-1 text-center font-semibold'>{fenetre.cumule_date}</th>
                      {periods.map((p) => (
                        <th key={`${p.type_periode}-${p.annee}`} className='border border-slate-300 px-2 py-1 text-center font-semibold'>
                          {p.annee}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s4.length === 0 ? (
                      <tr>
                        <td colSpan={4 + periods.length} className='border border-slate-300 px-2 py-2 text-center text-slate-400 italic'>
                          Aucun résultat renseigné
                        </td>
                      </tr>
                    ) : (
                      s4.map((r, idx) => (
                        <tr key={idx}>
                          <td className='border border-slate-300 px-2 py-1.5'>{r.specification}</td>
                          <td className='border border-slate-300 px-2 py-1.5 text-center'>{r.unite}</td>
                          <td className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{r.niveau_cible}</td>
                          <td className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{r.cumule_precedent}</td>
                          {periods.map((p) => (
                            <td key={`${p.type_periode}-${p.annee}`} className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>
                              {r.valeurs?.find((v) => v.annee === p.annee && v.type_periode === p.type_periode)?.valeur ?? 0}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 5 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                5. ACTIVITÉS ET MOYENS / INTRANTS
              </h3>
              <table className='w-full border-collapse border border-slate-300 text-xs'>
                <tbody>
                  {(s5?.moyens_intrants ?? []).map((m) => (
                    <tr key={m.rubrique}>
                      <td className='w-36 border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-bold'>
                        {RUBRIQUES_LABELS[m.rubrique] ?? m.rubrique} :
                      </td>
                      <td className='border border-slate-300 px-2.5 py-1.5'>
                        {m.description || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table className='w-full border-collapse border border-slate-300 text-xs'>
                <thead>
                  <tr className='bg-slate-100'>
                    <th className='border border-slate-300 px-2.5 py-1.5 text-left font-bold'>
                      Description des activités
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {!s5?.activites?.length ? (
                    <tr>
                      <td className='border border-slate-300 px-2.5 py-1.5 text-slate-400 italic'>
                        Aucune activité renseignée
                      </td>
                    </tr>
                  ) : (
                    s5.activites.map((a, idx) => (
                      <tr key={idx}>
                        <td className='border border-slate-300 px-2.5 py-1.5'>
                          {idx + 1}. {a.description}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </section>

            {/* Section 6 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                6. OBJECTIFS
              </h3>
              <div className='space-y-2 rounded border border-slate-300 p-2.5 text-xs'>
                <div>
                  <div className='font-bold italic text-slate-800 uppercase mb-1'>
                    OBJECTIFS GÉNÉRAUX
                  </div>
                  {s6.filter((o) => o.categorie === 'GENERAL').map((o, i) => (
                    <p key={i}>
                      {i + 1}. {o.intitule}
                    </p>
                  ))}
                </div>
                <div>
                  <div className='font-bold italic text-slate-800 uppercase mb-1'>
                    OBJECTIFS SPÉCIFIQUES
                  </div>
                  {s6.filter((o) => o.categorie === 'SPECIFIQUE').length === 0 ? (
                    <p className='italic text-slate-400'>Aucun objectif spécifique défini</p>
                  ) : (
                    s6
                      .filter((o) => o.categorie === 'SPECIFIQUE')
                      .map((o, i) => (
                        <p key={i}>
                          {i + 1}. {o.intitule}
                        </p>
                      ))
                  )}
                </div>
              </div>
            </section>

            {/* Section 7 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                7. IDENTIFICATION ET PROJECTION DU FINANCEMENT EXTÉRIEUR
              </h3>
              <div className='overflow-x-auto'>
                <table className='w-full border-collapse border border-slate-300 text-xs'>
                  <thead>
                    <tr className='bg-slate-100'>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Bailleur</th>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Cd Accord</th>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Sign.</th>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>RNA</th>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Nature</th>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Mt Accord</th>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Décaissé {fenetre.cumule_date}</th>
                      {periods.map((p) => (
                        <th key={`${p.type_periode}-${p.annee}`} colSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>
                          {p.label}
                        </th>
                      ))}
                    </tr>
                    <tr className='bg-slate-50'>
                      {periods.flatMap((p) => [
                        <th key={`${p.type_periode}-${p.annee}-ae`} className='border border-slate-300 px-1.5 py-1 text-center font-semibold'>AE</th>,
                        <th key={`${p.type_periode}-${p.annee}-cp`} className='border border-slate-300 px-1.5 py-1 text-center font-semibold'>CP</th>,
                      ])}
                    </tr>
                  </thead>
                  <tbody>
                    {s7.map((f, idx) => (
                      <tr key={idx}>
                        <td className='border border-slate-300 px-2 py-1.5'>{helpers.getActeurName(f.bailleur)}</td>
                        <td className='border border-slate-300 px-2 py-1.5'>{f.code_accord || '-'}</td>
                        <td className='border border-slate-300 px-2 py-1.5'>{f.date_signature || '-'}</td>
                        <td className='border border-slate-300 px-2 py-1.5'>{f.rna || '-'}</td>
                        <td className='border border-slate-300 px-2 py-1.5'>{f.nature || '-'}</td>
                        <td className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(f.montant_accord)}</td>
                        <td className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(f.decaisse_cumule)}</td>
                        {periods.flatMap((p) => {
                          const l = f.lignes?.find((x) => x.annee === p.annee && x.type_periode === p.type_periode)
                          return [
                            <td key={`${p.type_periode}-${p.annee}-ae`} className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(l?.ae ?? 0)}</td>,
                            <td key={`${p.type_periode}-${p.annee}-cp`} className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(l?.cp ?? 0)}</td>,
                          ]
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 8 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                8. SITUATION ET PROJECTION DU FINANCEMENT INTÉRIEUR
              </h3>
              <div className='overflow-x-auto'>
                <table className='w-full border-collapse border border-slate-300 text-xs'>
                  <thead>
                    <tr className='bg-slate-100'>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Source de financement</th>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Décaissé {fenetre.cumule_date}</th>
                      {periods.map((p) => (
                        <th key={`${p.type_periode}-${p.annee}`} colSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>
                          {p.label}
                        </th>
                      ))}
                    </tr>
                    <tr className='bg-slate-50'>
                      {periods.flatMap((p) => [
                        <th key={`${p.type_periode}-${p.annee}-ae`} className='border border-slate-300 px-1.5 py-1 text-center font-semibold'>AE</th>,
                        <th key={`${p.type_periode}-${p.annee}-cp`} className='border border-slate-300 px-1.5 py-1 text-center font-semibold'>CP</th>,
                      ])}
                    </tr>
                  </thead>
                  <tbody>
                    {SOURCES_INTERIEURES_ORDER.map((src) => {
                      const row = s8.find((x) => x.source === src)
                      return (
                        <tr key={src}>
                          <td className='border border-slate-300 px-2 py-1.5 font-medium'>+ {src}</td>
                          <td className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(row?.decaisse_cumule ?? 0)}</td>
                          {periods.flatMap((p) => {
                            const l = row?.lignes?.find((x) => x.annee === p.annee && x.type_periode === p.type_periode)
                            return [
                              <td key={`${p.type_periode}-${p.annee}-ae`} className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(l?.ae ?? 0)}</td>,
                              <td key={`${p.type_periode}-${p.annee}-cp`} className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(l?.cp ?? 0)}</td>,
                            ]
                          })}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Section 9 */}
            <section className='space-y-2'>
              <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
                9. SUIVI ET PRÉVISION DES DÉPENSES TOTALES
              </h3>
              <div className='overflow-x-auto'>
                <table className='w-full border-collapse border border-slate-300 text-xs'>
                  <thead>
                    <tr className='bg-slate-100'>
                      <th rowSpan={2} className='border border-slate-300 px-2 py-1 text-center font-semibold'>Nature des dépenses</th>
                      {depPeriods.map((p) => (
                        <th key={`${p.type_periode}-${p.annee}`} colSpan={3} className='border border-slate-300 px-2 py-1 text-center font-semibold'>
                          {p.label}
                        </th>
                      ))}
                    </tr>
                    <tr className='bg-slate-50'>
                      {depPeriods.flatMap((p) => [
                        <th key={`${p.type_periode}-${p.annee}-tot`} className='border border-slate-300 px-1 py-1 text-center font-semibold'>TOT</th>,
                        <th key={`${p.type_periode}-${p.annee}-int`} className='border border-slate-300 px-1 py-1 text-center font-semibold'>INT</th>,
                        <th key={`${p.type_periode}-${p.annee}-ext`} className='border border-slate-300 px-1 py-1 text-center font-semibold'>EXT</th>,
                      ])}
                    </tr>
                  </thead>
                  <tbody>
                    {s9.map((d, idx) => (
                      <tr key={idx}>
                        <td className='border border-slate-300 px-2 py-1.5 font-medium'>+ {d.nature_depense}</td>
                        {depPeriods.flatMap((p) => {
                          const l = d.lignes?.find((x) => x.annee === p.annee && x.type_periode === p.type_periode)
                          const vInt = Number(l?.valeur_int ?? 0)
                          const vExt = Number(l?.valeur_ext ?? 0)
                          const vTot = l?.valeur_totale != null ? Number(l.valeur_totale) : vInt + vExt
                          return [
                            <td key={`${p.type_periode}-${p.annee}-tot`} className='border border-slate-300 px-2 py-1.5 text-right font-semibold tabular-nums'>{formatMoney(vTot)}</td>,
                            <td key={`${p.type_periode}-${p.annee}-int`} className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(vInt)}</td>,
                            <td key={`${p.type_periode}-${p.annee}-ext`} className='border border-slate-300 px-2 py-1.5 text-right tabular-nums'>{formatMoney(vExt)}</td>,
                          ]
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>

        {/* Pied de modale */}
        <div className='flex items-center justify-end border-t bg-slate-50 px-5 py-3'>
          <Button
            type='button'
            onClick={() => onOpenChange(false)}
            className='bg-red-500 hover:bg-red-600 text-white'
          >
            Fermer
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
