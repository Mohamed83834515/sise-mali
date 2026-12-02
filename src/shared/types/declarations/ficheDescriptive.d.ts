declare type FicheDescriptiveStatut = 'BROUILLON' | 'VALIDEE' | 'ARCHIVEE'

declare type FicheTypePeriodeResultat = 'REALISE' | 'ESTIMATION' | 'PREVISION'
declare type FicheTypePeriodeDepense = 'CUMULE' | 'REALISE' | 'ESTIMATION' | 'PREVISION'
declare type FicheRubriqueIntrant = 'PERSONNEL' | 'FORMATION' | 'EQUIPEMENT' | 'AUTRE'
declare type FicheCategorieObjectif = 'GENERAL' | 'SPECIFIQUE'
declare type FicheSourceFinancementInterieur =
  | 'EQUIP-INVESTISSEMENT'
  | 'COLLECTIVITE'
  | 'COMMUNAUTE'
  | 'AUTOFINANCEMENT'
  | 'AUTRE'

declare interface FicheFenetreAnnees {
  cumule_date: string
  realise: number
  estimation: number
  previsions: number[]
}

declare interface FicheFinancementRegionItem {
  id?: number
  region: number | null
  region_nom?: string
  est_ensemble_pays: boolean
  pourcentage_financement: number
}

declare interface FicheZoneInterventionItem {
  id?: number
  region: number | null
  cercle: number | null
  commune: number | null
  village: number | null
  precision: string
}

declare interface FicheSection2Zones {
  financements_regions: FicheFinancementRegionItem[]
  zones_intervention: FicheZoneInterventionItem[]
}

declare interface FicheSousPhaseAnneeItem {
  annee: number
  statut: boolean
}

declare interface FicheSousPhaseItem {
  id?: number
  phase: number
  nom_sous_phase: string
  ordre: number
  annees: FicheSousPhaseAnneeItem[]
}

declare interface FicheSection3Calendrier {
  sous_phases: FicheSousPhaseItem[]
}

declare interface FicheResultatValeurItem {
  annee: number
  type_periode: FicheTypePeriodeResultat
  valeur: number
}

declare interface FicheResultatItem {
  id?: number
  specification: string
  unite: string
  niveau_cible: number
  cumule_precedent: number
  ordre: number
  valeurs: FicheResultatValeurItem[]
}

declare interface FicheSection4Resultats {
  resultats: FicheResultatItem[]
}

declare interface FicheMoyenIntrantItem {
  id?: number
  rubrique: FicheRubriqueIntrant
  description: string
}

declare interface FicheActiviteItem {
  id?: number
  description: string
  ordre: number
}

declare interface FicheSection5ActivitesMoyens {
  moyens_intrants: FicheMoyenIntrantItem[]
  activites: FicheActiviteItem[]
}

declare interface FicheObjectifItem {
  id?: number
  categorie: FicheCategorieObjectif
  intitule: string
  ordre: number
}

declare interface FicheSection6Objectifs {
  objectifs: FicheObjectifItem[]
}

declare interface FicheFinancementLigneItem {
  annee: number
  type_periode: FicheTypePeriodeResultat
  ae: number
  cp: number
}

declare interface FicheFinancementExterieurItem {
  id?: number
  bailleur: number | null
  code_accord: string
  date_signature: string
  rna: string
  nature: string
  montant_accord: number
  decaisse_cumule: number
  lignes: FicheFinancementLigneItem[]
}

declare interface FicheSection7FinancementExterieur {
  financements: FicheFinancementExterieurItem[]
}

declare interface FicheFinancementInterieurItem {
  id?: number
  source: FicheSourceFinancementInterieur
  decaisse_cumule: number
  lignes: FicheFinancementLigneItem[]
}

declare interface FicheSection8FinancementInterieur {
  financements: FicheFinancementInterieurItem[]
}

declare interface FicheDepenseLigneItem {
  annee: number
  type_periode: FicheTypePeriodeDepense
  valeur_int: number
  valeur_ext: number
  valeur_totale?: number
}

declare interface FicheDepenseItem {
  id?: number
  nature_depense: string
  lignes: FicheDepenseLigneItem[]
}

declare interface FicheSection9Depenses {
  depenses: FicheDepenseItem[]
}

declare interface FicheSection1Renseignements {
  projet?: string
  intitule_projet?: string
  gestionnaire?: string
  service?: string
  secteur?: string
  sous_secteur?: string
  nature?: string
  envergure?: string
  ref_rnp?: string | number
  duree?: string | number
  debut?: string
  fin?: string
  cout?: number | string
  date_estimation?: string
  financement?: string
  observation?: string
  renseignement_administratif?: {
    prenom?: string
    nom?: string
    adresse?: string
    fonction?: string
    obs_et_remarque?: string
  }
  [key: string]: unknown
}

declare interface FicheDescriptive {
  id: number
  projet: number
  annee: number
  statut: FicheDescriptiveStatut
  observation?: string
  created_at?: string
  updated_at?: string
  fenetre_annees: FicheFenetreAnnees
  section_1_renseignements?: FicheSection1Renseignements
  section_2_zones?: FicheSection2Zones
  section_3_calendrier?: FicheSection3Calendrier
  section_4_resultats?: FicheSection4Resultats
  section_5_activites_moyens?: FicheSection5ActivitesMoyens
  section_6_objectifs?: FicheSection6Objectifs
  section_7_financement_exterieur?: FicheSection7FinancementExterieur
  section_8_financement_interieur?: FicheSection8FinancementInterieur
  section_9_depenses?: FicheSection9Depenses
}
