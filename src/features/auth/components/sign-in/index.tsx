import { useSearch } from '@tanstack/react-router'
import { AuthLayout } from '../auth-layout'
import { UserAuthForm } from './components/user-auth-form'
import { AuthMaliHero } from '../components/auth-mali-hero'
import { MaliFlag } from '@/components/others/mali-flag'
import logoMali from '@/assets/images/logo-mali.png'

export function SignIn() {
  const { redirect } = useSearch({ from: '/(auth)/sign-in' })

  return (
    <AuthLayout>
      <div className='flex min-h-svh w-full overflow-hidden'>
        {/* ── Panneau gauche – Diaporama des photos du secteur ── */}
        <AuthMaliHero />

        {/* ── Panneau droit – formulaire de connexion ── */}
        <div className='flex-1 flex flex-col items-center justify-center bg-white px-6 py-8 lg:px-16'>
          <div className='w-full max-w-sm space-y-6'>
            {/* ── Infos institutionnelles au-dessus du formulaire ── */}
            <div className='flex items-start justify-between gap-3 border-b border-zinc-100 pb-4'>
              <div className='flex items-center gap-3'>
                <div className='flex size-11 shrink-0 items-center justify-center rounded-full bg-white p-0.5 shadow-xs ring-1 ring-emerald-600/25'>
                  <img
                    src={logoMali}
                    alt='Armoiries de la République du Mali'
                    className='size-full object-contain rounded-full'
                  />
                </div>
                <div>
                  <div className='text-xs font-bold tracking-wider text-emerald-800 uppercase leading-tight'>
                    RÉPUBLIQUE DU MALI
                  </div>
                  <div className='text-[10px] tracking-wide text-zinc-600 font-medium'>
                    Un Peuple — Un But — Une Foi
                  </div>
                  <div className='text-[10px] text-zinc-500 leading-snug mt-0.5'>
                    Ministère de l'Environnement, de l'Assainissement et du Développement Durable
                  </div>
                </div>
              </div>

              <div className='flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800'>
                <MaliFlag width={16} height={10} className='rounded-xs' />
                <span>CPS/SEEUDE</span>
              </div>
            </div>

            {/* En-tête */}
            <div className='space-y-1.5'>
              <h1 className='text-2xl font-bold tracking-tight text-zinc-900'>
                Connectez-vous à votre compte
              </h1>
              <p className='text-xs text-zinc-500 leading-relaxed'>
                Système de suivi évaluation des politiques, stratégies, plans, programmes et projets du Secteur Eau, Environnement, Urbanisme et Domaines de l’Etat
              </p>
            </div>

            {/* Formulaire d'authentification */}
            <UserAuthForm redirectTo={redirect} />

            {/* CGU */}
            <p className='text-center text-xs text-zinc-400'>
              En vous connectant, vous acceptez nos{' '}
              <a href='/terms' className='underline underline-offset-2 hover:text-zinc-700'>
                Conditions d'utilisation
              </a>{' '}
              et notre{' '}
              <a href='/privacy' className='underline underline-offset-2 hover:text-zinc-700'>
                Politique de confidentialité
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
