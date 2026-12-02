import { useEffect, useMemo, useState } from 'react'
import { Plus, Save, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useMe } from '@/features/auth'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useGetLocalites } from '@/shared/api/hooks/admin/localiteHooks'
import {
  useCreateSuiviIndicateurCmrProjet,
  useDeleteSuiviIndicateurCmrProjet,
  useGetSuivisIndicateurCmrProjet,
  useUpdateSuiviIndicateurCmrProjet,
} from '@/shared/api/hooks/admin/suiviIndicateurCmrProjetHooks'
import { getProjetYearRange } from '@/shared/utils/cibleCmrProjetGridUtils'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  projet: Projet
  indicateur: IndicateurCmrProjet | null
}

type SuiviRow = {
  id?: number
  annee_suivi_icp: number
  commune_icp: number | null
  date_suivi_icp: string
  valeur_suivi_icp: string
  isNew: boolean
}

export default function SuiviIndicateurCmrDialog({
  open,
  onOpenChange,
  projet,
  indicateur,
}: Props) {
  const indicateurId = indicateur?.id_ref_ind_cmr ?? 0
  const { data: user } = useMe()
  const { data: localites = [] } = useGetLocalites()
  const { data: suivis = [], isLoading } = useGetSuivisIndicateurCmrProjet(
    indicateurId,
    open && indicateurId > 0
  )

  const createMutation = useCreateSuiviIndicateurCmrProjet(indicateurId)
  const updateMutation = useUpdateSuiviIndicateurCmrProjet(indicateurId)
  const deleteMutation = useDeleteSuiviIndicateurCmrProjet(indicateurId)

  const projectYears = useMemo(() => {
    const yrs = getProjetYearRange(projet)
    const set = new Set<number>(yrs)
    for (const s of suivis) {
      if (s.annee_suivi_icp) set.add(Number(s.annee_suivi_icp))
    }
    if (set.size === 0) set.add(new Date().getFullYear())
    return Array.from(set).sort((a, b) => a - b)
  }, [projet, suivis])

  const defaultYear = useMemo(() => {
    const cur = new Date().getFullYear()
    return projectYears.includes(cur) ? cur : (projectYears[0] ?? cur)
  }, [projectYears])

  const createEmptyRow = (): SuiviRow => ({
    annee_suivi_icp: defaultYear,
    commune_icp: null,
    date_suivi_icp: new Date().toISOString().split('T')[0],
    valeur_suivi_icp: '',
    isNew: true,
  })

  const [rows, setRows] = useState<SuiviRow[]>([])

  useEffect(() => {
    if (!open) {
      setRows([])
      return
    }
    const mapped: SuiviRow[] = suivis.map((s) => ({
      id: s.id_suivi_icp,
      annee_suivi_icp: Number(s.annee_suivi_icp ?? defaultYear),
      commune_icp: s.commune_icp ?? null,
      date_suivi_icp:
        s.date_suivi_icp || new Date().toISOString().split('T')[0],
      valeur_suivi_icp: String(s.valeur_suivi_icp ?? ''),
      isNew: false,
    }))
    setRows(mapped.length > 0 ? [...mapped, createEmptyRow()] : [createEmptyRow()])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, suivis, indicateurId])

  const isSaving =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending

  const totalValeur = useMemo(
    () =>
      rows.reduce((sum, r) => {
        const val = Number(r.valeur_suivi_icp)
        return Number.isFinite(val) ? sum + val : sum
      }, 0),
    [rows]
  )

  const handleSaveAll = async () => {
    if (!indicateurId) return
    const personnelId = Number(user?.n_personnel ?? 0)

    const filledRows = rows.filter(
      (r) => !r.isNew || r.valeur_suivi_icp.trim() !== '' || r.commune_icp != null
    )

    if (filledRows.length === 0) {
      toast.info('Saisissez au moins un suivi avant d’enregistrer.')
      return
    }

    for (const r of filledRows) {
      if (!r.date_suivi_icp) {
        toast.error('Veuillez renseigner une date pour chaque ligne.')
        return
      }
      if (
        r.valeur_suivi_icp.trim() === '' ||
        Number.isNaN(Number(r.valeur_suivi_icp))
      ) {
        toast.error('Veuillez saisir une valeur numérique valide pour chaque ligne.')
        return
      }
    }

    try {
      await Promise.all(
        filledRows.map((r) => {
          const payload: SuiviIndicateurCmrProjetPayload = {
            valeur_suivi_icp: Number(r.valeur_suivi_icp),
            date_suivi_icp: r.date_suivi_icp,
            annee_suivi_icp: Number(r.annee_suivi_icp),
            personnel_icp: personnelId,
            commune_icp: r.commune_icp ?? null,
            indicateur_icp: indicateurId,
          }
          if (r.id && !r.isNew) {
            return updateMutation.mutateAsync({ id: r.id, data: payload })
          }
          return createMutation.mutateAsync(payload)
        })
      )
      toast.success('Suivi(s) CMR enregistré(s) avec succès')
    } catch {
      // Les erreurs sont déjà notifiées par les hooks
    }
  }

  const handleDeleteRow = (index: number, row: SuiviRow) => {
    if (row.id && !row.isNew) {
      deleteMutation.mutate(row.id)
      return
    }
    setRows((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[90vh] flex-col sm:max-w-4xl'>
        <DialogHeader>
          <DialogTitle>Suivi de l&apos;indicateur CMR</DialogTitle>
          <DialogDescription>
            {indicateur
              ? `${indicateur.code_ref_ind} — ${indicateur.intitule_ref_ind}`
              : 'Indicateur CMR du projet'}
          </DialogDescription>
        </DialogHeader>

        <div className='flex flex-wrap items-center justify-between gap-2 border-y py-2.5'>
          <div className='flex items-center gap-2 text-xs text-muted-foreground'>
            <span>Cumul suivi :</span>
            <Badge variant='secondary' className='font-mono font-bold'>
              {totalValeur}
            </Badge>
            {indicateur?.cible_cmr && (
              <span>
                / Cible : <strong>{indicateur.cible_cmr}</strong>
              </span>
            )}
          </div>

          <div className='flex items-center gap-2'>
            <Button
              type='button'
              size='sm'
              variant='outline'
              disabled={isSaving}
              onClick={() => setRows((prev) => [...prev, createEmptyRow()])}
            >
              <Plus className='mr-1.5 h-3.5 w-3.5' />
              Ajouter une ligne
            </Button>
            <Button
              type='button'
              size='sm'
              disabled={isSaving}
              onClick={handleSaveAll}
            >
              <Save className='mr-1.5 h-3.5 w-3.5' />
              {isSaving ? 'Enregistrement...' : 'Enregistrer'}
            </Button>
          </div>
        </div>

        <div className='flex-1 overflow-y-auto rounded-lg border'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-32'>Année</TableHead>
                <TableHead>Commune</TableHead>
                <TableHead className='w-40'>Date suivi</TableHead>
                <TableHead className='w-32'>Valeur</TableHead>
                <TableHead className='w-16 text-end'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className='py-8 text-center text-sm text-muted-foreground'
                  >
                    Chargement des suivis...
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((row, index) => (
                  <TableRow key={row.id ?? `new-${index}`}>
                    <TableCell>
                      <Select
                        value={String(row.annee_suivi_icp)}
                        onValueChange={(value) =>
                          setRows((prev) =>
                            prev.map((r, i) =>
                              i === index
                                ? { ...r, annee_suivi_icp: Number(value) }
                                : r
                            )
                          )
                        }
                      >
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Année' />
                        </SelectTrigger>
                        <SelectContent>
                          {projectYears.map((yr) => (
                            <SelectItem key={yr} value={String(yr)}>
                              {yr}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>

                    <TableCell>
                      <Select
                        value={
                          row.commune_icp != null ? String(row.commune_icp) : ''
                        }
                        onValueChange={(value) =>
                          setRows((prev) =>
                            prev.map((r, i) =>
                              i === index
                                ? { ...r, commune_icp: Number(value) }
                                : r
                            )
                          )
                        }
                      >
                        <SelectTrigger className='w-full'>
                          <SelectValue placeholder='Sélectionner une commune' />
                        </SelectTrigger>
                        <SelectContent>
                          {localites.map((loc) => (
                            <SelectItem
                              key={loc.id_loca}
                              value={String(loc.id_loca)}
                            >
                              {loc.intitule_loca || loc.code_loca}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>

                    <TableCell>
                      <Input
                        type='date'
                        value={row.date_suivi_icp}
                        onChange={(e) => {
                          const val = e.target.value
                          setRows((prev) =>
                            prev.map((r, i) =>
                              i === index ? { ...r, date_suivi_icp: val } : r
                            )
                          )
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <Input
                        type='number'
                        step='any'
                        placeholder='0'
                        value={row.valeur_suivi_icp}
                        onChange={(e) => {
                          const val = e.target.value
                          setRows((prev) =>
                            prev.map((r, i) =>
                              i === index ? { ...r, valeur_suivi_icp: val } : r
                            )
                          )
                        }}
                      />
                    </TableCell>

                    <TableCell className='text-end'>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        disabled={isSaving}
                        onClick={() => handleDeleteRow(index, row)}
                        className='text-red-500 hover:bg-red-50 hover:text-red-600'
                      >
                        <Trash2 className='h-4 w-4' />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  )
}
