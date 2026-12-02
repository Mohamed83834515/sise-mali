import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/lib/api-error-message'
import { suiviIndicateurCmrProjetService } from '@/shared/api/services/suiviIndicateurCmrProjetService'

export const suiviIndicateurCmrProjetQueryKeys = {
  all: ['suivis-indicateurs-cmr-projets'] as const,
  byIndicateur: (indicateurId: number) =>
    [...suiviIndicateurCmrProjetQueryKeys.all, 'indicateur', indicateurId] as const,
}

export function useGetSuivisIndicateurCmrProjet(
  indicateurId: number,
  enabled = true
) {
  return useQuery({
    queryKey: suiviIndicateurCmrProjetQueryKeys.byIndicateur(indicateurId),
    queryFn: () => suiviIndicateurCmrProjetService.getByIndicateur(indicateurId),
    enabled: enabled && Number.isFinite(indicateurId) && indicateurId > 0,
  })
}

export function useCreateSuiviIndicateurCmrProjet(indicateurId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: SuiviIndicateurCmrProjetPayload) =>
      suiviIndicateurCmrProjetService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: suiviIndicateurCmrProjetQueryKeys.byIndicateur(indicateurId),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la création du suivi')
      )
    },
  })
}

export function useUpdateSuiviIndicateurCmrProjet(indicateurId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number
      data: Partial<SuiviIndicateurCmrProjetPayload>
    }) => suiviIndicateurCmrProjetService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: suiviIndicateurCmrProjetQueryKeys.byIndicateur(indicateurId),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la mise à jour du suivi')
      )
    },
  })
}

export function useDeleteSuiviIndicateurCmrProjet(indicateurId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => suiviIndicateurCmrProjetService.delete(id),
    onSuccess: () => {
      toast.success('Suivi supprimé')
      queryClient.invalidateQueries({
        queryKey: suiviIndicateurCmrProjetQueryKeys.byIndicateur(indicateurId),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la suppression du suivi')
      )
    },
  })
}
