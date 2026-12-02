import { useEffect, useState } from 'react'
import { Film, Image as ImageIcon, Loader2, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { SimpleRichTextEditor } from '@/components/others/SimpleRichTextEditor'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  useCreateSuiviInfrastructure,
  useDeleteSuiviInfrastructureMedia,
  useUpdateSuiviInfrastructure,
} from '@/shared/api/hooks/admin/suiviInfrastructureHooks'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  projet: Projet
  infrastructure: Infrastructure
  suivi?: SuiviInfrastructure | null
}

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024 // 10 Mo

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()
}

export function SuiviInfrastructureFormDialog({
  open,
  onOpenChange,
  projet,
  infrastructure,
  suivi,
}: Props) {
  const isEditing = Boolean(suivi?.id_suivi_inf)
  const infraId = infrastructure.id_infrastructure

  const createMutation = useCreateSuiviInfrastructure(infraId)
  const updateMutation = useUpdateSuiviInfrastructure(infraId)
  const deleteMediaMutation = useDeleteSuiviInfrastructureMedia(infraId)

  const [dateSuivi, setDateSuivi] = useState('')
  const [montantDecaisse, setMontantDecaisse] = useState('')
  const [tauxFinancier, setTauxFinancier] = useState('')
  const [tauxPhysique, setTauxPhysique] = useState('')
  const [niveauAvancement, setNiveauAvancement] = useState('')
  const [difficultes, setDifficultes] = useState('')
  const [selectedImages, setSelectedImages] = useState<File[]>([])
  const [selectedVideos, setSelectedVideos] = useState<File[]>([])
  const [existingMedias, setExistingMedias] = useState<SuiviInfrastructureMedia[]>([])

  useEffect(() => {
    if (!open) return
    if (suivi) {
      setDateSuivi(
        suivi.date_suivi_inf
          ? suivi.date_suivi_inf.slice(0, 10)
          : new Date().toISOString().split('T')[0]
      )
      setMontantDecaisse(String(suivi.montant_decaisse_inf ?? 0))
      setTauxFinancier(String(suivi.taux_exec_financiere_inf ?? 0))
      setTauxPhysique(String(suivi.taux_exec_physique_inf ?? 0))
      setNiveauAvancement(suivi.niveau_avancement_inf ?? '')
      setDifficultes(suivi.difficultes_inf ?? '')
      setExistingMedias(suivi.medias ?? [])
    } else {
      setDateSuivi(new Date().toISOString().split('T')[0])
      setMontantDecaisse('')
      setTauxFinancier('')
      setTauxPhysique('')
      setNiveauAvancement('')
      setDifficultes('')
      setExistingMedias([])
    }
    setSelectedImages([])
    setSelectedVideos([])
  }, [open, suivi])

  const handleFileChange = (
    files: FileList | null,
    setter: React.Dispatch<React.SetStateAction<File[]>>,
    label: string
  ) => {
    if (!files) return
    const valid: File[] = []
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error(
          `Le fichier « ${file.name} » (${label}) dépasse la taille maximale de 10 Mo.`
        )
        continue
      }
      valid.push(file)
    }
    if (valid.length > 0) {
      setter((prev) => [...prev, ...valid])
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!dateSuivi) {
      toast.error('La date de suivi est obligatoire.')
      return
    }
    const montant = Number(montantDecaisse)
    if (montantDecaisse === '' || Number.isNaN(montant) || montant < 0) {
      toast.error('Le montant décaissé doit être supérieur ou égal à 0.')
      return
    }
    const tFin = Number(tauxFinancier)
    if (
      tauxFinancier === '' ||
      Number.isNaN(tFin) ||
      tFin < 0 ||
      tFin > 100
    ) {
      toast.error("Le taux d'exécution financière doit être compris entre 0 et 100.")
      return
    }
    const tPhy = Number(tauxPhysique)
    if (
      tauxPhysique === '' ||
      Number.isNaN(tPhy) ||
      tPhy < 0 ||
      tPhy > 100
    ) {
      toast.error("Le taux d'exécution physique doit être compris entre 0 et 100.")
      return
    }
    if (!stripHtml(niveauAvancement)) {
      toast.error("Le niveau d'avancement est obligatoire.")
      return
    }
    if (!isEditing && selectedImages.length === 0) {
      toast.error('Veuillez joindre au moins une image (PNG, JPG, JPEG).')
      return
    }

    const formData = new FormData()
    formData.append('date_suivi_inf', dateSuivi)
    formData.append('montant_decaisse_inf', String(montant))
    formData.append('taux_exec_financiere_inf', String(tFin))
    formData.append('taux_exec_physique_inf', String(tPhy))
    formData.append('niveau_avancement_inf', niveauAvancement)
    formData.append('difficultes_inf', difficultes || '')

    selectedImages.forEach((file) => formData.append('images', file))
    selectedVideos.forEach((file) => formData.append('videos', file))

    if (isEditing && suivi?.id_suivi_inf) {
      updateMutation.mutate(
        { id: suivi.id_suivi_inf, formData },
        { onSuccess: () => onOpenChange(false) }
      )
      return
    }

    createMutation.mutate(formData, {
      onSuccess: () => onOpenChange(false),
    })
  }

  const isPending = createMutation.isPending || updateMutation.isPending

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className='flex max-h-[92vh] w-[95vw] flex-col gap-0 overflow-hidden p-0 sm:max-w-3xl'
      >
        <DialogHeader className='flex flex-row items-center justify-between border-b bg-sky-500 px-5 py-3 text-white'>
          <DialogTitle className='text-base font-bold text-white'>
            {isEditing ? 'Modifier le suivi' : 'Créer un suivi'}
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

        <form onSubmit={handleSubmit} className='flex flex-1 flex-col overflow-hidden'>
          <div className='flex-1 space-y-4 overflow-y-auto p-5'>
            {/* Bandeau contexte Projet & Infrastructure */}
            <div className='rounded-lg border border-sky-300 bg-sky-50/40 px-4 py-2.5 text-xs space-y-1'>
              <div>
                <span className='font-semibold text-slate-800'>Nom projet : </span>
                <span className='font-medium text-emerald-700'>
                  {projet.intitule_projet ?? projet.sigle_projet}
                </span>
              </div>
              <div>
                <span className='font-semibold text-slate-800'>
                  Nom de l&apos;infrastructure :{' '}
                </span>
                <span className='font-semibold text-sky-700'>
                  {infrastructure.nom_infrastructure}
                </span>
              </div>
            </div>

            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
              <div className='space-y-1.5'>
                <Label className='text-xs font-semibold'>
                  Date suivi <span className='text-red-500'>*</span>
                </Label>
                <Input
                  type='date'
                  value={dateSuivi}
                  onChange={(e) => setDateSuivi(e.target.value)}
                  required
                />
              </div>

              <div className='space-y-1.5'>
                <Label className='text-xs font-semibold'>
                  Taux d&apos;exécution financière (%){' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  type='number'
                  step='0.01'
                  min={0}
                  max={100}
                  placeholder='Ex: 25.5'
                  value={tauxFinancier}
                  onChange={(e) => setTauxFinancier(e.target.value)}
                  required
                />
              </div>

              <div className='space-y-1.5'>
                <Label className='text-xs font-semibold'>
                  Montant décaissé (FCFA){' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  type='number'
                  step='any'
                  min={0}
                  placeholder='Ex: 1500000'
                  value={montantDecaisse}
                  onChange={(e) => setMontantDecaisse(e.target.value)}
                  required
                />
              </div>

              <div className='space-y-1.5'>
                <Label className='text-xs font-semibold'>
                  Taux d&apos;exécution physique (%){' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  type='number'
                  step='0.01'
                  min={0}
                  max={100}
                  placeholder='Ex: 30'
                  value={tauxPhysique}
                  onChange={(e) => setTauxPhysique(e.target.value)}
                  required
                />
              </div>

              <div className='space-y-1.5'>
                <Label className='text-xs font-semibold'>
                  Images {!isEditing && <span className='text-red-500'>*</span>}
                </Label>
                <Input
                  type='file'
                  accept='.png,.jpg,.jpeg,image/png,image/jpeg'
                  multiple
                  onChange={(e) => {
                    handleFileChange(e.target.files, setSelectedImages, 'image')
                    e.target.value = ''
                  }}
                />
                <p className='text-[11px] font-medium text-red-500'>
                  Formats autorisés : PNG, JPG, JPEG | Taille maximale : 10 Mo par fichier
                </p>
                {selectedImages.length > 0 && (
                  <div className='flex flex-wrap gap-1.5 pt-1'>
                    {selectedImages.map((f, i) => (
                      <span
                        key={`${f.name}-${i}`}
                        className='inline-flex items-center gap-1 rounded bg-sky-50 px-2 py-0.5 text-[11px] text-sky-800 border border-sky-200'
                      >
                        <ImageIcon className='h-3 w-3' />
                        <span className='max-w-[140px] truncate'>{f.name}</span>
                        <button
                          type='button'
                          onClick={() =>
                            setSelectedImages((prev) =>
                              prev.filter((_, idx) => idx !== i)
                            )
                          }
                          className='text-red-500 hover:text-red-700'
                        >
                          <X className='h-3 w-3' />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className='space-y-1.5'>
                <Label className='text-xs font-semibold'>Vidéos</Label>
                <Input
                  type='file'
                  accept='.mp4,.mov,.webm,.avi,video/mp4,video/quicktime,video/webm,video/x-msvideo'
                  multiple
                  onChange={(e) => {
                    handleFileChange(e.target.files, setSelectedVideos, 'vidéo')
                    e.target.value = ''
                  }}
                />
                <p className='text-[11px] font-medium text-red-500'>
                  Formats : MP4, MOV, WEBM, AVI | Taille maximale : 10 Mo par fichier
                </p>
                {selectedVideos.length > 0 && (
                  <div className='flex flex-wrap gap-1.5 pt-1'>
                    {selectedVideos.map((f, i) => (
                      <span
                        key={`${f.name}-${i}`}
                        className='inline-flex items-center gap-1 rounded bg-purple-50 px-2 py-0.5 text-[11px] text-purple-800 border border-purple-200'
                      >
                        <Film className='h-3 w-3' />
                        <span className='max-w-[140px] truncate'>{f.name}</span>
                        <button
                          type='button'
                          onClick={() =>
                            setSelectedVideos((prev) =>
                              prev.filter((_, idx) => idx !== i)
                            )
                          }
                          className='text-red-500 hover:text-red-700'
                        >
                          <X className='h-3 w-3' />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Médias existants en édition */}
            {isEditing && existingMedias.length > 0 && (
              <div className='space-y-1.5 rounded-md border bg-slate-50 p-3'>
                <span className='text-xs font-semibold text-slate-700'>
                  Médias déjà enregistrés
                </span>
                <div className='flex flex-wrap gap-2'>
                  {existingMedias.map((m) => (
                    <div
                      key={m.id_media}
                      className='flex items-center gap-1.5 rounded border bg-white px-2.5 py-1 text-xs'
                    >
                      {m.type_media === 'IMAGE' ? (
                        <ImageIcon className='h-3.5 w-3.5 text-sky-600' />
                      ) : (
                        <Film className='h-3.5 w-3.5 text-purple-600' />
                      )}
                      <a
                        href={m.fichier}
                        target='_blank'
                        rel='noreferrer'
                        className='max-w-[160px] truncate text-sky-700 hover:underline'
                      >
                        {m.nom_fichier}
                      </a>
                      <button
                        type='button'
                        disabled={deleteMediaMutation.isPending}
                        onClick={() =>
                          deleteMediaMutation.mutate(m.id_media, {
                            onSuccess: () =>
                              setExistingMedias((prev) =>
                                prev.filter((item) => item.id_media !== m.id_media)
                              ),
                          })
                        }
                        className='text-red-500 hover:text-red-700'
                        title='Supprimer ce média'
                      >
                        <Trash2 className='h-3.5 w-3.5' />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className='space-y-1.5'>
              <Label className='text-xs font-semibold'>
                Niveau d&apos;avancement <span className='text-red-500'>*</span>
              </Label>
              <SimpleRichTextEditor
                value={niveauAvancement}
                onChange={setNiveauAvancement}
                placeholder="Décrivez le niveau d'avancement..."
              />
            </div>

            <div className='space-y-1.5'>
              <Label className='text-xs font-semibold'>Difficultés</Label>
              <SimpleRichTextEditor
                value={difficultes}
                onChange={setDifficultes}
                placeholder='Difficultés rencontrées (optionnel)...'
                minHeight='min-h-[90px]'
              />
            </div>
          </div>

          <div className='flex items-center justify-end gap-2 border-t bg-slate-50 px-5 py-3'>
            <Button
              type='button'
              variant='outline'
              disabled={isPending}
              onClick={() => onOpenChange(false)}
            >
              Annuler
            </Button>
            <Button
              type='submit'
              disabled={isPending}
              className='bg-sky-500 hover:bg-sky-600 text-white'
            >
              {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              {isEditing ? 'Mettre à jour' : 'Enregistrer'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
