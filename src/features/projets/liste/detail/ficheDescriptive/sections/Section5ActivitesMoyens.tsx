import { useEffect, useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheActivitesMoyens } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'
import { RUBRIQUES_LABELS } from '../ficheDescriptiveUtils'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  isReadOnly: boolean
}

const RUBRIQUES_ORDER: FicheRubriqueIntrant[] = [
  'PERSONNEL',
  'FORMATION',
  'EQUIPEMENT',
  'AUTRE',
]

export function Section5ActivitesMoyens({
  projetId,
  fiche,
  isReadOnly,
}: Props) {
  const saveMutation = useSaveFicheActivitesMoyens(projetId, fiche.id)

  const [moyens, setMoyens] = useState<FicheMoyenIntrantItem[]>([])
  const [activites, setActivites] = useState<FicheActiviteItem[]>([])

  useEffect(() => {
    const s5 = fiche.section_5_activites_moyens
    const existingMoyens = s5?.moyens_intrants ?? []
    setMoyens(
      RUBRIQUES_ORDER.map((rub) => ({
        rubrique: rub,
        description:
          existingMoyens.find((m) => m.rubrique === rub)?.description ?? '-',
      }))
    )
    setActivites(
      (s5?.activites ?? [])
        .map((a, idx) => ({
          description: a.description ?? '',
          ordre: a.ordre ?? idx,
        }))
        .sort((a, b) => a.ordre - b.ordre)
    )
  }, [fiche.id, fiche.section_5_activites_moyens])

  const handleSave = () => {
    saveMutation.mutate({
      moyens_intrants: moyens.map((m) => ({
        rubrique: m.rubrique,
        description: m.description.trim() || '-',
      })),
      activites: activites
        .filter((a) => a.description.trim() !== '')
        .map((a, idx) => ({
          description: a.description.trim(),
          ordre: idx,
        })),
    })
  }

  return (
    <section className='space-y-4'>
      <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
        5. ACTIVITÉS ET MOYENS / INTRANTS
      </h3>

      {/* Rubriques */}
      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <span className='text-xs font-semibold text-slate-700'>Rubriques</span>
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
                  colSpan={2}
                  className='border border-slate-300 px-3 py-1.5 text-center font-bold text-slate-800'
                >
                  Rubriques
                </th>
              </tr>
            </thead>
            <tbody>
              {moyens.map((item) => (
                <tr key={item.rubrique}>
                  <td className='w-36 border border-slate-300 bg-slate-50 px-3 py-2 font-bold text-slate-800'>
                    {RUBRIQUES_LABELS[item.rubrique]} :
                  </td>
                  <td className='border border-slate-300 p-1.5'>
                    <Input
                      disabled={isReadOnly}
                      value={item.description}
                      onChange={(e) => {
                        const val = e.target.value
                        setMoyens((prev) =>
                          prev.map((m) =>
                            m.rubrique === item.rubrique
                              ? { ...m, description: val }
                              : m
                          )
                        )
                      }}
                      placeholder='-'
                      className='h-7 text-xs'
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Activités */}
      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <span className='text-xs font-semibold text-slate-700'>Activités</span>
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
                <th className='border border-slate-300 px-3 py-1.5 text-center font-bold text-slate-800'>
                  Description des activités
                </th>
                {!isReadOnly && (
                  <th className='w-20 border border-slate-300 px-2 py-1.5 text-center font-bold text-slate-800'>
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {activites.length === 0 ? (
                <tr>
                  <td
                    colSpan={isReadOnly ? 1 : 2}
                    className='border border-slate-300 px-3 py-3 text-center text-slate-400 italic'
                  >
                    Aucune activité ajoutée
                  </td>
                </tr>
              ) : (
                activites.map((act, idx) => (
                  <tr key={idx} className='hover:bg-slate-50/70'>
                    <td className='border border-slate-300 p-1.5'>
                      <Input
                        disabled={isReadOnly}
                        value={act.description}
                        onChange={(e) => {
                          const val = e.target.value
                          setActivites((prev) =>
                            prev.map((a, i) =>
                              i === idx ? { ...a, description: val } : a
                            )
                          )
                        }}
                        placeholder="Description de l'activité..."
                        className='h-7 text-xs'
                      />
                    </td>
                    {!isReadOnly && (
                      <td className='border border-slate-300 p-1.5 text-center'>
                        <Button
                          type='button'
                          size='icon'
                          onClick={() =>
                            setActivites((prev) => prev.filter((_, i) => i !== idx))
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
                setActivites((prev) => [
                  ...prev,
                  { description: '', ordre: prev.length },
                ])
              }
              className='h-8 bg-sky-500 hover:bg-sky-600 text-white text-xs'
            >
              <Plus className='mr-1 h-3.5 w-3.5' />
              Ajouter une nouvelle ligne
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
