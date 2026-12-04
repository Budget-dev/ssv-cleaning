import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Leaf,
  ShieldCheck,
  Sparkles,
  Pause,
  Play,
} from 'lucide-react';
import { HERO_BANNERS, type HeroBannerSlide } from '../data/services';
import { CleaningOrb3D } from './CleaningOrb3D';

interface ServiceBannerCarouselProps {
  variant: 'desktop' | 'mobile';
  onSelectService: (serviceId: string) => void;
  onQuickQuote?: () => void;
}

const AUTO_INTERVAL_MS = 4800;

export function ServiceBannerCarousel({
  variant,
  onSelectService,
  onQuickQuote,
}: ServiceBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const currentSlide: HeroBannerSlide = HERO_BANNERS[activeIndex];

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((prev) => (prev + 1) % HERO_BANNERS.length);
    }, AUTO_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const goToSlide = (index: number) => {
    const normalized = (index + HERO_BANNERS.length) % HERO_BANNERS.length;
    setDirection(normalized >= activeIndex ? 1 : -1);
    setActiveIndex(normalized);
  };

  if (variant === 'mobile') {
    return (
      <div
        className="relative"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="relative overflow-hidden rounded-[24px] shadow-[0_14px_34px_rgba(31,51,27,0.16)] bg-[#3A5A32]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={currentSlide.id}
              custom={direction}
              initial={{ opacity: 0, x: direction > 0 ? 48 : -48 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction > 0 ? -48 : 48 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(_, info) => {
                if (info.offset.x < -45) goToSlide(activeIndex + 1);
                if (info.offset.x > 45) goToSlide(activeIndex - 1);
              }}
              className="relative min-h-[196px] w-full cursor-grab active:cursor-grabbing overflow-hidden"
            >
              {/* Background generated photo */}
              <img
                src={currentSlide.image}
                alt={currentSlide.headlineTop}
                className="absolute inset-0 h-full w-full object-cover object-center scale-[1.03]"
              />

              {/* Crisp SSV navy/sky gradient scrim on the left for text readability */}
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(100deg, #1F331B 0%, rgba(31,51,27,0.92) 46%, rgba(31,51,27,0.22) 78%, rgba(31,51,27,0.05) 100%)`,
                }}
              />

              {/* Subtle 3D Three.js orb accent in top-right */}
              <div className="absolute -right-3 -top-3 opacity-85">
                <CleaningOrb3D accentHex={currentSlide.accentHex} size={74} />
              </div>

              <div className="relative z-10 flex flex-col justify-between p-4 pr-24 min-h-[196px]">
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${currentSlide.badgeBg} px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm border border-white/20`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {currentSlide.badge}
                  </span>

                  <h3 className="mt-2.5 text-[18px] leading-[1.15] font-extrabold text-white tracking-tight">
                    {currentSlide.headlineTop}
                    <span className="block text-[#C7D3B5]">{currentSlide.headlineAccent}</span>
                  </h3>

                  <p className="mt-1 text-[11px] font-medium text-[#E7EFE0]/90 line-clamp-2 max-w-[195px]">
                    {currentSlide.promoTag} • Verified Crew
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectService(currentSlide.serviceId)}
                    className="group inline-flex items-center gap-2 rounded-full bg-white pl-3.5 pr-1.5 py-1.5 text-[12px] font-bold text-[#1F331B] shadow-md transition active:scale-95"
                  >
                    <span>Book Now</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4A7031] text-white transition group-hover:rotate-12">
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </button>
                </div>
              </div>

              {/* Animated progress bar at bottom */}
              <motion.div
                key={`progress-${currentSlide.id}-${isPaused}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: isPaused ? 0 : 1 }}
                transition={{ duration: AUTO_INTERVAL_MS / 1000, ease: 'linear' }}
                className="absolute bottom-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-[#A3B18A] to-white"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Mobile pagination dots */}
        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {HERO_BANNERS.map((slide, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                aria-label={`Show ${slide.headlineTop}`}
                onClick={() => goToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  active ? 'w-6 bg-[#4A7031]' : 'w-1.5 bg-[#3A5A32]/20 hover:bg-[#3A5A32]/40'
                }`}
              />
            );
          })}
        </div>
      </div>
    );
  }

  // DESKTOP HERO BANNER (Inspired by Reference 1's clean framed hero + automated 5-service swiping)
  return (
    <div
      className="relative overflow-hidden rounded-[28px] bg-[#F4F1EA] shadow-[0_18px_50px_rgba(31,51,27,0.08)] border border-white"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative min-h-[500px] lg:min-h-[545px] w-full overflow-hidden">
        {/* Background Photo Carousel */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSlide.id}
            custom={direction}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={currentSlide.image}
              alt={`${currentSlide.headlineTop} ${currentSlide.headlineAccent}`}
              className="h-full w-full object-cover object-center"
            />
            {/* Soft airy left fade inspired directly by Reference 1 */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(92deg, #F4F1EA 0%, rgba(244,241,234,0.96) 36%, rgba(244,241,234,0.75) 53%, rgba(244,241,234,0.08) 76%, rgba(244,241,234,0) 100%)',
              }}
            />
          </motion.div>
        </AnimatePresence>

        {/* Left Hero Typography & CTA */}
        <div className="relative z-20 flex flex-col justify-between min-h-[500px] lg:min-h-[545px] px-7 sm:px-12 pt-24 pb-8 max-w-[660px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`copy-${currentSlide.id}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-[#3A5A32]/80">
                  {currentSlide.eyebrow}
                </span>
                <span className="h-[1px] w-12 bg-[#3A5A32]/25" />
                <span
                  className={`inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${currentSlide.badgeBg} px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm`}
                >
                  {currentSlide.badge}
                </span>
              </div>

              <h1 className="mt-4 text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.06] tracking-tight text-[#1F331B]">
                {currentSlide.headlineTop}
                <span className="block text-[#4A7031] mt-1">{currentSlide.headlineAccent}</span>
              </h1>

              <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#3A5A32]/80 max-w-[470px] font-medium">
                {currentSlide.subcopy}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onSelectService(currentSlide.serviceId)}
                  className="group inline-flex items-center gap-3 rounded-full bg-[#3A5A32] hover:bg-[#1F331B] pl-6 pr-2 py-2 text-sm font-bold text-white shadow-[0_12px_26px_rgba(31,51,27,0.28)] transition hover:-translate-y-0.5 cursor-pointer"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#3A5A32] transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>

                {onQuickQuote && (
                  <button
                    type="button"
                    onClick={onQuickQuote}
                    className="inline-flex items-center gap-2 rounded-full bg-white/90 hover:bg-white px-5 py-3 text-sm font-bold text-[#3A5A32] border border-[#3A5A32]/15 shadow-sm transition cursor-pointer"
                  >
                    Instant Demo Quote
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Bottom Trust Row (Inspired by Reference 1) + Banner Slide Switcher */}
          <div className="mt-10 pt-5 border-t border-[#3A5A32]/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-6 text-[#1F331B]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A7031]/12 text-[#4A7031]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-extrabold">100%</p>
                  <p className="text-[11px] text-[#3A5A32]/70 font-medium">Satisfaction</p>
                </div>
              </div>

              <div className="h-6 w-[1px] bg-[#3A5A32]/15 hidden sm:block" />

              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A7031]/12 text-[#4A7031]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-extrabold">Trusted</p>
                  <p className="text-[11px] text-[#3A5A32]/70 font-medium">SSV Professionals</p>
                </div>
              </div>

              <div className="h-6 w-[1px] bg-[#3A5A32]/15 hidden sm:block" />

              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700">
                  <Leaf className="h-4 w-4" />
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-extrabold">Eco-Friendly</p>
                  <p className="text-[11px] text-[#3A5A32]/70 font-medium">Safe Products</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right-bottom Automated Service Banner Switcher Pill */}
        <div className="relative lg:absolute lg:right-6 lg:bottom-6 z-20 mx-6 mb-5 lg:m-0 flex items-center justify-between gap-3 rounded-2xl bg-white/88 backdrop-blur-md p-2.5 shadow-[0_10px_28px_rgba(31,51,27,0.12)] border border-white">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => goToSlide(activeIndex - 1)}
              aria-label="Previous service banner"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECE7DC] text-[#1F331B] hover:bg-[#4A7031] hover:text-white transition cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume auto-swipe' : 'Pause auto-swipe'}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECE7DC] text-[#1F331B] hover:bg-[#4A7031] hover:text-white transition cursor-pointer"
            >
              {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => goToSlide(activeIndex + 1)}
              aria-label="Next service banner"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ECE7DC] text-[#1F331B] hover:bg-[#4A7031] hover:text-white transition cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 pr-1">
            {HERO_BANNERS.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  className={`relative h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active ? 'w-8 bg-[#4A7031]' : 'w-2 bg-[#3A5A32]/20 hover:bg-[#3A5A32]/45'
                  }`}
                  title={slide.headlineTop}
                />
              );
            })}
          </div>
        </div>

        {/* Top-to-bottom subtle progress bar on banner bottom edge */}
        <motion.div
          key={`desktop-progress-${currentSlide.id}-${isPaused}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: isPaused ? 0 : 1 }}
          transition={{ duration: AUTO_INTERVAL_MS / 1000, ease: 'linear' }}
          className="absolute bottom-0 left-0 right-0 z-30 h-[3px] origin-left bg-gradient-to-r from-[#3A5A32] via-[#4A7031] to-[#A3B18A]"
        />
      </div>
    </div>
  );
}
