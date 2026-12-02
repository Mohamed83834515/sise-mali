import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { getApiErrorMessage } from '@/lib/api-error-message'
import { suiviInfrastructureService } from '@/shared/api/services/suiviInfrastructureService'

export const suiviInfrastructureQueryKeys = {
  all: ['suivis-infrastructures'] as const,
  byInfrastructure: (infrastructureId: number) =>
    [...suiviInfrastructureQueryKeys.all, 'infra', infrastructureId] as const,
  detail: (id: number) =>
    [...suiviInfrastructureQueryKeys.all, 'detail', id] as const,
}

export function useGetSuivisInfrastructure(
  infrastructureId: number,
  enabled = true
) {
  return useQuery({
    queryKey: suiviInfrastructureQueryKeys.byInfrastructure(infrastructureId),
    queryFn: () =>
      suiviInfrastructureService.getByInfrastructure(infrastructureId),
    enabled:
      enabled && Number.isFinite(infrastructureId) && infrastructureId > 0,
  })
}

export function useCreateSuiviInfrastructure(infrastructureId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (formData: FormData) =>
      suiviInfrastructureService.createForInfrastructure(
        infrastructureId,
        formData
      ),
    onSuccess: () => {
      toast.success('Suivi enregistré avec succès')
      queryClient.invalidateQueries({
        queryKey:
          suiviInfrastructureQueryKeys.byInfrastructure(infrastructureId),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, "Erreur lors de l'enregistrement du suivi")
      )
    },
  })
}

export function useUpdateSuiviInfrastructure(infrastructureId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      suiviInfrastructureService.update(id, formData),
    onSuccess: () => {
      toast.success('Suivi mis à jour avec succès')
      queryClient.invalidateQueries({
        queryKey:
          suiviInfrastructureQueryKeys.byInfrastructure(infrastructureId),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la mise à jour du suivi')
      )
    },
  })
}

export function useDeleteSuiviInfrastructure(infrastructureId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => suiviInfrastructureService.delete(id),
    onSuccess: () => {
      toast.success('Suivi supprimé')
      queryClient.invalidateQueries({
        queryKey:
          suiviInfrastructureQueryKeys.byInfrastructure(infrastructureId),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la suppression du suivi')
      )
    },
  })
}

export function useDeleteSuiviInfrastructureMedia(infrastructureId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (idMedia: number) =>
      suiviInfrastructureService.deleteMedia(idMedia),
    onSuccess: () => {
      toast.success('Média supprimé')
      queryClient.invalidateQueries({
        queryKey:
          suiviInfrastructureQueryKeys.byInfrastructure(infrastructureId),
      })
    },
    onError: (err) => {
      toast.error(
        getApiErrorMessage(err, 'Erreur lors de la suppression du média')
      )
    },
  })
}
