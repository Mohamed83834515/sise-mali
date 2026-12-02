import { useEffect, useMemo, useState } from 'react'
import {
  Archive,
  CheckCircle2,
  CopyPlus,
  FileDown,
  FilePlus2,
  Loader2,
  Lock,
  RotateCcw,
  X,
} from 'lucide-react'
import logoMali from '@/assets/images/logo-mali.png'
import { MaliFlag } from '@/components/others/mali-flag'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useGetActeurs } from '@/shared/api/hooks/admin/acteurHooks'
import { useGetAllLocalites } from '@/shared/api/hooks/admin/localiteHooks'
import { useGetPhasesProjet } from '@/shared/api/hooks/admin/phaseProjetHooks'
import {
  useCreateFicheDescriptive,
  useGetFicheDescriptive,
  useGetFichesDescriptives,
  usePatchFicheDescriptive,
  useReconduireFicheDescriptive,
} from '@/shared/api/hooks/admin/ficheDescriptiveHooks'
import { getProjetYearRange } from '@/shared/utils/cibleCmrProjetGridUtils'
import { computeFenetreAnnees } from './ficheDescriptiveUtils'
import { FicheDescriptiveExportPreviewDialog } from './FicheDescriptiveExportPreviewDialog'
import { Section1Renseignements } from './sections/Section1Renseignements'
import { Section2Zones } from './sections/Section2Zones'
import { Section3Calendrier } from './sections/Section3Calendrier'
import { Section4Resultats } from './sections/Section4Resultats'
import { Section5ActivitesMoyens } from './sections/Section5ActivitesMoyens'
import { Section6Objectifs } from './sections/Section6Objectifs'
import { Section7FinancementExterieur } from './sections/Section7FinancementExterieur'
import { Section8FinancementInterieur } from './sections/Section8FinancementInterieur'
import { Section9Depenses } from './sections/Section9Depenses'

type Props = {
  projet: Projet
  open: boolean
  onOpenChange: (open: boolean) => void
}

const STATUT_BADGE: Record<
  FicheDescriptiveStatut,
  { label: string; className: string }
> = {
  BROUILLON: {
    label: 'Brouillon',
    className: 'bg-amber-100 text-amber-800 border-amber-300',
  },
  VALIDEE: {
    label: 'Validée',
    className: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  ARCHIVEE: {
    label: 'Archivée',
    className: 'bg-slate-200 text-slate-700 border-slate-300',
  },
}

export default function FicheDescriptiveDialog({
  projet,
  open,
  onOpenChange,
}: Props) {
  const idProjet = projet.id_projet
  const currentYear = new Date().getFullYear()

  const { data: fichesList = [], isLoading: isLoadingList } =
    useGetFichesDescriptives(idProjet, { enabled: open })
  const { data: localites = [] } = useGetAllLocalites()
  const { data: phases = [] } = useGetPhasesProjet(idProjet)
  const { data: acteurs = [] } = useGetActeurs()

  const availableYears = useMemo(() => {
    const projectYears = getProjetYearRange(projet)
    const set = new Set<number>(projectYears)
    for (const f of fichesList) {
      if (f.annee) set.add(Number(f.annee))
    }
    if (set.size === 0) set.add(currentYear)
    return Array.from(set).sort((a, b) => a - b)
  }, [projet, fichesList, currentYear])

  const [selectedYear, setSelectedYear] = useState<number>(currentYear)
  const [exportPreviewOpen, setExportPreviewOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    if (availableYears.includes(currentYear)) {
      setSelectedYear(currentYear)
    } else if (fichesList.length > 0) {
      const latest = Math.max(...fichesList.map((f) => Number(f.annee)))
      setSelectedYear(latest)
    } else if (availableYears.length > 0) {
      setSelectedYear(availableYears[0])
    }
  }, [open, availableYears, currentYear, fichesList])

  const matchingSummary = useMemo(
    () => fichesList.find((f) => Number(f.annee) === Number(selectedYear)),
    [fichesList, selectedYear]
  )

  const prevYearFiche = useMemo(
    () => fichesList.find((f) => Number(f.annee) === Number(selectedYear) - 1),
    [fichesList, selectedYear]
  )

  const { data: ficheDetail, isLoading: isLoadingDetail } =
    useGetFicheDescriptive(matchingSummary?.id ?? null)

  const createMutation = useCreateFicheDescriptive(idProjet)
  const patchMutation = usePatchFicheDescriptive(idProjet)
  const reconduireMutation = useReconduireFicheDescriptive(idProjet)

  const fenetre = useMemo(
    () =>
      ficheDetail?.fenetre_annees ?? computeFenetreAnnees(selectedYear),
    [ficheDetail?.fenetre_annees, selectedYear]
  )

  const isReadOnly = ficheDetail ? ficheDetail.statut !== 'BROUILLON' : true

  const getLocaliteName = (id: number | null | undefined) => {
    if (!id) return '-'
    return localites.find((l) => l.id_loca === id)?.intitule_loca ?? '-'
  }
  const getPhaseName = (id: number) => {
    return phases.find((p) => p.id === id)?.nom_phase ?? `Phase #${id}`
  }
  const getActeurName = (id: number | null | undefined) => {
    if (!id) return '-'
    const found = acteurs.find((a) => a.id_acteur === id)
    return found ? `${found.code_acteur ? `${found.code_acteur} - ` : ''}${found.nom_acteur}` : '-'
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className='flex h-[94vh] w-[96vw] max-w-[1440px] flex-col gap-0 overflow-hidden p-0 sm:max-w-[1440px]'
      >
        {/* Bandeau titre */}
        <DialogHeader className='flex flex-row items-center justify-between border-b bg-sky-500 px-5 py-3 text-white'>
          <DialogTitle className='text-base font-bold tracking-tight text-white'>
            Fiche descriptive ({projet.intitule_projet ?? projet.sigle_projet})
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

        {/* Corps défilant */}
        <div className='flex-1 overflow-y-auto bg-white p-5 sm:p-6 space-y-6'>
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

          {/* Sélecteur d'année + Statut & Actions de cycle de vie */}
          <div className='flex flex-wrap items-end justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-3'>
            <div className='flex flex-wrap items-center gap-3'>
              <div className='space-y-1'>
                <label className='block text-xs font-semibold text-slate-700'>
                  Année
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(Number(e.target.value))}
                  className='h-9 min-w-[160px] rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-900 shadow-xs focus:border-sky-500 focus:outline-none'
                >
                  {availableYears.map((yr) => {
                    const hasFiche = fichesList.some(
                      (f) => Number(f.annee) === yr
                    )
                    return (
                      <option key={yr} value={yr}>
                        {yr} {hasFiche ? '✓' : ''}
                      </option>
                    )
                  })}
                </select>
              </div>

              {ficheDetail && (
                <div className='flex flex-col gap-1'>
                  <span className='text-[11px] font-medium text-slate-500'>
                    Statut de la fiche
                  </span>
                  <div className='flex items-center gap-2'>
                    <Badge
                      variant='outline'
                      className={STATUT_BADGE[ficheDetail.statut]?.className}
                    >
                      {STATUT_BADGE[ficheDetail.statut]?.label ?? ficheDetail.statut}
                    </Badge>
                    {isReadOnly && (
                      <span className='inline-flex items-center gap-1 text-xs text-slate-500'>
                        <Lock className='h-3 w-3' />
                        Lecture seule
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {ficheDetail && (
              <div className='flex flex-wrap items-center gap-2'>
                {ficheDetail.statut === 'BROUILLON' ? (
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={patchMutation.isPending}
                    onClick={() =>
                      patchMutation.mutate({
                        id: ficheDetail.id,
                        data: { statut: 'VALIDEE' },
                      })
                    }
                    className='h-8 border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  >
                    <CheckCircle2 className='mr-1.5 h-3.5 w-3.5' />
                    Valider la fiche
                  </Button>
                ) : (
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={patchMutation.isPending}
                    onClick={() =>
                      patchMutation.mutate({
                        id: ficheDetail.id,
                        data: { statut: 'BROUILLON' },
                      })
                    }
                    className='h-8'
                  >
                    <RotateCcw className='mr-1.5 h-3.5 w-3.5' />
                    Repasser en brouillon
                  </Button>
                )}

                {ficheDetail.statut === 'VALIDEE' && (
                  <Button
                    type='button'
                    size='sm'
                    variant='outline'
                    disabled={patchMutation.isPending}
                    onClick={() =>
                      patchMutation.mutate({
                        id: ficheDetail.id,
                        data: { statut: 'ARCHIVEE' },
                      })
                    }
                    className='h-8'
                  >
                    <Archive className='mr-1.5 h-3.5 w-3.5' />
                    Archiver
                  </Button>
                )}

                <Button
                  type='button'
                  size='sm'
                  variant='outline'
                  disabled={reconduireMutation.isPending}
                  onClick={() =>
                    reconduireMutation.mutate(
                      {
                        id: ficheDetail.id,
                        annee_cible: ficheDetail.annee + 1,
                      },
                      {
                        onSuccess: (created) => {
                          setSelectedYear(created.annee)
                        },
                      }
                    )
                  }
                  className='h-8 border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100'
                >
                  <CopyPlus className='mr-1.5 h-3.5 w-3.5' />
                  Reconduire vers {ficheDetail.annee + 1}
                </Button>
              </div>
            )}
          </div>

          {/* Contenu principal */}
          {isLoadingList || (matchingSummary && isLoadingDetail) ? (
            <div className='flex flex-col items-center justify-center py-20 text-slate-500'>
              <Loader2 className='h-8 w-8 animate-spin text-sky-500' />
              <p className='mt-2 text-sm'>Chargement de la fiche descriptive...</p>
            </div>
          ) : !ficheDetail ? (
            <div className='flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50/50 py-14 text-center'>
              <div className='space-y-1'>
                <h4 className='text-base font-semibold text-slate-900'>
                  Aucune fiche descriptive pour l&apos;année {selectedYear}
                </h4>
                <p className='text-sm text-slate-500'>
                  Créez une fiche vierge pour {selectedYear}
                  {prevYearFiche
                    ? ` ou reconduisez les données de ${prevYearFiche.annee}`
                    : ''}
                  .
                </p>
              </div>
              <div className='flex flex-wrap items-center justify-center gap-3'>
                <Button
                  type='button'
                  disabled={createMutation.isPending}
                  onClick={() =>
                    createMutation.mutate({
                      projet: idProjet,
                      annee: selectedYear,
                    })
                  }
                  className='bg-emerald-600 hover:bg-emerald-700 text-white'
                >
                  <FilePlus2 className='mr-2 h-4 w-4' />
                  {createMutation.isPending
                    ? 'Création...'
                    : `Créer la fiche ${selectedYear}`}
                </Button>

                {prevYearFiche && (
                  <Button
                    type='button'
                    variant='outline'
                    disabled={reconduireMutation.isPending}
                    onClick={() =>
                      reconduireMutation.mutate({
                        id: prevYearFiche.id,
                        annee_cible: selectedYear,
                      })
                    }
                    className='border-sky-300 bg-sky-50 text-sky-700 hover:bg-sky-100'
                  >
                    <CopyPlus className='mr-2 h-4 w-4' />
                    Reconduire depuis {prevYearFiche.annee}
                  </Button>
                )}
              </div>
            </div>
          ) : (
            <div className='space-y-8 rounded-lg border border-sky-200 p-4 sm:p-5'>
              <Section1Renseignements fiche={ficheDetail} projet={projet} />

              <Section2Zones
                projetId={idProjet}
                fiche={ficheDetail}
                localites={localites}
                isReadOnly={isReadOnly}
              />

              <Section3Calendrier
                projetId={idProjet}
                fiche={ficheDetail}
                fenetre={fenetre}
                phases={phases}
                isReadOnly={isReadOnly}
              />

              <Section4Resultats
                projetId={idProjet}
                fiche={ficheDetail}
                fenetre={fenetre}
                isReadOnly={isReadOnly}
              />

              <Section5ActivitesMoyens
                projetId={idProjet}
                fiche={ficheDetail}
                isReadOnly={isReadOnly}
              />

              <Section6Objectifs
                projetId={idProjet}
                fiche={ficheDetail}
                isReadOnly={isReadOnly}
              />

              <Section7FinancementExterieur
                projetId={idProjet}
                fiche={ficheDetail}
                fenetre={fenetre}
                acteurs={acteurs}
                isReadOnly={isReadOnly}
              />

              <Section8FinancementInterieur
                projetId={idProjet}
                fiche={ficheDetail}
                fenetre={fenetre}
                isReadOnly={isReadOnly}
              />

              <Section9Depenses
                projetId={idProjet}
                fiche={ficheDetail}
                fenetre={fenetre}
                isReadOnly={isReadOnly}
              />
            </div>
          )}
        </div>

        {/* Pied de modale */}
        <div className='flex items-center justify-end gap-2 border-t bg-slate-50 px-5 py-3'>
          {ficheDetail && (
            <Button
              type='button'
              onClick={() => setExportPreviewOpen(true)}
              className='bg-sky-500 hover:bg-sky-600 text-white'
            >
              <FileDown className='mr-2 h-4 w-4' />
              Exporter (PDF/Word)
            </Button>
          )}
          <Button
            type='button'
            onClick={() => onOpenChange(false)}
            className='bg-red-500 hover:bg-red-600 text-white'
          >
            Fermer
          </Button>
        </div>
      </DialogContent>

      {ficheDetail && (
        <FicheDescriptiveExportPreviewDialog
          open={exportPreviewOpen}
          onOpenChange={setExportPreviewOpen}
          fiche={ficheDetail}
          projet={projet}
          helpers={{
            getLocaliteName,
            getPhaseName,
            getActeurName,
          }}
        />
      )}
    </Dialog>
  )
}
