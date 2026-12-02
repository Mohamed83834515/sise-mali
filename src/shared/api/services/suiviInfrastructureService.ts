import { apiClient } from '@/shared/api'
import { normalizeApiList } from './apiListUtils'

export const suiviInfrastructureService = {
  async getByInfrastructure(
    infrastructureId: number
  ): Promise<SuiviInfrastructure[]> {
    const res = await apiClient.request<SuiviInfrastructure[]>(
      `/infrastructures/${infrastructureId}/suivis/`
    )
    return normalizeApiList<SuiviInfrastructure>(res)
  },

  async getById(id: number): Promise<SuiviInfrastructure> {
    return await apiClient.request<SuiviInfrastructure>(
      `/suivis-infrastructures/${id}/`
    )
  },

  async createForInfrastructure(
    infrastructureId: number,
    formData: FormData
  ): Promise<SuiviInfrastructure> {
    return await apiClient.request<SuiviInfrastructure>(
      `/infrastructures/${infrastructureId}/suivis/`,
      {
        method: 'POST',
        data: formData,
      }
    )
  },

  async update(id: number, formData: FormData): Promise<SuiviInfrastructure> {
    return await apiClient.request<SuiviInfrastructure>(
      `/suivis-infrastructures/${id}/`,
      {
        method: 'PATCH',
        data: formData,
      }
    )
  },

  async delete(id: number): Promise<void> {
    await apiClient.request<void>(`/suivis-infrastructures/${id}/`, {
      method: 'DELETE',
    })
  },

  async deleteMedia(idMedia: number): Promise<void> {
    await apiClient.request<void>(
      `/medias-suivis-infrastructures/${idMedia}/`,
      {
        method: 'DELETE',
      }
    )
  },
}
