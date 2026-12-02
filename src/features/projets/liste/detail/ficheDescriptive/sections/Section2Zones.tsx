import { useEffect, useMemo, useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheZones } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  localites: Localite[]
  isReadOnly: boolean
}

function getNiveauNumber(loc: Localite): number {
  if (typeof loc.niveau_loca === 'object' && loc.niveau_loca) {
    return Number(loc.niveau_loca.nombre_nlc ?? 0)
  }
  return Number(loc.niveau_loca ?? 0)
}

export function Section2Zones({
  projetId,
  fiche,
  localites,
  isReadOnly,
}: Props) {
  const saveMutation = useSaveFicheZones(projetId, fiche.id)

  const [zones, setZones] = useState<FicheZoneInterventionItem[]>([])
  const [financementsRegions, setFinancementsRegions] = useState<
    FicheFinancementRegionItem[]
  >([])

  useEffect(() => {
    const s2 = fiche.section_2_zones
    setZones(
      s2?.zones_intervention?.length
        ? s2.zones_intervention.map((z) => ({ ...z }))
        : []
    )

    const existing = s2?.financements_regions ?? []
    const hasEnsemble = existing.some((f) => f.est_ensemble_pays)
    const normalized = existing.map((f) => ({ ...f }))
    if (!hasEnsemble) {
      normalized.push({
        region: null,
        est_ensemble_pays: true,
        pourcentage_financement: 0,
      })
    }
    setFinancementsRegions(normalized)
  }, [fiche.id, fiche.section_2_zones])

  const regions = useMemo(
    () => localites.filter((l) => getNiveauNumber(l) === 1 || l.parent_loca == null),
    [localites]
  )

  const getChildren = (parentId: number | null) => {
    if (!parentId) return []
    return localites.filter((l) => Number(l.parent_loca) === Number(parentId))
  }

  const totalPourcentage = useMemo(
    () =>
      financementsRegions.reduce(
        (sum, item) => sum + Number(item.pourcentage_financement || 0),
        0
      ),
    [financementsRegions]
  )

  const handleSave = () => {
    if (totalPourcentage > 100) {
      toast.error(
        `La somme des pourcentages de financement (${totalPourcentage}%) ne doit pas dépasser 100%.`
      )
      return
    }
    saveMutation.mutate({
      zones_intervention: zones.map((z) => ({
        region: z.region || null,
        cercle: z.cercle || null,
        commune: z.commune || null,
        village: z.village || null,
        precision: z.precision || '',
      })),
      financements_regions: financementsRegions
        .filter((f) => f.est_ensemble_pays || f.region != null)
        .map((f) => ({
          region: f.est_ensemble_pays ? null : f.region,
          est_ensemble_pays: Boolean(f.est_ensemble_pays),
          pourcentage_financement: Number(f.pourcentage_financement || 0),
        })),
    })
  }

  const regionalRows = financementsRegions.filter((f) => !f.est_ensemble_pays)
  const ensembleRow = financementsRegions.find((f) => f.est_ensemble_pays)

  return (
    <section className='space-y-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
          2. LOCALISATION ADMINISTRATIVE DES ACTIVITÉS ET DU FINANCEMENT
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

      <div className='grid grid-cols-1 gap-3 lg:grid-cols-12'>
        {/* Zones d'intervention */}
        <div className='lg:col-span-8 overflow-x-auto'>
          <table className='w-full border-collapse border border-slate-300 text-xs'>
            <thead>
              <tr className='bg-slate-100'>
                <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>
                  Régions
                </th>
                <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>
                  Cercles
                </th>
                <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>
                  Communes
                </th>
                <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>
                  Villages
                </th>
                <th className='border border-slate-300 px-2 py-1.5 text-left font-semibold'>
                  Précision
                </th>
                {!isReadOnly && (
                  <th className='w-10 border border-slate-300 px-1 py-1.5 text-center font-semibold'>
                    Act.
                  </th>
                )}
              </tr>
              <tr className='h-3 bg-sky-500'>
                <th colSpan={isReadOnly ? 5 : 6} className='border border-slate-300 p-0' />
              </tr>
            </thead>
            <tbody>
              {zones.length === 0 ? (
                <tr>
                  <td
                    colSpan={isReadOnly ? 5 : 6}
                    className='border border-slate-300 px-3 py-3 text-center text-slate-400 italic'
                  >
                    Aucune zone d&apos;intervention ajoutée
                  </td>
                </tr>
              ) : (
                zones.map((zone, idx) => {
                  const cercles = getChildren(zone.region)
                  const communes = getChildren(zone.cercle)
                  const villages = getChildren(zone.commune)

                  return (
                    <tr key={idx} className='hover:bg-slate-50/70'>
                      <td className='border border-slate-300 p-1'>
                        <select
                          disabled={isReadOnly}
                          value={zone.region ?? ''}
                          onChange={(e) => {
                            const val = e.target.value ? Number(e.target.value) : null
                            setZones((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? {
                                      ...item,
                                      region: val,
                                      cercle: null,
                                      commune: null,
                                      village: null,
                                    }
                                  : item
                              )
                            )
                          }}
                          className='h-7 w-full rounded border border-slate-200 bg-white px-1.5 text-xs'
                        >
                          <option value=''>-- Région --</option>
                          {regions.map((r) => (
                            <option key={r.id_loca} value={r.id_loca}>
                              {r.intitule_loca}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className='border border-slate-300 p-1'>
                        <select
                          disabled={isReadOnly || !zone.region}
                          value={zone.cercle ?? ''}
                          onChange={(e) => {
                            const val = e.target.value ? Number(e.target.value) : null
                            setZones((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, cercle: val, commune: null, village: null }
                                  : item
                              )
                            )
                          }}
                          className='h-7 w-full rounded border border-slate-200 bg-white px-1.5 text-xs disabled:bg-slate-50'
                        >
                          <option value=''>-</option>
                          {cercles.map((c) => (
                            <option key={c.id_loca} value={c.id_loca}>
                              {c.intitule_loca}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className='border border-slate-300 p-1'>
                        <select
                          disabled={isReadOnly || !zone.cercle}
                          value={zone.commune ?? ''}
                          onChange={(e) => {
                            const val = e.target.value ? Number(e.target.value) : null
                            setZones((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, commune: val, village: null } : item
                              )
                            )
                          }}
                          className='h-7 w-full rounded border border-slate-200 bg-white px-1.5 text-xs disabled:bg-slate-50'
                        >
                          <option value=''>-</option>
                          {communes.map((cm) => (
                            <option key={cm.id_loca} value={cm.id_loca}>
                              {cm.intitule_loca}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className='border border-slate-300 p-1'>
                        <select
                          disabled={isReadOnly || !zone.commune}
                          value={zone.village ?? ''}
                          onChange={(e) => {
                            const val = e.target.value ? Number(e.target.value) : null
                            setZones((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, village: val } : item
                              )
                            )
                          }}
                          className='h-7 w-full rounded border border-slate-200 bg-white px-1.5 text-xs disabled:bg-slate-50'
                        >
                          <option value=''>-</option>
                          {villages.map((v) => (
                            <option key={v.id_loca} value={v.id_loca}>
                              {v.intitule_loca}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className='border border-slate-300 p-1'>
                        <Input
                          disabled={isReadOnly}
                          value={zone.precision}
                          onChange={(e) => {
                            const val = e.target.value
                            setZones((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, precision: val } : item
                              )
                            )
                          }}
                          placeholder='Précision...'
                          className='h-7 text-xs'
                        />
                      </td>
                      {!isReadOnly && (
                        <td className='border border-slate-300 p-1 text-center'>
                          <Button
                            type='button'
                            size='icon'
                            variant='ghost'
                            onClick={() =>
                              setZones((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className='h-7 w-7 text-red-500 hover:bg-red-50 hover:text-red-600'
                          >
                            <Trash2 className='h-3.5 w-3.5' />
                          </Button>
                        </td>
                      )}
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>

          {!isReadOnly && (
            <div className='mt-2'>
              <Button
                type='button'
                size='sm'
                onClick={() =>
                  setZones((prev) => [
                    ...prev,
                    {
                      region: null,
                      cercle: null,
                      commune: null,
                      village: null,
                      precision: '',
                    },
                  ])
                }
                className='h-7 bg-sky-500 hover:bg-sky-600 text-white text-xs'
              >
                <Plus className='mr-1 h-3.5 w-3.5' />
                Ajouter une zone
              </Button>
            </div>
          )}
        </div>

        {/* Répartition financement */}
        <div className='lg:col-span-4 overflow-x-auto'>
          <table className='w-full border-collapse border border-slate-300 text-xs'>
            <thead>
              <tr className='bg-slate-100'>
                <th
                  colSpan={isReadOnly ? 2 : 3}
                  className='border border-slate-300 px-2.5 py-1.5 text-center font-bold uppercase'
                >
                  RÉPARTITION FINANCEMENT
                </th>
              </tr>
              <tr className='bg-slate-50'>
                <th className='border border-slate-300 px-2 py-1 text-left font-semibold'>
                  Région
                </th>
                <th className='w-24 border border-slate-300 px-2 py-1 text-right font-semibold'>
                  (%)
                </th>
                {!isReadOnly && (
                  <th className='w-9 border border-slate-300 px-1 py-1 text-center font-semibold'>
                    Act.
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {regionalRows.map((row) => {
                const realIdx = financementsRegions.indexOf(row)
                return (
                  <tr key={realIdx}>
                    <td className='border border-slate-300 p-1'>
                      <select
                        disabled={isReadOnly}
                        value={row.region ?? ''}
                        onChange={(e) => {
                          const val = e.target.value ? Number(e.target.value) : null
                          setFinancementsRegions((prev) =>
                            prev.map((item, i) =>
                              i === realIdx ? { ...item, region: val } : item
                            )
                          )
                        }}
                        className='h-7 w-full rounded border border-slate-200 bg-white px-1.5 text-xs'
                      >
                        <option value=''>-- Région --</option>
                        {regions.map((r) => (
                          <option key={r.id_loca} value={r.id_loca}>
                            {r.intitule_loca}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className='border border-slate-300 p-1'>
                      <Input
                        type='number'
                        min={0}
                        max={100}
                        step='0.01'
                        disabled={isReadOnly}
                        value={row.pourcentage_financement}
                        onChange={(e) => {
                          const val = Number(e.target.value || 0)
                          setFinancementsRegions((prev) =>
                            prev.map((item, i) =>
                              i === realIdx
                                ? { ...item, pourcentage_financement: val }
                                : item
                            )
                          )
                        }}
                        className='h-7 text-right text-xs'
                      />
                    </td>
                    {!isReadOnly && (
                      <td className='border border-slate-300 p-1 text-center'>
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          onClick={() =>
                            setFinancementsRegions((prev) =>
                              prev.filter((_, i) => i !== realIdx)
                            )
                          }
                          className='h-7 w-7 text-red-500 hover:bg-red-50 hover:text-red-600'
                        >
                          <Trash2 className='h-3.5 w-3.5' />
                        </Button>
                      </td>
                    )}
                  </tr>
                )
              })}

              {/* Ligne Ensemble du pays */}
              {ensembleRow && (
                <tr className='bg-slate-50/80 font-medium'>
                  <td className='border border-slate-300 px-2 py-1.5 text-slate-700'>
                    Ensemble du pays
                  </td>
                  <td className='border border-slate-300 p-1'>
                    <Input
                      type='number'
                      min={0}
                      max={100}
                      step='0.01'
                      disabled={isReadOnly}
                      value={ensembleRow.pourcentage_financement}
                      onChange={(e) => {
                        const val = Number(e.target.value || 0)
                        setFinancementsRegions((prev) =>
                          prev.map((item) =>
                            item.est_ensemble_pays
                              ? { ...item, pourcentage_financement: val }
                              : item
                          )
                        )
                      }}
                      className='h-7 text-right text-xs font-semibold'
                    />
                  </td>
                  {!isReadOnly && <td className='border border-slate-300' />}
                </tr>
              )}

              <tr className='bg-slate-100 font-bold'>
                <td className='border border-slate-300 px-2 py-1.5'>Total</td>
                <td
                  className={`border border-slate-300 px-2 py-1.5 text-right ${
                    totalPourcentage > 100 ? 'text-red-600' : 'text-slate-900'
                  }`}
                >
                  {totalPourcentage.toFixed(1)}%
                </td>
                {!isReadOnly && <td className='border border-slate-300' />}
              </tr>
            </tbody>
          </table>

          {!isReadOnly && (
            <div className='mt-2'>
              <Button
                type='button'
                size='sm'
                onClick={() =>
                  setFinancementsRegions((prev) => [
                    {
                      region: null,
                      est_ensemble_pays: false,
                      pourcentage_financement: 0,
                    },
                    ...prev,
                  ])
                }
                className='h-7 bg-sky-500 hover:bg-sky-600 text-white text-xs'
              >
                <Plus className='mr-1 h-3.5 w-3.5' />
                Ajouter une région
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
