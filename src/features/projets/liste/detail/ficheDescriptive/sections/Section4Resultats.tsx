import { useEffect, useMemo, useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheResultats } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'
import { getPeriodColumns } from '../ficheDescriptiveUtils'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  fenetre: FicheFenetreAnnees
  isReadOnly: boolean
}

export function Section4Resultats({
  projetId,
  fiche,
  fenetre,
  isReadOnly,
}: Props) {
  const saveMutation = useSaveFicheResultats(projetId, fiche.id)
  const periods = useMemo(() => getPeriodColumns(fenetre), [fenetre])
  const [rows, setRows] = useState<FicheResultatItem[]>([])

  const normalizeRow = (r: Partial<FicheResultatItem>, ordre: number): FicheResultatItem => ({
    specification: r.specification ?? '',
    unite: r.unite ?? '',
    niveau_cible: Number(r.niveau_cible ?? 0),
    cumule_precedent: Number(r.cumule_precedent ?? 0),
    ordre: r.ordre ?? ordre,
    valeurs: periods.map((p) => ({
      annee: p.annee,
      type_periode: p.type_periode,
      valeur: Number(
        r.valeurs?.find(
          (v) => v.annee === p.annee && v.type_periode === p.type_periode
        )?.valeur ?? 0
      ),
    })),
  })

  useEffect(() => {
    const raw = fiche.section_4_resultats?.resultats ?? []
    setRows(raw.map((r, i) => normalizeRow(r, i)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fiche.id, fiche.section_4_resultats, periods])

  const handleSave = () => {
    saveMutation.mutate({
      resultats: rows
        .filter((r) => r.specification.trim() !== '')
        .map((r, idx) => ({
          specification: r.specification.trim(),
          unite: r.unite.trim() || '-',
          niveau_cible: Number(r.niveau_cible || 0),
          cumule_precedent: Number(r.cumule_precedent || 0),
          ordre: idx,
          valeurs: r.valeurs.map((v) => ({
            annee: v.annee,
            type_periode: v.type_periode,
            valeur: Number(v.valeur || 0),
          })),
        })),
    })
  }

  return (
    <section className='space-y-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
          4. RÉSULTATS ATTENDUS ET/OU ATTEINTS (EXTRANTS)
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
                rowSpan={3}
                className='min-w-[200px] border border-slate-300 px-2.5 py-2 text-center font-bold text-slate-800'
              >
                Spécification / Désignation
              </th>
              <th
                rowSpan={3}
                className='w-24 border border-slate-300 px-2 py-2 text-center font-bold text-slate-800'
              >
                Unité
              </th>
              <th
                rowSpan={3}
                className='w-24 border border-slate-300 px-2 py-2 text-center font-bold text-slate-800'
              >
                Niveau Cible
              </th>
              <th
                colSpan={1 + periods.length}
                className='border border-slate-300 px-2 py-1.5 text-center font-bold text-slate-800 uppercase'
              >
                SUIVI EXÉCUTION PHYSIQUE
              </th>
              {!isReadOnly && (
                <th
                  rowSpan={3}
                  className='w-14 border border-slate-300 px-2 py-2 text-center font-bold text-slate-800'
                >
                  Actions
                </th>
              )}
            </tr>
            <tr className='bg-slate-50'>
              <th className='w-24 border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700'>
                Cumulé
              </th>
              <th className='w-24 border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700'>
                Réalisé
              </th>
              <th className='w-24 border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700'>
                Estimation
              </th>
              <th
                colSpan={fenetre.previsions.length}
                className='border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700'
              >
                Prévision
              </th>
            </tr>
            <tr className='bg-slate-50'>
              <th className='border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700'>
                {fenetre.cumule_date}
              </th>
              {periods.map((p) => (
                <th
                  key={`${p.type_periode}-${p.annee}`}
                  className='w-24 border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700'
                >
                  {p.annee}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={isReadOnly ? 4 + periods.length : 5 + periods.length}
                  className='border border-slate-300 px-3 py-4 text-center text-slate-400 italic'
                >
                  Aucun résultat ajouté
                </td>
              </tr>
            ) : (
              rows.map((row, idx) => (
                <tr key={idx} className='hover:bg-slate-50/70'>
                  <td className='border border-slate-300 p-1'>
                    <Input
                      disabled={isReadOnly}
                      value={row.specification}
                      onChange={(e) => {
                        const val = e.target.value
                        setRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, specification: val } : r
                          )
                        )
                      }}
                      placeholder='Spécification...'
                      className='h-7 text-xs'
                    />
                  </td>
                  <td className='border border-slate-300 p-1'>
                    <Input
                      disabled={isReadOnly}
                      value={row.unite}
                      onChange={(e) => {
                        const val = e.target.value
                        setRows((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, unite: val } : r))
                        )
                      }}
                      placeholder='Nbre'
                      className='h-7 text-center text-xs'
                    />
                  </td>
                  <td className='border border-slate-300 p-1'>
                    <Input
                      type='number'
                      step='any'
                      disabled={isReadOnly}
                      value={row.niveau_cible}
                      onChange={(e) => {
                        const val = Number(e.target.value || 0)
                        setRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, niveau_cible: val } : r
                          )
                        )
                      }}
                      className='h-7 text-right text-xs'
                    />
                  </td>
                  <td className='border border-slate-300 p-1'>
                    <Input
                      type='number'
                      step='any'
                      disabled={isReadOnly}
                      value={row.cumule_precedent}
                      onChange={(e) => {
                        const val = Number(e.target.value || 0)
                        setRows((prev) =>
                          prev.map((r, i) =>
                            i === idx ? { ...r, cumule_precedent: val } : r
                          )
                        )
                      }}
                      className='h-7 text-right text-xs'
                    />
                  </td>
                  {periods.map((p) => {
                    const currentVal =
                      row.valeurs.find(
                        (v) =>
                          v.annee === p.annee && v.type_periode === p.type_periode
                      )?.valeur ?? 0
                    return (
                      <td
                        key={`${p.type_periode}-${p.annee}`}
                        className='border border-slate-300 p-1'
                      >
                        <Input
                          type='number'
                          step='any'
                          disabled={isReadOnly}
                          value={currentVal}
                          onChange={(e) => {
                            const val = Number(e.target.value || 0)
                            setRows((prev) =>
                              prev.map((r, i) =>
                                i === idx
                                  ? {
                                      ...r,
                                      valeurs: r.valeurs.map((v) =>
                                        v.annee === p.annee &&
                                        v.type_periode === p.type_periode
                                          ? { ...v, valeur: val }
                                          : v
                                      ),
                                    }
                                  : r
                              )
                            )
                          }}
                          className='h-7 text-right text-xs'
                        />
                      </td>
                    )
                  })}
                  {!isReadOnly && (
                    <td className='border border-slate-300 p-1 text-center'>
                      <Button
                        type='button'
                        size='icon'
                        onClick={() =>
                          setRows((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className='h-7 w-7 bg-red-500 hover:bg-red-600 text-white'
                      >
                        <Trash2 className='h-3.5 w-3.5' />
                      </Button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!isReadOnly && (
        <div className='flex justify-center pt-1'>
          <Button
            type='button'
            size='sm'
            onClick={() =>
              setRows((prev) => [...prev, normalizeRow({}, prev.length)])
            }
            className='h-8 bg-sky-500 hover:bg-sky-600 text-white text-xs'
          >
            <Plus className='mr-1 h-3.5 w-3.5' />
            Ajouter une nouvelle ligne
          </Button>
        </div>
      )}
    </section>
  )
}
