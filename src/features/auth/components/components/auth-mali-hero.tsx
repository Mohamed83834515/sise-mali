import { useEffect, useState } from 'react'
import logoMali from '@/assets/images/logo-mali.png'
import { MaliFlag } from '@/components/others/mali-flag'
import { cn } from '@/lib/utils'

import slideUrbanisme from '@/assets/images/auth-slides/slide-urbanisme.png'
import slideEau from '@/assets/images/auth-slides/slide-eau.png'
import slideEnvironnement from '@/assets/images/auth-slides/slide-environnement.png'
import slideDomaines from '@/assets/images/auth-slides/slide-domaines.png'
import slideTerres from '@/assets/images/auth-slides/slide-terres.png'

interface SlideItem {
  title: string
  subtitle: string
  badge: string
  image: string
}

const SLIDES: SlideItem[] = [
  {
    title: 'Urbanisme & Habitat',
    subtitle:
      "Planification urbaine durable et développement d'infrastructures modernes pour des villes résilientes",
    badge: 'Urbanisme & Habitat',
    image: slideUrbanisme,
  },
  {
    title: 'Eau & Assainissement',
    subtitle:
      "Accès universel à l'eau potable, préservation des ressources hydrauliques et infrastructures d'assainissement durable",
    badge: 'Eau & Assainissement',
    image: slideEau,
  },
  {
    title: 'Environnement & Climat',
    subtitle:
      'Restauration des terres dégradées, préservation de la biodiversité et gestion durable des écosystèmes',
    badge: 'Environnement & Forêts',
    image: slideEnvironnement,
  },
  {
    title: "Domaines de l'État & Foncier",
    subtitle:
      'Gouvernance foncière responsable, sécurisation du domaine public et aménagement concerté du territoire',
    badge: 'Domaines & Foncier',
    image: slideDomaines,
  },
  {
    title: 'Restauration des Terres',
    subtitle:
      'Gestion durable des ressources naturelles et amélioration des conditions de vie des communautés (PRTD-Mali)',
    badge: 'PRTD-Mali',
    image: slideTerres,
  },
]

export function AuthMaliHero() {
  const [currentSlide, setCurrentSlide] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className='relative hidden w-full lg:w-[58%] xl:w-[62%] flex-col justify-between overflow-hidden lg:flex select-none min-h-svh bg-zinc-950'>
      {/* ── Slides d'arrière-plan avec transition fluide en fondu ── */}
      {SLIDES.map((slide, index) => (
        <div
          key={index}
          className={cn(
            'absolute inset-0 bg-cover bg-center transition-all duration-1000 ease-in-out',
            index === currentSlide
              ? 'opacity-100 scale-100 z-0'
              : 'opacity-0 scale-105 pointer-events-none'
          )}
          style={{ backgroundImage: `url(${slide.image})` }}
        />
      ))}

      {/* ── Voile dégradé sombre pour assurer une lisibilité parfaite ── */}
      <div className='absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/35 z-1' />

      {/* ── En-tête institutionnel Mali ── */}
      <div className='relative z-10 flex items-start justify-between p-8 lg:p-10 pb-0'>
        <div className='flex items-center gap-3.5'>
          <div className='flex size-14 shrink-0 items-center justify-center rounded-full bg-white p-1 shadow-lg ring-2 ring-emerald-500/40'>
            <img
              src={logoMali}
              alt='Armoiries de la République du Mali'
              className='size-full object-contain'
            />
          </div>
          <div>
            <div className='text-xs font-bold tracking-widest text-emerald-400 uppercase'>
              RÉPUBLIQUE DU MALI
            </div>
            <div className='text-[10px] tracking-wider text-white/80 font-medium'>
              Un Peuple — Un But — Une Foi
            </div>
            <div className='text-[10px] text-emerald-200/90 line-clamp-1 max-w-sm mt-0.5'>
              Ministère de l'Environnement, de l'Assainissement et du Développement Durable
            </div>
          </div>
        </div>

        <div className='flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md shadow-sm'>
          <MaliFlag width={18} height={12} className='rounded-xs' />
          <span>CPS/SEEUDE</span>
        </div>
      </div>

      {/* ── Contenu du slide actif : Titre & Sous-titre ── */}
      <div className='relative z-10 flex flex-1 flex-col justify-center px-8 lg:px-14 py-8 max-w-2xl'>
        {/* Badge du secteur */}
        <div className='inline-flex items-center gap-2 self-start rounded-full bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white mb-4 border border-white/20 shadow-sm'>
          <span className='size-1.5 rounded-full bg-emerald-400 animate-pulse' />
          {SLIDES[currentSlide].badge}
        </div>

        {/* Titre du slide (style sérif/élégant comme l'ancien système) */}
        <h2 className='text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white tracking-tight drop-shadow-lg leading-tight transition-all duration-700'>
          {SLIDES[currentSlide].title}
        </h2>

        {/* Description du slide */}
        <p className='text-sm sm:text-base lg:text-lg font-light text-white/95 mt-4 leading-relaxed drop-shadow max-w-xl transition-all duration-700'>
          {SLIDES[currentSlide].subtitle}
        </p>
      </div>

      {/* ── Pagination à points (comme sur l'ancien système) & Pied de page ── */}
      <div className='relative z-10 px-8 lg:px-10 pb-8'>
        {/* Indicateurs / Dots */}
        <div className='flex items-center justify-center gap-2.5 mb-6'>
          {SLIDES.map((_, idx) => (
            <button
              key={idx}
              type='button'
              onClick={() => setCurrentSlide(idx)}
              className={cn(
                'transition-all duration-300 rounded-full cursor-pointer focus:outline-none',
                idx === currentSlide
                  ? 'w-7 h-2.5 bg-white shadow-md'
                  : 'w-2.5 h-2.5 bg-white/50 hover:bg-white/80'
              )}
              aria-label={`Aller au slide ${idx + 1}`}
            />
          ))}
        </div>

        {/* Note de pied de page */}
        <div className='flex items-center justify-between border-t border-white/15 pt-4 text-xs text-white/60'>
          <span>© {new Date().getFullYear()} SISE CPS/SEEUDE • PRTD-Mali</span>
          <span className='flex items-center gap-1.5 text-emerald-300 font-medium'>
            <span className='size-2 rounded-full bg-emerald-400 animate-pulse' />
            Portail officiel sécurisé
          </span>
        </div>
      </div>
    </div>
  )
}
