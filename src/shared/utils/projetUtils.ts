export function computeDateCloture(
  projet: Pick<Projet, 'date_demarrage_projet' | 'duree_projet'>
): Date | null {
  if (!projet.date_demarrage_projet) return null
  const start = new Date(projet.date_demarrage_projet)
  if (Number.isNaN(start.getTime())) return null
  const end = new Date(start)
  end.setFullYear(end.getFullYear() + (projet.duree_projet || 0))
  return end
}

export function computeDateClotureIso(
  projet: Pick<Projet, 'date_demarrage_projet' | 'duree_projet'>
): string {
  const end = computeDateCloture(projet)
  return end ? end.toISOString().split('T')[0] : ''
}

export function formatDateFr(value: string | undefined): string {
  if (!value) return '—'
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString('fr-FR')
}

export function computeDateFin(projet: Projet): string {
  const end = computeDateCloture(projet)
  return end ? end.toLocaleDateString('fr-FR') : '—'
}

export function computeDureeConsommee(projet: Projet) {
  const start = projet.date_demarrage_projet
    ? new Date(projet.date_demarrage_projet)
    : new Date()
  const now = new Date()
  const elapsedMs = Math.max(0, now.getTime() - start.getTime())
  const elapsedMonths = Math.round(elapsedMs / (1000 * 60 * 60 * 24 * 30.44))
  const totalMonths = (projet.duree_projet || 1) * 12
  const percent = Math.min(100, Math.round((elapsedMonths / totalMonths) * 100))
  return { elapsedMonths, totalMonths, percent }
}

export function resolveProgrammeProjetId(
  ref: Programme | number | undefined | null,
): number | undefined {
  if (ref == null) return undefined
  if (typeof ref === 'number' && Number.isFinite(ref)) return ref
  if (typeof ref === 'object' && 'id_programme' in ref) {
    const id = Number((ref as unknown as Record<string, unknown>).id_programme)
    return Number.isFinite(id) ? id : undefined
  }
  return undefined
}

/** Filtre les projets du programme actif (sélecteur Projet en en-tête). */
export function projetBelongsToProgramme(
  projet: Projet,
  idProgramme: number | undefined,
): boolean {
  if (idProgramme == null) return false
  return resolveProgrammeProjetId(projet.programme_projet) === idProgramme
}

