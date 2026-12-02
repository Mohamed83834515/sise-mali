import { useMemo, useState } from 'react'
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Edit2,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { GenericDeleteDialog } from '@/shared/tables'
import {
  useDeleteSuiviInfrastructure,
  useGetSuivisInfrastructure,
} from '@/shared/api/hooks/admin/suiviInfrastructureHooks'
import { computeDateFin, formatDateFr } from '@/shared/utils/projetUtils'
import { SuiviInfrastructureFormDialog } from './SuiviInfrastructureFormDialog'

type Props = {
  projet: Projet
  infrastructure: Infrastructure
  onBack: () => void
  typesById: Map<number, TypeInfrastructure>
  bureauxById: Map<number, BureauControle>
  entreprisesById: Map<number, EntrepriseTravaux>
  localitesById: Map<number, Localite>
}

function formatDateLong(val: string | null | undefined): string {
  if (!val) return '—'
  const d = new Date(val)
  if (Number.isNaN(d.getTime())) return val
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDurationBetween(
  startStr: string | null | undefined,
  endStr: string | null | undefined
): string {
  if (!startStr || !endStr) return '—'
  const start = new Date(startStr)
  const end = new Date(endStr)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '—'
  const diffDays = Math.max(
    0,
    Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  )
  const months = Math.floor(diffDays / 30)
  const days = diffDays % 30
  if (months >= 12) {
    const years = Math.floor(months / 12)
    const remMonths = months % 12
    return `${years} ${years > 1 ? 'années' : 'année'}${remMonths > 0 ? ` et ${remMonths} mois` : ''}`
  }
  return `${months} mois et ${days} jours`
}

function formatMoney(value: number | null | undefined): string {
  if (value == null || Number.isNaN(Number(value))) return '0 FCFA'
  return (
    new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(Number(value)) + ' FCFA'
  )
}

export function InfrastructureDetailView({
  projet,
  infrastructure,
  onBack,
  bureauxById,
  entreprisesById,
  localitesById,
}: Props) {
  const infraId = infrastructure.id_infrastructure
  const { data: suivis = [], isLoading } = useGetSuivisInfrastructure(infraId)
  const deleteMutation = useDeleteSuiviInfrastructure(infraId)

  const [searchTerm, setSearchTerm] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingSuivi, setEditingSuivi] = useState<SuiviInfrastructure | null>(
    null
  )
  const [suiviToDelete, setSuiviToDelete] =
    useState<SuiviInfrastructure | null>(null)

  const localiteLabel = useMemo(() => {
    const val = infrastructure.localite
    if (typeof val === 'object' && val !== null) {
      return (val as Localite).intitule_loca || (val as any).nom_loca || '—'
    }
    if (typeof val === 'number' && localitesById.has(val)) {
      return localitesById.get(val)!.intitule_loca || '—'
    }
    return '—'
  }, [infrastructure.localite, localitesById])

  const entrepriseLabel = useMemo(() => {
    const val = infrastructure.entreprise_travaux
    if (typeof val === 'object' && val !== null) {
      return val.intitule_entreprise || val.code_entreprise || '—'
    }
    if (typeof val === 'number' && entreprisesById.has(val)) {
      const e = entreprisesById.get(val)!
      return e.intitule_entreprise || e.code_entreprise || '—'
    }
    return '—'
  }, [infrastructure.entreprise_travaux, entreprisesById])

  const bureauLabel = useMemo(() => {
    const val = infrastructure.bureau_controle
    if (typeof val === 'object' && val !== null) {
      return val.intitule_bureau || val.code_bureau || '—'
    }
    if (typeof val === 'number' && bureauxById.has(val)) {
      const b = bureauxById.get(val)!
      return b.intitule_bureau || b.code_bureau || '—'
    }
    return '—'
  }, [infrastructure.bureau_controle, bureauxById])

  const secteurLabel = useMemo(() => {
    const val = infrastructure.secteur
    if (typeof val === 'object' && val !== null) {
      return val.intitule_secteur || val.code_secteur || '—'
    }
    return '—'
  }, [infrastructure.secteur])

  const sousSecteurLabel = useMemo(() => {
    const val = infrastructure.sous_secteur
    if (typeof val === 'object' && val !== null) {
      return val.intitule_secteur || val.code_secteur || '—'
    }
    return '—'
  }, [infrastructure.sous_secteur])

  const filteredSuivis = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return suivis
    return suivis.filter((s) => {
      const text = [
        s.date_suivi_inf,
        s.niveau_avancement_inf,
        s.difficultes_inf,
        String(s.montant_decaisse_inf),
      ]
        .join(' ')
        .toLowerCase()
      return text.includes(q)
    })
  }, [suivis, searchTerm])

  return (
    <div className='space-y-4'>
      {/* Carte fiche signalétique de l'infrastructure */}
      <Card>
        <CardContent className='space-y-4 p-4 sm:p-5'>
          <div className='flex flex-wrap items-center justify-between gap-2 border-b pb-3'>
            <h3 className='text-base font-bold text-slate-900'>
              {infrastructure.nom_infrastructure}{' '}
              <span className='font-mono text-red-600'>
                ({infrastructure.code_infrastructure})
              </span>
            </h3>
            <Button
              type='button'
              size='sm'
              onClick={onBack}
              className='h-8 bg-sky-500 hover:bg-sky-600 text-white'
            >
              <ArrowLeft className='mr-1.5 h-3.5 w-3.5' />
              Retour
            </Button>
          </div>

          <div className='grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3'>
            <div className='flex items-center gap-2'>
              <User className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Maître d&apos;ouvrage :</span>
              <span className='font-semibold text-slate-900'>
                {infrastructure.maitre_ouvrage || '—'}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <MapPin className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Localité :</span>
              <span className='font-semibold text-slate-900'>
                {localiteLabel}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <Building2 className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Entreprise de travaux :</span>
              <span className='font-semibold text-slate-900'>
                {entrepriseLabel}
              </span>
            </div>

            <div className='flex items-center gap-2'>
              <Calendar className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Date début prévue :</span>
              <span className='font-semibold text-amber-600'>
                {formatDateLong(infrastructure.date_debut_prevue)}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <Calendar className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Date fin prévue :</span>
              <span className='font-semibold text-amber-600'>
                {formatDateLong(infrastructure.date_fin_prevue)}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <Clock className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Durée prévue :</span>
              <span className='font-semibold text-red-600'>
                {formatDurationBetween(
                  infrastructure.date_debut_prevue,
                  infrastructure.date_fin_prevue
                )}
              </span>
            </div>

            <div className='flex items-center gap-2'>
              <ShieldCheck className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Bureau de contrôle :</span>
              <span className='font-semibold text-slate-900'>{bureauLabel}</span>
            </div>
            <div className='flex items-center gap-2'>
              <Building2 className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Coût infrastructure :</span>
              <span className='font-semibold text-slate-900'>
                {formatMoney(infrastructure.cout_infrastructure)}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <Clock className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Délai consommé :</span>
              <span className='font-semibold text-amber-600'>
                {infrastructure.delai_consomme ?? 0}
              </span>
            </div>

            <div className='flex items-center gap-2'>
              <Layers className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Secteur :</span>
              <span className='font-semibold text-slate-900'>
                {secteurLabel}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <Layers className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Sous secteur :</span>
              <span className='font-semibold text-slate-900'>
                {sousSecteurLabel}
              </span>
            </div>
            <div className='flex items-center gap-2'>
              <Eye className='h-3.5 w-3.5 shrink-0 text-slate-500' />
              <span className='text-slate-600'>Visibilité :</span>
              <Badge className='bg-emerald-500 text-white hover:bg-emerald-600 text-[10px]'>
                Actif
              </Badge>
            </div>
          </div>

          <div className='space-y-2 border-t pt-3 text-xs'>
            <div className='font-semibold text-slate-700'>
              Information sur le projet :
            </div>
            <div>
              <span className='text-slate-600'>Nom projet : </span>
              <span className='font-bold text-slate-900'>
                {projet.intitule_projet ?? projet.sigle_projet}
              </span>
            </div>
            <div className='grid grid-cols-1 gap-2 sm:grid-cols-3'>
              <div>
                <span className='text-slate-600'>Date début : </span>
                <span className='font-semibold text-amber-600'>
                  {formatDateFr(projet.date_demarrage_projet)}
                </span>
              </div>
              <div>
                <span className='text-slate-600'>Date fin : </span>
                <span className='font-semibold text-amber-600'>
                  {computeDateFin(projet)}
                </span>
              </div>
              <div>
                <span className='text-slate-600'>Durée : </span>
                <span className='font-semibold text-red-600'>
                  {projet.duree_projet}{' '}
                  {Number(projet.duree_projet) > 1 ? 'ans' : 'an'}
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Barre Recherche + Bouton + suivi */}
      <Card>
        <CardContent className='space-y-4 p-4 sm:p-5'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <h4 className='text-sm font-semibold text-slate-800'>
              Suivis de l&apos;infrastructure ({suivis.length})
            </h4>
            <div className='flex items-center gap-2'>
              <div className='relative'>
                <Search className='absolute top-2.5 left-2.5 h-3.5 w-3.5 text-muted-foreground' />
                <Input
                  placeholder='Rechercher...'
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className='h-8 w-48 pl-8 text-xs'
                />
              </div>
              <Button
                type='button'
                size='sm'
                onClick={() => {
                  setEditingSuivi(null)
                  setFormOpen(true)
                }}
                className='h-8 bg-sky-500 hover:bg-sky-600 text-white'
              >
                <Plus className='mr-1 h-3.5 w-3.5' />
                suivi
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className='py-8 text-center text-sm text-muted-foreground'>
              Chargement des suivis...
            </div>
          ) : filteredSuivis.length === 0 ? (
            <div className='rounded-lg border border-sky-300 bg-sky-50/20 px-4 py-8 text-center text-sm font-medium text-slate-700'>
              Vous n&apos;avez pas encore de suivi, vous pouvez également en ajouter un !!
            </div>
          ) : (
            <div className='space-y-3'>
              {filteredSuivis.map((suivi) => {
                const author =
                  typeof suivi.enregistrer_par === 'object' &&
                  suivi.enregistrer_par !== null
                    ? [
                        suivi.enregistrer_par.prenom_perso,
                        suivi.enregistrer_par.nom_perso,
                      ]
                        .filter(Boolean)
                        .join(' ')
                    : null

                return (
                  <div
                    key={suivi.id_suivi_inf}
                    className='rounded-lg border border-slate-200 bg-white p-4 shadow-2xs space-y-3'
                  >
                    <div className='flex flex-wrap items-center justify-between gap-2 border-b pb-2'>
                      <div className='flex flex-wrap items-center gap-2 text-xs'>
                        <Badge variant='outline' className='font-semibold'>
                          {formatDateFr(suivi.date_suivi_inf)}
                        </Badge>
                        <Badge className='bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-50'>
                          Décaissé : {formatMoney(suivi.montant_decaisse_inf)}
                        </Badge>
                        <Badge className='bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-50'>
                          Exéc. financière : {suivi.taux_exec_financiere_inf}%
                        </Badge>
                        <Badge className='bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-50'>
                          Exéc. physique : {suivi.taux_exec_physique_inf}%
                        </Badge>
                        {author && (
                          <span className='text-muted-foreground'>
                            Par : <strong>{author}</strong>
                          </span>
                        )}
                      </div>

                      <div className='flex items-center gap-1'>
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          onClick={() => {
                            setEditingSuivi(suivi)
                            setFormOpen(true)
                          }}
                          className='h-7 w-7 text-sky-600 hover:bg-sky-50'
                          title='Modifier'
                        >
                          <Edit2 className='h-3.5 w-3.5' />
                        </Button>
                        <Button
                          type='button'
                          size='icon'
                          variant='ghost'
                          onClick={() => setSuiviToDelete(suivi)}
                          className='h-7 w-7 text-red-500 hover:bg-red-50'
                          title='Supprimer'
                        >
                          <Trash2 className='h-3.5 w-3.5' />
                        </Button>
                      </div>
                    </div>

                    <div className='grid grid-cols-1 gap-3 text-xs md:grid-cols-2'>
                      <div className='space-y-1'>
                        <div className='font-semibold text-slate-700'>
                          Niveau d&apos;avancement :
                        </div>
                        <div
                          className='prose prose-xs max-w-none rounded bg-slate-50 p-2.5 text-slate-800'
                          dangerouslySetInnerHTML={{
                            __html: suivi.niveau_avancement_inf || '—',
                          }}
                        />
                      </div>
                      <div className='space-y-1'>
                        <div className='font-semibold text-slate-700'>
                          Difficultés :
                        </div>
                        <div
                          className='prose prose-xs max-w-none rounded bg-slate-50 p-2.5 text-slate-800'
                          dangerouslySetInnerHTML={{
                            __html: suivi.difficultes_inf || 'RAS',
                          }}
                        />
                      </div>
                    </div>

                    {suivi.medias && suivi.medias.length > 0 && (
                      <div className='flex flex-wrap gap-2 border-t pt-2'>
                        {suivi.medias.map((m) => (
                          <a
                            key={m.id_media}
                            href={m.fichier}
                            target='_blank'
                            rel='noreferrer'
                            className='inline-flex items-center gap-1.5 rounded border bg-slate-50 px-2.5 py-1 text-xs text-sky-700 hover:bg-sky-50 hover:underline'
                          >
                            {m.type_media === 'IMAGE' ? (
                              <ImageIcon className='h-3.5 w-3.5 text-sky-600' />
                            ) : (
                              <Film className='h-3.5 w-3.5 text-purple-600' />
                            )}
                            <span className='max-w-[180px] truncate'>
                              {m.nom_fichier}
                            </span>
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <SuiviInfrastructureFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        projet={projet}
        infrastructure={infrastructure}
        suivi={editingSuivi}
      />

      <GenericDeleteDialog<SuiviInfrastructure>
        open={Boolean(suiviToDelete)}
        onOpenChange={(isOpen) => !isOpen && setSuiviToDelete(null)}
        currentRow={suiviToDelete}
        entityName='ce suivi'
        getEntityLabel={(row) => formatDateFr(row.date_suivi_inf)}
        onDelete={(row) => {
          deleteMutation.mutate(row.id_suivi_inf, {
            onSuccess: () => setSuiviToDelete(null),
          })
        }}
      />
    </div>
  )
}
