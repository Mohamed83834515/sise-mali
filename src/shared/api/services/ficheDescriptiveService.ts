import { apiClient } from '@/shared/api'
import { normalizeApiList } from './apiListUtils'

const BASE_URL = '/fiches-descriptives/'

export const ficheDescriptiveService = {
  async listByProjet(projetId: number): Promise<FicheDescriptive[]> {
    const res = await apiClient.request<FicheDescriptive[]>(
      `${BASE_URL}?projet=${projetId}`
    )
    return normalizeApiList<FicheDescriptive>(res)
  },

  async getById(id: number): Promise<FicheDescriptive> {
    return await apiClient.request<FicheDescriptive>(`${BASE_URL}${id}/`)
  },

  async create(data: {
    projet: number
    annee: number
    observation?: string
  }): Promise<FicheDescriptive> {
    return await apiClient.request<FicheDescriptive>(BASE_URL, {
      method: 'POST',
      data,
    })
  },

  async patch(
    id: number,
    data: { statut?: FicheDescriptiveStatut; observation?: string }
  ): Promise<FicheDescriptive> {
    return await apiClient.request<FicheDescriptive>(`${BASE_URL}${id}/`, {
      method: 'PATCH',
      data,
    })
  },

  async reconduire(id: number, annee_cible?: number): Promise<FicheDescriptive> {
    return await apiClient.request<FicheDescriptive>(
      `${BASE_URL}${id}/reconduire/`,
      {
        method: 'POST',
        data: annee_cible ? { annee_cible } : {},
      }
    )
  },

  async updateZones(
    id: number,
    data: FicheSection2Zones
  ): Promise<FicheSection2Zones> {
    return await apiClient.request<FicheSection2Zones>(
      `${BASE_URL}${id}/zones/`,
      {
        method: 'PUT',
        data,
      }
    )
  },

  async updateCalendrier(
    id: number,
    data: FicheSection3Calendrier
  ): Promise<FicheSection3Calendrier> {
    return await apiClient.request<FicheSection3Calendrier>(
      `${BASE_URL}${id}/calendrier/`,
      {
        method: 'PUT',
        data,
      }
    )
  },

  async updateResultats(
    id: number,
    data: FicheSection4Resultats
  ): Promise<FicheSection4Resultats> {
    return await apiClient.request<FicheSection4Resultats>(
      `${BASE_URL}${id}/resultats/`,
      {
        method: 'PUT',
        data,
      }
    )
  },

  async updateActivitesMoyens(
    id: number,
    data: FicheSection5ActivitesMoyens
  ): Promise<FicheSection5ActivitesMoyens> {
    return await apiClient.request<FicheSection5ActivitesMoyens>(
      `${BASE_URL}${id}/activites-moyens/`,
      {
        method: 'PUT',
        data,
      }
    )
  },

  async updateObjectifs(
    id: number,
    data: FicheSection6Objectifs
  ): Promise<FicheSection6Objectifs> {
    return await apiClient.request<FicheSection6Objectifs>(
      `${BASE_URL}${id}/objectifs/`,
      {
        method: 'PUT',
        data,
      }
    )
  },

  async updateFinancementExterieur(
    id: number,
    data: FicheSection7FinancementExterieur
  ): Promise<FicheSection7FinancementExterieur> {
    return await apiClient.request<FicheSection7FinancementExterieur>(
      `${BASE_URL}${id}/financement-exterieur/`,
      {
        method: 'PUT',
        data,
      }
    )
  },

  async updateFinancementInterieur(
    id: number,
    data: FicheSection8FinancementInterieur
  ): Promise<FicheSection8FinancementInterieur> {
    return await apiClient.request<FicheSection8FinancementInterieur>(
      `${BASE_URL}${id}/financement-interieur/`,
      {
        method: 'PUT',
        data,
      }
    )
  },

  async updateDepenses(
    id: number,
    data: FicheSection9Depenses
  ): Promise<FicheSection9Depenses> {
    return await apiClient.request<FicheSection9Depenses>(
      `${BASE_URL}${id}/depenses/`,
      {
        method: 'PUT',
        data,
      }
    )
  },
}
