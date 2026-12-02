import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/lib/api-error-message'
import { ficheDescriptiveService } from '@/shared/api/services/ficheDescriptiveService'

export const ficheDescriptiveQueryKeys = {
  all: ['fiches-descriptives'] as const,
  byProjet: (projetId: number) =>
    [...ficheDescriptiveQueryKeys.all, 'projet', projetId] as const,
  detail: (id: number | null) =>
    [...ficheDescriptiveQueryKeys.all, 'detail', id] as const,
}

export function useGetFichesDescriptives(
  projetId: number,
  options?: { enabled?: boolean }
) {
  return useQuery({
    queryKey: ficheDescriptiveQueryKeys.byProjet(projetId),
    queryFn: () => ficheDescriptiveService.listByProjet(projetId),
    enabled:
      (options?.enabled ?? true) && Number.isFinite(projetId) && projetId > 0,
  })
}

export function useGetFicheDescriptive(id: number | null) {
  return useQuery({
    queryKey: ficheDescriptiveQueryKeys.detail(id),
    queryFn: () => ficheDescriptiveService.getById(id!),
    enabled: id != null && id > 0,
  })
}

export function useCreateFicheDescriptive(projetId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: {
      projet: number
      annee: number
      observation?: string
    }) => ficheDescriptiveService.create(data),
    onSuccess: (created) => {
      toast.success(`Fiche descriptive ${created.annee} créée`)
      queryClient.invalidateQueries({
        queryKey: ficheDescriptiveQueryKeys.byProjet(projetId),
      })
      queryClient.setQueryData(
        ficheDescriptiveQueryKeys.detail(created.id),
        created
      )
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la création de la fiche')
      )
    },
  })
}

export function usePatchFicheDescriptive(projetId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number
      data: { statut?: FicheDescriptiveStatut; observation?: string }
    }) => ficheDescriptiveService.patch(id, data),
    onSuccess: (updated) => {
      toast.success('Fiche descriptive mise à jour')
      queryClient.invalidateQueries({
        queryKey: ficheDescriptiveQueryKeys.byProjet(projetId),
      })
      queryClient.invalidateQueries({
        queryKey: ficheDescriptiveQueryKeys.detail(updated.id),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la mise à jour de la fiche')
      )
    },
  })
}

export function useReconduireFicheDescriptive(projetId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, annee_cible }: { id: number; annee_cible?: number }) =>
      ficheDescriptiveService.reconduire(id, annee_cible),
    onSuccess: (created) => {
      toast.success(`Fiche reconduite vers ${created.annee}`)
      queryClient.invalidateQueries({
        queryKey: ficheDescriptiveQueryKeys.byProjet(projetId),
      })
      queryClient.setQueryData(
        ficheDescriptiveQueryKeys.detail(created.id),
        created
      )
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la reconduction de la fiche')
      )
    },
  })
}

function useSectionMutation<TPayload>(
  projetId: number,
  ficheId: number | null,
  mutationFn: (id: number, data: TPayload) => Promise<unknown>,
  successMessage: string
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: TPayload) => {
      if (!ficheId) throw new Error('Aucune fiche sélectionnée')
      return mutationFn(ficheId, data)
    },
    onSuccess: () => {
      toast.success(successMessage)
      queryClient.invalidateQueries({
        queryKey: ficheDescriptiveQueryKeys.detail(ficheId),
      })
      queryClient.invalidateQueries({
        queryKey: ficheDescriptiveQueryKeys.byProjet(projetId),
      })
    },
    onError: (err) => {
      toast.error(getApiErrorMessage(err, 'Erreur lors de la sauvegarde'))
    },
  })
}

export function useSaveFicheZones(projetId: number, ficheId: number | null) {
  return useSectionMutation<FicheSection2Zones>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateZones,
    'Section 2 (Localisation & Financement) enregistrée'
  )
}

export function useSaveFicheCalendrier(
  projetId: number,
  ficheId: number | null
) {
  return useSectionMutation<FicheSection3Calendrier>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateCalendrier,
    "Section 3 (Calendrier d'avancement) enregistrée"
  )
}

export function useSaveFicheResultats(
  projetId: number,
  ficheId: number | null
) {
  return useSectionMutation<FicheSection4Resultats>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateResultats,
    'Section 4 (Résultats attendus/atteints) enregistrée'
  )
}

export function useSaveFicheActivitesMoyens(
  projetId: number,
  ficheId: number | null
) {
  return useSectionMutation<FicheSection5ActivitesMoyens>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateActivitesMoyens,
    'Section 5 (Activités & Moyens/Intrants) enregistrée'
  )
}

export function useSaveFicheObjectifs(
  projetId: number,
  ficheId: number | null
) {
  return useSectionMutation<FicheSection6Objectifs>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateObjectifs,
    'Section 6 (Objectifs) enregistrée'
  )
}

export function useSaveFicheFinancementExterieur(
  projetId: number,
  ficheId: number | null
) {
  return useSectionMutation<FicheSection7FinancementExterieur>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateFinancementExterieur,
    'Section 7 (Financement extérieur) enregistrée'
  )
}

export function useSaveFicheFinancementInterieur(
  projetId: number,
  ficheId: number | null
) {
  return useSectionMutation<FicheSection8FinancementInterieur>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateFinancementInterieur,
    'Section 8 (Financement intérieur) enregistrée'
  )
}

export function useSaveFicheDepenses(projetId: number, ficheId: number | null) {
  return useSectionMutation<FicheSection9Depenses>(
    projetId,
    ficheId,
    ficheDescriptiveService.updateDepenses,
    'Section 9 (Dépenses totales) enregistrée'
  )
}
