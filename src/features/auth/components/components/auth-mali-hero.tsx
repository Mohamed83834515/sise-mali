import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

import slideUrbanisme from '@/assets/images/auth-slides/slide-urbanisme.png'
import slideEau from '@/assets/images/auth-slides/slide-eau.png'
import slideDomaines from '@/assets/images/auth-slides/slide-domaines.png'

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
    title: 'Eau & Environnement',
    subtitle:
      "Gestion intégrée des ressources en eau et protection de l'environnement pour un développement durable",
    badge: 'Eau & Environnement',
    image: slideEau,
  },
  {
    title: "Domaines de l'État",
    subtitle:
      'Gestion optimale du patrimoine foncier et des domaines publics pour un aménagement territorial équilibré',
    badge: "Domaines de l'État",
    image: slideDomaines,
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
