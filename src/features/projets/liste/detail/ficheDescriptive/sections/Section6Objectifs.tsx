import { useEffect, useState } from 'react'
import { Check, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSaveFicheObjectifs } from '@/shared/api/hooks/admin/ficheDescriptiveHooks'

type Props = {
  projetId: number
  fiche: FicheDescriptive
  isReadOnly: boolean
}

export function Section6Objectifs({ projetId, fiche, isReadOnly }: Props) {
  const saveMutation = useSaveFicheObjectifs(projetId, fiche.id)

  const [generaux, setGeneraux] = useState<string[]>([])
  const [specifiques, setSpecifiques] = useState<string[]>([])

  useEffect(() => {
    const raw = fiche.section_6_objectifs?.objectifs ?? []
    setGeneraux(
      raw
        .filter((o) => o.categorie === 'GENERAL')
        .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
        .map((o) => o.intitule)
    )
    setSpecifiques(
      raw
        .filter((o) => o.categorie === 'SPECIFIQUE')
        .sort((a, b) => (a.ordre ?? 0) - (b.ordre ?? 0))
        .map((o) => o.intitule)
    )
  }, [fiche.id, fiche.section_6_objectifs])

  const handleSave = () => {
    const objectifs: FicheObjectifItem[] = [
      ...generaux
        .filter((t) => t.trim() !== '')
        .map((t, i) => ({
          categorie: 'GENERAL' as const,
          intitule: t.trim(),
          ordre: i,
        })),
      ...specifiques
        .filter((t) => t.trim() !== '')
        .map((t, i) => ({
          categorie: 'SPECIFIQUE' as const,
          intitule: t.trim(),
          ordre: i,
        })),
    ]
    saveMutation.mutate({ objectifs })
  }

  return (
    <section className='space-y-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
          6. OBJECTIFS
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

      <div className='space-y-3 rounded border border-slate-400 p-3'>
        {/* OBJECTIFS GENERAUX */}
        <div className='border border-slate-300'>
          <div className='flex items-center justify-between border-b border-slate-300 bg-slate-100 px-3 py-1.5'>
            <span className='text-xs font-bold italic text-slate-800 uppercase'>
              OBJECTIFS GÉNÉRAUX
            </span>
            {!isReadOnly && (
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setGeneraux((prev) => [...prev, ''])}
                className='h-6 px-2 text-[11px]'
              >
                <Plus className='mr-1 h-3 w-3' />
                Ajouter
              </Button>
            )}
          </div>
          <div className='space-y-1.5 p-2.5'>
            {generaux.length === 0 ? (
              <p className='text-center text-xs italic text-slate-400'>
                Aucun objectif général défini
              </p>
            ) : (
              generaux.map((val, idx) => (
                <div key={idx} className='flex items-center gap-2'>
                  <span className='w-5 text-xs font-semibold text-slate-600'>
                    {idx + 1}.
                  </span>
                  <Input
                    disabled={isReadOnly}
                    value={val}
                    onChange={(e) => {
                      const next = e.target.value
                      setGeneraux((prev) =>
                        prev.map((item, i) => (i === idx ? next : item))
                      )
                    }}
                    placeholder="Intitulé de l'objectif général..."
                    className='h-7 flex-1 text-xs'
                  />
                  {!isReadOnly && (
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      onClick={() =>
                        setGeneraux((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className='h-7 w-7 text-red-500 hover:bg-red-50 hover:text-red-600'
                    >
                      <Trash2 className='h-3.5 w-3.5' />
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* OBJECTIFS SPECIFIQUES */}
        <div className='border border-slate-300'>
          <div className='flex items-center justify-between border-b border-slate-300 bg-slate-100 px-3 py-1.5'>
            <span className='text-xs font-bold italic text-slate-800 uppercase'>
              OBJECTIFS SPÉCIFIQUES
            </span>
            {!isReadOnly && (
              <Button
                type='button'
                size='sm'
                variant='outline'
                onClick={() => setSpecifiques((prev) => [...prev, ''])}
                className='h-6 px-2 text-[11px]'
              >
                <Plus className='mr-1 h-3 w-3' />
                Ajouter
              </Button>
            )}
          </div>
          <div className='space-y-1.5 p-2.5'>
            {specifiques.length === 0 ? (
              <p className='text-center text-xs italic text-slate-400'>
                Aucun objectif spécifique défini
              </p>
            ) : (
              specifiques.map((val, idx) => (
                <div key={idx} className='flex items-center gap-2'>
                  <span className='w-5 text-xs font-semibold text-slate-600'>
                    {idx + 1}.
                  </span>
                  <Input
                    disabled={isReadOnly}
                    value={val}
                    onChange={(e) => {
                      const next = e.target.value
                      setSpecifiques((prev) =>
                        prev.map((item, i) => (i === idx ? next : item))
                      )
                    }}
                    placeholder="Intitulé de l'objectif spécifique..."
                    className='h-7 flex-1 text-xs'
                  />
                  {!isReadOnly && (
                    <Button
                      type='button'
                      size='icon'
                      variant='ghost'
                      onClick={() =>
                        setSpecifiques((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className='h-7 w-7 text-red-500 hover:bg-red-50 hover:text-red-600'
                    >
                      <Trash2 className='h-3.5 w-3.5' />
                    </Button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
