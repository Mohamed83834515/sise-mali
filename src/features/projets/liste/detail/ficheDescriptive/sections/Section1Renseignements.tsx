import { computeDateFin, formatDateFr } from '@/shared/utils/projetUtils'
import { formatMoneyInt } from '../ficheDescriptiveUtils'

type Props = {
  fiche: FicheDescriptive
  projet: Projet
}

export function Section1Renseignements({ fiche, projet }: Props) {
  const s1 = fiche.section_1_renseignements ?? {}
  const admin = s1.renseignement_administratif ?? {}

  const nomProjet = String(
    s1.projet ?? s1.intitule_projet ?? projet.intitule_projet ?? '—'
  )
  const gestionnaire = String(
    s1.gestionnaire ??
      (typeof projet.structure_projet === 'object' && projet.structure_projet
        ? projet.structure_projet.intutile_ds
        : '—')
  )
  const service = String(s1.service ?? '—')
  const secteur = String(
    s1.secteur ??
      (typeof projet.secteur_projet === 'object' && projet.secteur_projet
        ? projet.secteur_projet.intitule_secteur
        : '—')
  )
  const sousSecteur = String(s1.sous_secteur ?? '—')
  const nature = String(
    s1.nature ??
      (typeof projet.type_projet === 'object' && projet.type_projet
        ? projet.type_projet.nom_type_projet
        : '—')
  )
  const envergure = String(
    s1.envergure ??
      (typeof projet.envergure_projet === 'object' && projet.envergure_projet
        ? projet.envergure_projet.nom_envergure
        : '—')
  )
  const refRnp = String(s1.ref_rnp ?? projet.code_projet ?? '—')
  const duree =
    s1.duree != null
      ? `${s1.duree} ans`
      : `${projet.duree_projet ?? '—'} ${Number(projet.duree_projet) > 1 ? 'ans' : 'an'}`
  const debut = String(
    s1.debut ?? formatDateFr(projet.date_demarrage_projet)
  )
  const fin = String(s1.fin ?? computeDateFin(projet))
  const cout = formatMoneyInt(
    Number(s1.cout ?? projet.budget_projet ?? 0)
  )
  const dateEstimation = String(
    s1.date_estimation ??
      formatDateFr(projet.date_signature_projet)
  )
  const financement = String(
    s1.financement ??
      (typeof projet.etat_financement === 'object' && projet.etat_financement
        ? projet.etat_financement.nom_etat_financement
        : '—')
  )

  return (
    <section className='space-y-2'>
      <h3 className='text-sm font-bold tracking-wide text-slate-900 uppercase'>
        1. RENSEIGNEMENTS SIGNALÉTIQUES
      </h3>

      <div className='grid grid-cols-1 gap-3 lg:grid-cols-12'>
        {/* Bloc gauche : 7 lignes */}
        <div className='lg:col-span-6 overflow-x-auto'>
          <table className='w-full border-collapse border border-slate-300 text-xs'>
            <tbody>
              <tr>
                <td className='w-32 border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Projet
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 font-medium text-slate-900'>
                  {nomProjet}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Gestionnaire
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {gestionnaire}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Service
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {service}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Secteur
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {secteur}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Sous secteur
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {sousSecteur}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Nature
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {nature}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Envergure
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {envergure}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bloc milieu : Réf, Durée, Dates, Coût, Financement */}
        <div className='lg:col-span-3 overflow-x-auto'>
          <table className='w-full border-collapse border border-slate-300 text-xs'>
            <tbody>
              <tr>
                <td className='w-28 border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Ref (RNP)
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 font-medium text-slate-900'>
                  {refRnp}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Durée (AN)
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {duree}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Début
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {debut}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Fin
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {fin}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Coût (M.CFA)
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 font-medium text-slate-900'>
                  {cout}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Date estimation
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {dateEstimation}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Financement
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {financement}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bloc droit : RENSEIGNEMENT ADMINISTRATIF */}
        <div className='lg:col-span-3 overflow-x-auto'>
          <table className='w-full border-collapse border border-slate-300 text-xs'>
            <thead>
              <tr>
                <th
                  colSpan={2}
                  className='border border-slate-300 bg-slate-100 px-2.5 py-1.5 text-center font-bold text-slate-800 uppercase'
                >
                  RENSEIGNEMENT ADMINISTRATIF
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className='w-28 border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Prénom
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {admin.prenom || '—'}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  NOM
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {admin.nom || '—'}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Adresse
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {admin.adresse || '—'}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Fonction
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {admin.fonction || '—'}
                </td>
              </tr>
              <tr>
                <td className='border border-slate-300 bg-slate-50 px-2.5 py-1.5 font-medium text-slate-700'>
                  Obs. et Remarq.
                </td>
                <td className='border border-slate-300 px-2.5 py-1.5 text-slate-900'>
                  {admin.obs_et_remarque || fiche.observation || '—'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
