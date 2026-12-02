import { apiClient } from '@/shared/api'
import { normalizeApiList } from './apiListUtils'

const ENDPOINT = '/suivis-indicateurs-cmr-projets/'

function toDateInput(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value.slice(0, 10)
  return parsed.toISOString().split('T')[0]
}

function resolveId(raw: unknown, key: string): number | null {
  if (raw == null) return null
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw
  if (typeof raw === 'string' && raw.trim() !== '') {
    const num = Number(raw)
    return Number.isFinite(num) ? num : null
  }
  if (typeof raw === 'object' && key in (raw as Record<string, unknown>)) {
    const val = Number((raw as Record<string, unknown>)[key])
    return Number.isFinite(val) ? val : null
  }
  return null
}

export function mapSuiviIndicateurCmrProjetFromApi(
  raw: Record<string, unknown>
): SuiviIndicateurCmrProjet {
  const dateStr = toDateInput(raw.date_suivi_icp)
  const anneeRaw =
    raw.annee_suivi_icp != null
      ? Number(raw.annee_suivi_icp)
      : dateStr
        ? Number(dateStr.slice(0, 4))
        : null

  return {
    id_suivi_icp: Number(raw.id_suivi_icp ?? raw.id ?? 0),
    valeur_suivi_icp: Number(raw.valeur_suivi_icp ?? 0),
    date_suivi_icp: dateStr,
    annee_suivi_icp: Number.isFinite(anneeRaw) ? anneeRaw : null,
    personnel_icp:
      resolveId(raw.personnel_icp, 'n_personnel') ??
      resolveId(raw.personnel_icp, 'id'),
    commune_icp:
      resolveId(raw.commune_icp, 'id_loca') ??
      resolveId(raw.commune_icp, 'id'),
    indicateur_icp:
      resolveId(raw.indicateur_icp, 'id_ref_ind_cmr') ??
      resolveId(raw.indicateur_icp, 'id') ??
      0,
  }
}

export const suiviIndicateurCmrProjetService = {
  async getByIndicateur(
    indicateurId: number
  ): Promise<SuiviIndicateurCmrProjet[]> {
    const res = await apiClient.request<Record<string, unknown>[]>(
      `${ENDPOINT}?indicateur_icp=${indicateurId}`
    )
    return normalizeApiList<Record<string, unknown>>(res)
      .map(mapSuiviIndicateurCmrProjetFromApi)
      .filter((item) => item.indicateur_icp === indicateurId)
  },

  async create(
    data: SuiviIndicateurCmrProjetPayload
  ): Promise<SuiviIndicateurCmrProjet> {
    const res = await apiClient.request<Record<string, unknown>>(ENDPOINT, {
      method: 'POST',
      data,
    })
    return mapSuiviIndicateurCmrProjetFromApi(res)
  },

  async update(
    id: number,
    data: Partial<SuiviIndicateurCmrProjetPayload>
  ): Promise<SuiviIndicateurCmrProjet> {
    const res = await apiClient.request<Record<string, unknown>>(
      `${ENDPOINT}${id}/`,
      {
        method: 'PUT',
        data,
      }
    )
    return mapSuiviIndicateurCmrProjetFromApi(res)
  },

  async delete(id: number): Promise<void> {
    await apiClient.request<void>(`${ENDPOINT}${id}/`, {
      method: 'DELETE',
    })
  },
}
