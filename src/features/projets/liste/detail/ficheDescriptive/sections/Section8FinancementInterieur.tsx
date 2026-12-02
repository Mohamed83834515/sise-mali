import { useEffect, useMemo, useState } from 'react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheFinancementInterieur } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'
import {
  SOURCES_INTERIEURES_ORDER,
  formatMoney,
  getPeriodColumns,
} from '../ficheDescriptiveUtils'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  fenetre: FicheFenetreAnnees
  isReadOnly: boolean
}

export function Section8FinancementInterieur({
  projetId,
  fiche,
  fenetre,
  isReadOnly,
}: Props) {
  const saveMutation = useSaveFicheFinancementInterieur(projetId, fiche.id)
  const periods = useMemo(() => getPeriodColumns(fenetre), [fenetre])
  const [rows, setRows] = useState<FicheFinancementInterieurItem[]>([])

  useEffect(() => {
    const raw = fiche.section_8_financement_interieur?.financements ?? []
    setRows(
      SOURCES_INTERIEURES_ORDER.map((source) => {
        const existing = raw.find((f) => f.source === source)
        return {
          source,
          decaisse_cumule: Number(existing?.decaisse_cumule ?? 0),
          lignes: periods.map((p) => {
            const found = existing?.lignes?.find(
              (l) => l.annee === p.annee && l.type_periode === p.type_periode
            )
            return {
              annee: p.annee,
              type_periode: p.type_periode,
              ae: Number(found?.ae ?? 0),
              cp: Number(found?.cp ?? 0),
            }
          }),
        }
      })
    )
  }, [fiche.id, fiche.section_8_financement_interieur, periods])

  const totals = useMemo(() => {
    const decaisse = rows.reduce(
      (s, r) => s + Number(r.decaisse_cumule || 0),
      0
    )
    const byPeriod = periods.map((p) => {
      let ae = 0
      let cp = 0
      for (const r of rows) {
        const l = r.lignes.find(
          (x) => x.annee === p.annee && x.type_periode === p.type_periode
        )
        ae += Number(l?.ae ?? 0)
        cp += Number(l?.cp ?? 0)
      }
      return { ae, cp }
    })
    return { decaisse, byPeriod }
  }, [rows, periods])

  const handleSave = () => {
    saveMutation.mutate({
      financements: rows.map((r) => ({
        source: r.source,
        decaisse_cumule: Number(r.decaisse_cumule || 0),
        lignes: r.lignes.map((l) => ({
          annee: l.annee,
          type_periode: l.type_periode,
          ae: Number(l.ae || 0),
          cp: Number(l.cp || 0),
        })),
      })),
    })
  }

  return (
    <section className='space-y-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
          8. SITUATION ET PROJECTION DU FINANCEMENT INTÉRIEUR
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
                className='min-w-[170px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Source de financement
              </th>
              <th
                rowSpan={2}
                className='min-w-[115px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Décaissé {fenetre.cumule_date}
              </th>
              {periods.map((p) => (
                <th
                  key={`${p.type_periode}-${p.annee}`}
                  colSpan={2}
                  className='border border-slate-300 px-2 py-1 text-center font-semibold'
                >
                  {p.label}
                </th>
              ))}
            </tr>
            <tr className='bg-slate-50'>
              {periods.flatMap((p) => [
                <th
                  key={`${p.type_periode}-${p.annee}-ae`}
                  className='min-w-[75px] border border-slate-300 px-1.5 py-1 text-center font-semibold'
                >
                  AE
                </th>,
                <th
                  key={`${p.type_periode}-${p.annee}-cp`}
                  className='min-w-[75px] border border-slate-300 px-1.5 py-1 text-center font-semibold'
                >
                  CP
                </th>,
              ])}
            </tr>
          </thead>
          <tbody>
            {/* Ligne TOTAL en tête */}
            <tr className='bg-slate-50 font-bold text-slate-900'>
              <td className='border border-slate-300 px-2 py-2 text-center uppercase'>
                TOTAL
              </td>
              <td className='border border-slate-300 px-2 py-2 text-right tabular-nums'>
                {formatMoney(totals.decaisse)}
              </td>
              {totals.byPeriod.flatMap((t, idx) => [
                <td
                  key={`tot-ae-${idx}`}
                  className='border border-slate-300 px-2 py-2 text-right tabular-nums'
                >
                  {formatMoney(t.ae)}
                </td>,
                <td
                  key={`tot-cp-${idx}`}
                  className='border border-slate-300 px-2 py-2 text-right tabular-nums'
                >
                  {formatMoney(t.cp)}
                </td>,
              ])}
            </tr>

            {rows.map((row) => (
              <tr key={row.source} className='hover:bg-slate-50/70'>
                <td className='border border-slate-300 px-2 py-1.5 text-center text-[11px] font-medium text-slate-800'>
                  + {row.source}
                </td>
                <td className='border border-slate-300 p-1'>
                  <Input
                    type='number'
                    step='any'
                    disabled={isReadOnly}
                    value={row.decaisse_cumule}
                    onChange={(e) => {
                      const val = Number(e.target.value || 0)
                      setRows((prev) =>
                        prev.map((r) =>
                          r.source === row.source
                            ? { ...r, decaisse_cumule: val }
                            : r
                        )
                      )
                    }}
                    className='h-7 text-right text-xs'
                  />
                </td>
                {periods.flatMap((p) => {
                  const ligne = row.lignes.find(
                    (l) => l.annee === p.annee && l.type_periode === p.type_periode
                  )
                  return [
                    <td
                      key={`${p.type_periode}-${p.annee}-ae`}
                      className='border border-slate-300 p-1'
                    >
                      <Input
                        type='number'
                        step='any'
                        disabled={isReadOnly}
                        value={ligne?.ae ?? 0}
                        onChange={(e) => {
                          const val = Number(e.target.value || 0)
                          setRows((prev) =>
                            prev.map((r) =>
                              r.source === row.source
                                ? {
                                    ...r,
                                    lignes: r.lignes.map((l) =>
                                      l.annee === p.annee &&
                                      l.type_periode === p.type_periode
                                        ? { ...l, ae: val }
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
                      key={`${p.type_periode}-${p.annee}-cp`}
                      className='border border-slate-300 p-1'
                    >
                      <Input
                        type='number'
                        step='any'
                        disabled={isReadOnly}
                        value={ligne?.cp ?? 0}
                        onChange={(e) => {
                          const val = Number(e.target.value || 0)
                          setRows((prev) =>
                            prev.map((r) =>
                              r.source === row.source
                                ? {
                                    ...r,
                                    lignes: r.lignes.map((l) =>
                                      l.annee === p.annee &&
                                      l.type_periode === p.type_periode
                                        ? { ...l, cp: val }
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
