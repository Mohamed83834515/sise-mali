import { useEffect, useMemo, useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheCalendrier } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  fenetre: FicheFenetreAnnees
  phases: PhaseProjet[]
  isReadOnly: boolean
}

type PhaseGroup = {
  phaseId: number
  sousPhases: FicheSousPhaseItem[]
}

export function Section3Calendrier({
  projetId,
  fiche,
  fenetre,
  phases,
  isReadOnly,
}: Props) {
  const saveMutation = useSaveFicheCalendrier(projetId, fiche.id)

  const years = useMemo(
    () => [fenetre.realise, fenetre.estimation, ...fenetre.previsions],
    [fenetre]
  )

  const [groups, setGroups] = useState<PhaseGroup[]>([])

  useEffect(() => {
    const raw = fiche.section_3_calendrier?.sous_phases ?? []
    const byPhase = new Map<number, FicheSousPhaseItem[]>()
    for (const sp of raw) {
      const list = byPhase.get(sp.phase) ?? []
      list.push({
        ...sp,
        annees: years.map((yr) => ({
          annee: yr,
          statut: Boolean(sp.annees?.find((a) => a.annee === yr)?.statut),
        })),
      })
      byPhase.set(sp.phase, list)
    }

    const nextGroups: PhaseGroup[] = []
    byPhase.forEach((sousPhases, phaseId) => {
      nextGroups.push({
        phaseId,
        sousPhases: sousPhases.sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0)),
      })
    })
    setGroups(nextGroups)
  }, [fiche.id, fiche.section_3_calendrier, years])

  const makeEmptySousPhase = (phaseId: number, ordre: number): FicheSousPhaseItem => ({
    phase: phaseId,
    nom_sous_phase: '',
    ordre,
    annees: years.map((yr) => ({ annee: yr, statut: false })),
  })

  const handleAddPhaseGroup = () => {
    const usedIds = new Set(groups.map((g) => g.phaseId))
    const nextPhase = phases.find((p) => !usedIds.has(p.id)) ?? phases[0]
    if (!nextPhase) {
      toast.error(
        "Aucune phase définie pour ce projet. Ajoutez d'abord des phases dans l'onglet Phase du projet."
      )
      return
    }
    setGroups((prev) => [
      ...prev,
      {
        phaseId: nextPhase.id,
        sousPhases: [makeEmptySousPhase(nextPhase.id, 0)],
      },
    ])
  }

  const handleSave = () => {
    const payload: FicheSousPhaseItem[] = []
    for (const g of groups) {
      if (!g.phaseId) {
        toast.error('Veuillez sélectionner une phase valide pour chaque groupe.')
        return
      }
      g.sousPhases.forEach((sp, idx) => {
        if (sp.nom_sous_phase.trim()) {
          payload.push({
            phase: g.phaseId,
            nom_sous_phase: sp.nom_sous_phase.trim(),
            ordre: idx,
            annees: years.map((yr) => ({
              annee: yr,
              statut: Boolean(sp.annees.find((a) => a.annee === yr)?.statut),
            })),
          })
        }
      })
    }

    saveMutation.mutate({ sous_phases: payload })
  }

  return (
    <section className='space-y-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
          3. CALENDRIER D&apos;AVANCEMENT
        </h3>
        {!isReadOnly && (
          <Button
            type='button'
            size='sm'
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className='h-8 bg-emerald-600 hover:bg-emerald-700 text-white'
          >
            <Check className='mr-1.5 h-3.5 w-3.5' />
            {saveMutation.isPending ? 'Validation...' : 'Valider'}
          </Button>
        )}
      </div>

      <div className='overflow-x-auto'>
        <table className='w-full border-collapse border border-slate-300 text-xs'>
          <thead>
            <tr className='bg-slate-100'>
              <th
                rowSpan={2}
                className='min-w-[280px] border border-slate-300 px-3 py-2 text-center font-bold text-slate-800 uppercase'
              >
                PHASES / ÉTAPES
              </th>
              <th className='border border-slate-300 px-2 py-1 text-center font-bold text-slate-800 uppercase'>
                OBSERVÉS
              </th>
              <th className='border border-slate-300 px-2 py-1 text-center font-bold text-slate-800 uppercase'>
                PROBABLES
              </th>
              <th
                colSpan={fenetre.previsions.length}
                className='border border-slate-300 px-2 py-1 text-center font-bold text-slate-800 uppercase'
              >
                PRÉVISIBLES
              </th>
            </tr>
            <tr className='bg-slate-50'>
              {years.map((yr) => (
                <th
                  key={yr}
                  className='w-20 border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700'
                >
                  {yr}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groups.length === 0 ? (
              <tr>
                <td
                  colSpan={1 + years.length}
                  className='border border-slate-300 px-3 py-4 text-center text-slate-400 italic'
                >
                  Aucune phase planifiée dans le calendrier
                </td>
              </tr>
            ) : (
              groups.map((group, gIdx) => (
                <PhaseGroupRows
                  key={`${group.phaseId}-${gIdx}`}
                  group={group}
                  gIdx={gIdx}
                  years={years}
                  phases={phases}
                  isReadOnly={isReadOnly}
                  onChangePhase={(newPhaseId) =>
                    setGroups((prev) =>
                      prev.map((g, idx) =>
                        idx === gIdx
                          ? {
                              phaseId: newPhaseId,
                              sousPhases: g.sousPhases.map((sp) => ({
                                ...sp,
                                phase: newPhaseId,
                              })),
                            }
                          : g
                      )
                    )
                  }
                  onAddSousPhase={() =>
                    setGroups((prev) =>
                      prev.map((g, idx) =>
                        idx === gIdx
                          ? {
                              ...g,
                              sousPhases: [
                                ...g.sousPhases,
                                makeEmptySousPhase(g.phaseId, g.sousPhases.length),
                              ],
                            }
                          : g
                      )
                    )
                  }
                  onRemoveGroup={() =>
                    setGroups((prev) => prev.filter((_, idx) => idx !== gIdx))
                  }
                  onUpdateSousPhase={(spIdx, updater) =>
                    setGroups((prev) =>
                      prev.map((g, idx) =>
                        idx === gIdx
                          ? {
                              ...g,
                              sousPhases: g.sousPhases.map((sp, j) =>
                                j === spIdx ? updater(sp) : sp
                              ),
                            }
                          : g
                      )
                    )
                  }
                  onRemoveSousPhase={(spIdx) =>
                    setGroups((prev) =>
                      prev.map((g, idx) =>
                        idx === gIdx
                          ? {
                              ...g,
                              sousPhases: g.sousPhases.filter((_, j) => j !== spIdx),
                            }
                          : g
                      )
                    )
                  }
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isReadOnly && (
        <div>
          <Button
            type='button'
            size='sm'
            onClick={handleAddPhaseGroup}
            className='h-8 bg-sky-500 hover:bg-sky-600 text-white text-xs'
          >
            <Plus className='mr-1 h-3.5 w-3.5' />
            Ajouter une nouvelle phase
          </Button>
        </div>
      )}
    </section>
  )
}

function PhaseGroupRows({
  group,
  years,
  phases,
  isReadOnly,
  onChangePhase,
  onAddSousPhase,
  onRemoveGroup,
  onUpdateSousPhase,
  onRemoveSousPhase,
}: {
  group: PhaseGroup
  gIdx: number
  years: number[]
  phases: PhaseProjet[]
  isReadOnly: boolean
  onChangePhase: (phaseId: number) => void
  onAddSousPhase: () => void
  onRemoveGroup: () => void
  onUpdateSousPhase: (
    spIdx: number,
    updater: (sp: FicheSousPhaseItem) => FicheSousPhaseItem
  ) => void
  onRemoveSousPhase: (spIdx: number) => void
}) {
  return (
    <>
      <tr className='bg-slate-100/80'>
        <td colSpan={1 + years.length} className='border border-slate-300 px-2 py-1.5'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <select
              disabled={isReadOnly}
              value={group.phaseId}
              onChange={(e) => onChangePhase(Number(e.target.value))}
              className='h-7 min-w-[220px] rounded border border-slate-300 bg-white px-2 text-xs font-semibold italic text-slate-800'
            >
              {phases.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nom_phase}
                </option>
              ))}
            </select>

            {!isReadOnly && (
              <div className='flex items-center gap-1.5'>
                <Button
                  type='button'
                  size='sm'
                  onClick={onAddSousPhase}
                  className='h-7 bg-sky-500 hover:bg-sky-600 text-white text-xs'
                >
                  <Plus className='mr-1 h-3 w-3' />
                  Sous-phase
                </Button>
                <Button
                  type='button'
                  size='icon'
                  onClick={onRemoveGroup}
                  className='h-7 w-7 bg-red-500 hover:bg-red-600 text-white'
                  title='Supprimer cette phase'
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </Button>
              </div>
            )}
          </div>
        </td>
      </tr>

      {group.sousPhases.map((sp, spIdx) => (
        <tr key={spIdx} className='hover:bg-slate-50/70'>
          <td className='border border-slate-300 p-1.5'>
            <div className='flex items-center gap-1.5'>
              <Input
                disabled={isReadOnly}
                value={sp.nom_sous_phase}
                onChange={(e) => {
                  const val = e.target.value
                  onUpdateSousPhase(spIdx, (curr) => ({
                    ...curr,
                    nom_sous_phase: val,
                  }))
                }}
                placeholder='Nom de la sous-phase...'
                className='h-7 flex-1 text-xs'
              />
              {!isReadOnly && (
                <Button
                  type='button'
                  size='icon'
                  variant='ghost'
                  onClick={() => onRemoveSousPhase(spIdx)}
                  className='h-7 w-7 shrink-0 text-red-500 hover:bg-red-50 hover:text-red-600'
                >
                  <Trash2 className='h-3.5 w-3.5' />
                </Button>
              )}
            </div>
          </td>
          {years.map((yr) => {
            const checked = Boolean(
              sp.annees.find((a) => a.annee === yr)?.statut
            )
            return (
              <td key={yr} className='border border-slate-300 p-1 text-center'>
                <input
                  type='checkbox'
                  disabled={isReadOnly}
                  checked={checked}
                  onChange={(e) => {
                    const isChecked = e.target.checked
                    onUpdateSousPhase(spIdx, (curr) => ({
                      ...curr,
                      annees: years.map((y) =>
                        y === yr
                          ? { annee: y, statut: isChecked }
                          : {
                              annee: y,
                              statut: Boolean(
                                curr.annees.find((a) => a.annee === y)?.statut
                              ),
                            }
                      ),
                    }))
                  }}
                  className='h-4 w-4 cursor-pointer rounded border-slate-300 accent-sky-600'
                />
              </td>
            )
          })}
        </tr>
      ))}
    </>
  )
}
