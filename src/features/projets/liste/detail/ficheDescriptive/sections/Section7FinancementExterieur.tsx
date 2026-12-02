import { useEffect, useMemo, useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheFinancementExterieur } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'
import { formatMoney, getPeriodColumns } from '../ficheDescriptiveUtils'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  fenetre: FicheFenetreAnnees
  acteurs: Acteur[]
  isReadOnly: boolean
}

const NATURES_FINANCEMENT = ['Prêt', 'Don', 'Subvention', 'Autre']

export function Section7FinancementExterieur({
  projetId,
  fiche,
  fenetre,
  acteurs,
  isReadOnly,
}: Props) {
  const saveMutation = useSaveFicheFinancementExterieur(projetId, fiche.id)
  const periods = useMemo(() => getPeriodColumns(fenetre), [fenetre])
  const [rows, setRows] = useState<FicheFinancementExterieurItem[]>([])

  const normalizeRow = (
    item?: Partial<FicheFinancementExterieurItem>
  ): FicheFinancementExterieurItem => ({
    bailleur: item?.bailleur ?? null,
    code_accord: item?.code_accord ?? '',
    date_signature: item?.date_signature ?? '',
    rna: item?.rna ?? '',
    nature: item?.nature ?? '',
    montant_accord: Number(item?.montant_accord ?? 0),
    decaisse_cumule: Number(item?.decaisse_cumule ?? 0),
    lignes: periods.map((p) => {
      const found = item?.lignes?.find(
        (l) => l.annee === p.annee && l.type_periode === p.type_periode
      )
      return {
        annee: p.annee,
        type_periode: p.type_periode,
        ae: Number(found?.ae ?? 0),
        cp: Number(found?.cp ?? 0),
      }
    }),
  })

  useEffect(() => {
    const raw = fiche.section_7_financement_exterieur?.financements ?? []
    setRows(raw.map((r) => normalizeRow(r)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fiche.id, fiche.section_7_financement_exterieur, periods])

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
      financements: rows
        .filter((r) => r.bailleur != null || r.code_accord.trim() !== '')
        .map((r) => ({
          bailleur: r.bailleur,
          code_accord: r.code_accord.trim(),
          date_signature: r.date_signature || '',
          rna: r.rna.trim(),
          nature: r.nature,
          montant_accord: Number(r.montant_accord || 0),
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
          7. IDENTIFICATION ET PROJECTION DU FINANCEMENT EXTÉRIEUR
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
                className='min-w-[150px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Bailleur
              </th>
              <th
                rowSpan={2}
                className='min-w-[85px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Cd Accord
              </th>
              <th
                rowSpan={2}
                className='min-w-[110px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Sign.
              </th>
              <th
                rowSpan={2}
                className='min-w-[85px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                RNA
              </th>
              <th
                rowSpan={2}
                className='min-w-[100px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Nature
              </th>
              <th
                rowSpan={2}
                className='min-w-[95px] border border-slate-300 px-2 py-1.5 text-center font-semibold'
              >
                Mt Accord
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
              {!isReadOnly && (
                <th
                  rowSpan={2}
                  className='w-10 border border-slate-300 px-1 py-1.5 text-center font-semibold'
                >
                  Act.
                </th>
              )}
            </tr>
            <tr className='bg-slate-50'>
              {periods.flatMap((p) => [
                <th
                  key={`${p.type_periode}-${p.annee}-ae`}
                  className='min-w-[72px] border border-slate-300 px-1.5 py-1 text-center font-semibold'
                >
                  AE
                </th>,
                <th
                  key={`${p.type_periode}-${p.annee}-cp`}
                  className='min-w-[72px] border border-slate-300 px-1.5 py-1 text-center font-semibold'
                >
                  CP
                </th>,
              ])}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx} className='hover:bg-slate-50/70'>
                <td className='border border-slate-300 p-1'>
                  <select
                    disabled={isReadOnly}
                    value={row.bailleur ?? ''}
                    onChange={(e) => {
                      const val = e.target.value ? Number(e.target.value) : null
                      setRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, bailleur: val } : r
                        )
                      )
                    }}
                    className='h-7 w-full rounded border border-slate-200 bg-white px-1 text-xs'
                  >
                    <option value=''>-- Sélectionner --</option>
                    {acteurs.map((a) => (
                      <option key={a.id_acteur} value={a.id_acteur}>
                        {a.code_acteur ? `${a.code_acteur} - ` : ''}
                        {a.nom_acteur}
                      </option>
                    ))}
                  </select>
                </td>
                <td className='border border-slate-300 p-1'>
                  <Input
                    disabled={isReadOnly}
                    value={row.code_accord}
                    onChange={(e) => {
                      const val = e.target.value
                      setRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, code_accord: val } : r
                        )
                      )
                    }}
                    placeholder='-'
                    className='h-7 text-xs'
                  />
                </td>
                <td className='border border-slate-300 p-1'>
                  <Input
                    type='date'
                    disabled={isReadOnly}
                    value={row.date_signature}
                    onChange={(e) => {
                      const val = e.target.value
                      setRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, date_signature: val } : r
                        )
                      )
                    }}
                    className='h-7 text-xs'
                  />
                </td>
                <td className='border border-slate-300 p-1'>
                  <Input
                    disabled={isReadOnly}
                    value={row.rna}
                    onChange={(e) => {
                      const val = e.target.value
                      setRows((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, rna: val } : r))
                      )
                    }}
                    placeholder='-'
                    className='h-7 text-xs'
                  />
                </td>
                <td className='border border-slate-300 p-1'>
                  <select
                    disabled={isReadOnly}
                    value={row.nature}
                    onChange={(e) => {
                      const val = e.target.value
                      setRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, nature: val } : r
                        )
                      )
                    }}
                    className='h-7 w-full rounded border border-slate-200 bg-white px-1 text-xs'
                  >
                    <option value=''>-- Sélectionner --</option>
                    {NATURES_FINANCEMENT.map((nat) => (
                      <option key={nat} value={nat}>
                        {nat}
                      </option>
                    ))}
                  </select>
                </td>
                <td className='border border-slate-300 p-1'>
                  <Input
                    type='number'
                    step='any'
                    disabled={isReadOnly}
                    value={row.montant_accord}
                    onChange={(e) => {
                      const val = Number(e.target.value || 0)
                      setRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, montant_accord: val } : r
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
                    value={row.decaisse_cumule}
                    onChange={(e) => {
                      const val = Number(e.target.value || 0)
                      setRows((prev) =>
                        prev.map((r, i) =>
                          i === idx ? { ...r, decaisse_cumule: val } : r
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
                            prev.map((r, i) =>
                              i === idx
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
                            prev.map((r, i) =>
                              i === idx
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
                {!isReadOnly && (
                  <td className='border border-slate-300 p-1 text-center'>
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      onClick={() =>
                        setRows((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className='h-7 w-7 text-red-500 hover:bg-red-50 hover:text-red-600'
                    >
                      <Trash2 className='h-3.5 w-3.5' />
                    </Button>
                  </td>
                )}
              </tr>
            ))}

            {/* Ligne Total */}
            <tr className='bg-slate-50 font-bold text-slate-900'>
              <td
                colSpan={6}
                className='border border-slate-300 px-3 py-2 text-center'
              >
                Total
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
              {!isReadOnly && <td className='border border-slate-300' />}
            </tr>
          </tbody>
        </table>
      </div>

      {!isReadOnly && (
        <div className='flex justify-center pt-1'>
          <Button
            type='button'
            size='sm'
            onClick={() => setRows((prev) => [...prev, normalizeRow()])}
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
