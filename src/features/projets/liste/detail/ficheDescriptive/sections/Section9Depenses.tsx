import { useEffect, useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheDepenses } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'
import { formatMoney, getDepensePeriodColumns } from '../ficheDescriptiveUtils'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  fenetre: FicheFenetreAnnees
  isReadOnly: boolean
}

export function Section9Depenses({
  projetId,
  fiche,
  fenetre,
  isReadOnly,
}: Props) {
  const saveMutation = useSaveFicheDepenses(projetId, fiche.id)
  const periods = useMemo(() => getDepensePeriodColumns(fenetre), [fenetre])
  const [rows, setRows] = useState<FicheDepenseItem[]>([])

  useEffect(() => {
    const raw = fiche.section_9_depenses?.depenses ?? []
    const sourceRows =
      raw.length > 0 ? raw : [{ nature_depense: 'EN CAPITAL', lignes: [] }]

    setRows(
      sourceRows.map((d) => ({
        nature_depense: d.nature_depense || 'EN CAPITAL',
        lignes: periods.map((p) => {
          const found = d.lignes?.find(
            (l) => l.annee === p.annee && l.type_periode === p.type_periode
          )
          const vInt = Number(found?.valeur_int ?? 0)
          const vExt = Number(found?.valeur_ext ?? 0)
          return {
            annee: p.annee,
            type_periode: p.type_periode,
            valeur_int: vInt,
            valeur_ext: vExt,
            valeur_totale: vInt + vExt,
          }
        }),
      }))
    )
  }, [fiche.id, fiche.section_9_depenses, periods])

  const totals = useMemo(() => {
    return periods.map((p) => {
      let vInt = 0
      let vExt = 0
      for (const r of rows) {
        const l = r.lignes.find(
          (x) => x.annee === p.annee && x.type_periode === p.type_periode
        )
        vInt += Number(l?.valeur_int ?? 0)
        vExt += Number(l?.valeur_ext ?? 0)
      }
      return { tot: vInt + vExt, int: vInt, ext: vExt }
    })
  }, [rows, periods])

  const handleSave = () => {
    saveMutation.mutate({
      depenses: rows.map((r) => ({
        nature_depense: r.nature_depense,
        lignes: r.lignes.map((l) => ({
          annee: l.annee,
          type_periode: l.type_periode,
          valeur_int: Number(l.valeur_int || 0),
          valeur_ext: Number(l.valeur_ext || 0),
        })),
      })),
    })
  }

  return (
    <section className='space-y-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
          9. SUIVI ET PRÉVISION DES DÉPENSES TOTALES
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
                className='min-w-[140px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Nature des dépenses
              </th>
              {periods.map((p) => (
                <th
                  key={`${p.type_periode}-${p.annee}`}
                  colSpan={3}
                  className='border border-slate-300 px-2 py-1 text-center font-semibold'
                >
                  {p.label}
                </th>
              ))}
            </tr>
            <tr className='bg-slate-50'>
              {periods.flatMap((p) => [
                <th
                  key={`${p.type_periode}-${p.annee}-tot`}
                  className='min-w-[68px] border border-slate-300 px-1 py-1 text-center font-semibold'
                >
                  TOT
                </th>,
                <th
                  key={`${p.type_periode}-${p.annee}-int`}
                  className='min-w-[68px] border border-slate-300 px-1 py-1 text-center font-semibold'
                >
                  INT
                </th>,
                <th
                  key={`${p.type_periode}-${p.annee}-ext`}
                  className='min-w-[68px] border border-slate-300 px-1 py-1 text-center font-semibold'
                >
                  EXT
                </th>,
              ])}
            </tr>
          </thead>
          <tbody>
            {/* Ligne TOTAL */}
            <tr className='bg-slate-50 font-bold text-slate-900'>
              <td className='border border-slate-300 px-2 py-2 text-center uppercase'>
                TOTAL
              </td>
              {totals.flatMap((t, idx) => [
                <td
                  key={`tot-${idx}`}
                  className='border border-slate-300 px-2 py-2 text-right tabular-nums'
                >
                  {formatMoney(t.tot)}
                </td>,
                <td
                  key={`int-${idx}`}
                  className='border border-slate-300 px-2 py-2 text-right tabular-nums'
                >
                  {formatMoney(t.int)}
                </td>,
                <td
                  key={`ext-${idx}`}
                  className='border border-slate-300 px-2 py-2 text-right tabular-nums'
                >
                  {formatMoney(t.ext)}
                </td>,
              ])}
            </tr>

            {rows.map((row, rowIdx) => (
              <tr key={rowIdx} className='hover:bg-slate-50/70'>
                <td className='border border-slate-300 px-2 py-1.5 text-center text-[11px] font-medium text-slate-800'>
                  + {row.nature_depense}
                </td>
                {periods.flatMap((p) => {
                  const ligne = row.lignes.find(
                    (l) => l.annee === p.annee && l.type_periode === p.type_periode
                  )
                  const vInt = Number(ligne?.valeur_int ?? 0)
                  const vExt = Number(ligne?.valeur_ext ?? 0)
                  const vTot = vInt + vExt
                  return [
                    <td
                      key={`${p.type_periode}-${p.annee}-tot`}
                      className='border border-slate-300 bg-slate-50/50 px-2 py-1.5 text-right font-semibold tabular-nums text-slate-700'
                    >
                      {formatMoney(vTot)}
                    </td>,
                    <td
                      key={`${p.type_periode}-${p.annee}-int`}
                      className='border border-slate-300 p-1'
                    >
                      <Input
                        type='number'
                        step='any'
                        disabled={isReadOnly}
                        value={vInt}
                        onChange={(e) => {
                          const val = Number(e.target.value || 0)
                          setRows((prev) =>
                            prev.map((r, i) =>
                              i === rowIdx
                                ? {
                                    ...r,
                                    lignes: r.lignes.map((l) =>
                                      l.annee === p.annee &&
                                      l.type_periode === p.type_periode
                                        ? {
                                            ...l,
                                            valeur_int: val,
                                            valeur_totale: val + l.valeur_ext,
                                          }
                                        : l
                                    ),
                                  }
                                : r
                            )
                          )
                        }}
                        className='h-7 text-right text-xs'
                      />
                    </td>,
                    <td
                      key={`${p.type_periode}-${p.annee}-ext`}
                      className='border border-slate-300 p-1'
                    >
                      <Input
                        type='number'
                        step='any'
                        disabled={isReadOnly}
                        value={vExt}
                        onChange={(e) => {
                          const val = Number(e.target.value || 0)
                          setRows((prev) =>
                            prev.map((r, i) =>
                              i === rowIdx
                                ? {
                                    ...r,
                                    lignes: r.lignes.map((l) =>
                                      l.annee === p.annee &&
                                      l.type_periode === p.type_periode
                                        ? {
                                            ...l,
                                            valeur_ext: val,
                                            valeur_totale: l.valeur_int + val,
                                          }
                                        : l
                                    ),
                                  }
                                : r
                            )
                          )
                        }}
                        className='h-7 text-right text-xs'
                      />
                    </td>,
                  ]
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
