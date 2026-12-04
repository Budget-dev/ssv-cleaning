import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  Home,
  Images,
  Leaf,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import type { CleaningService, ServiceFeatureBadge } from '../data/services';
import { getDiscountPercent } from '../utils/bookingLogic';
import {
  SSV_EASE,
  SSV_GENTLE_SPRING,
  SSV_SPRING,
  SSV_TAP,
  fadeUpItem,
  staggerContainer,
} from '../utils/motion';

interface ServiceDetailPageProps {
  service: CleaningService;
  compact?: boolean;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
  onBookService: (service: CleaningService, variantId?: string) => void;
}

function renderFeatureIcon(icon: ServiceFeatureBadge['icon']) {
  switch (icon) {
    case 'shield':
      return <ShieldCheck className="h-5 w-5 text-[#1E4618]" />;
    case 'home':
      return <Home className="h-5 w-5 text-[#1E4618]" />;
    case 'leaf':
      return <Leaf className="h-5 w-5 text-[#2F7D23]" />;
    case 'clock':
      return <Clock className="h-5 w-5 text-[#1E4618]" />;
  }
}

export function ServiceDetailPage({
  service,
  compact = false,
  isFavorite,
  onToggleFavorite,
  onBack,
  onBookService,
}: ServiceDetailPageProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    service.variants[0]?.id || ''
  );
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [processModalOpen, setProcessModalOpen] = useState(false);

  useEffect(() => {
    setSelectedVariantId(service.variants[0]?.id || '');
    setHeroSlideIdx(0);
  }, [service]);

  const gallery = useMemo(
    () => (service.gallery.length > 0 ? service.gallery : [service.image]),
    [service]
  );

  const selectedVariant =
    service.variants.find((v) => v.id === selectedVariantId) || service.variants[0];

  const activePrice = selectedVariant?.price ?? service.basePrice;
  const activeOriginalPrice =
    selectedVariant && service.basePrice > 0
      ? Math.round(
          selectedVariant.price * (service.originalPrice / service.basePrice)
        )
      : service.originalPrice;
  const discountPct = Math.max(
    10,
    getDiscountPercent(activePrice, activeOriginalPrice)
  );
  const activeDuration = selectedVariant?.duration || service.durationRange;

  const previewImage = gallery[Math.min(1, gallery.length - 1)] || service.image;

  return (
    <div
      className={`relative mx-auto w-full ${
        compact ? 'max-w-lg pb-28' : 'max-w-3xl pb-32'
      }`}
    >
      {/* Top Bar matching reference: Back Circle | Existing /logo.png | Favorite Heart Circle */}
      <div className="flex items-center justify-between pt-1 pb-3.5">
        <motion.button
          type="button"
          whileTap={SSV_TAP}
          onClick={onBack}
          aria-label="Back to services"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#142911] shadow-[0_3px_12px_rgba(20,45,15,0.08)] border border-[#E7ECE2] cursor-pointer"
        >
          <ChevronLeft className="h-5 w-5 stroke-[2.2]" />
        </motion.button>

        {compact ? (
          <img
            src="/logo.png"
            alt="SSV Home Cleaning Services"
            className="h-10 w-auto object-contain"
          />
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2E2] px-3.5 py-1.5 text-xs font-extrabold text-[#1E4618]">
            <Sparkles className="h-3.5 w-3.5" />
            {service.categoryLabel}
          </span>
        )}

        <motion.button
          type="button"
          whileTap={{ scale: 0.85 }}
          onClick={() => onToggleFavorite(service.id)}
          aria-label={isFavorite ? 'Remove from saved services' : 'Save this service'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_3px_12px_rgba(20,45,15,0.08)] border border-[#E7ECE2] cursor-pointer"
        >
          <motion.span
            key={String(isFavorite)}
            initial={{ scale: 0.7 }}
            animate={{ scale: 1 }}
            transition={SSV_SPRING}
            className="flex items-center justify-center"
          >
            <Heart
              className="h-5 w-5 transition-colors"
              style={
                isFavorite
                  ? { fill: '#e11d48', color: '#e11d48' }
                  : { color: '#142911' }
              }
            />
          </motion.span>
        </motion.button>
      </div>

      {/* Hero Photo Banner with Frosted Glass Card + Pagination Dots */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: SSV_EASE }}
        className="space-y-2.5"
      >
        <div
          className={`relative overflow-hidden rounded-[24px] bg-[#DCE7D2] shadow-[0_10px_28px_rgba(20,45,15,0.09)] ${
            compact ? 'h-[214px]' : 'h-[290px]'
          }`}
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={gallery[heroSlideIdx]}
              src={gallery[heroSlideIdx]}
              alt={`${service.title} photo ${heroSlideIdx + 1}`}
              initial={{ opacity: 0.35, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.2 }}
              transition={{ duration: 0.32, ease: SSV_EASE }}
              className="h-full w-full object-cover"
            />
          </AnimatePresence>

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#142911]/20 via-transparent to-transparent" />

          {/* Frosted Glass Title Card */}
          <div
            className={`absolute left-3.5 top-3.5 bottom-3.5 flex flex-col justify-center rounded-[20px] bg-[#F7FAF4]/88 backdrop-blur-md p-4 shadow-[0_8px_24px_rgba(20,45,15,0.12)] border border-white/70 ${
              compact ? 'max-w-[58%]' : 'max-w-[46%] p-6'
            }`}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#DFF0CE] text-[#1E4618]">
              <Home className="h-5 w-5" />
            </span>
            <h1
              className={`mt-2.5 font-extrabold leading-[1.12] tracking-tight text-[#142911] ${
                compact ? 'text-[21px]' : 'text-[28px]'
              }`}
            >
              {service.title}
            </h1>
            <p className="mt-1.5 text-[11px] sm:text-xs font-semibold leading-snug text-[#274421]">
              {service.heroQuote}
            </p>
          </div>

          {/* Left/Right Photo Switch Controls when gallery has multiple images */}
          {gallery.length > 1 && (
            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous service photo"
                onClick={() =>
                  setHeroSlideIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
                }
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#142911] shadow-sm cursor-pointer hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next service photo"
                onClick={() => setHeroSlideIdx((prev) => (prev + 1) % gallery.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#142911] shadow-sm cursor-pointer hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-1.5 py-0.5">
          {gallery.map((imgSrc, idx) => {
            const active = idx === heroSlideIdx;
            return (
              <button
                key={`${imgSrc}-${idx}`}
                type="button"
                aria-label={`View photo ${idx + 1}`}
                onClick={() => setHeroSlideIdx(idx)}
                className="py-1 cursor-pointer"
              >
                <motion.span
                  animate={{
                    width: active ? 18 : 6,
                    backgroundColor: active ? '#1E4618' : '#C9D3C2',
                  }}
                  transition={SSV_GENTLE_SPRING}
                  className="block h-1.5 rounded-full"
                />
              </button>
            );
          })}
        </div>
      </motion.section>

      {/* Main Detail Content */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mt-3 space-y-5"
      >
        {/* About This Service + Eco Badge */}
        <motion.section variants={fadeUpItem} className="space-y-2.5">
          <div className="flex items-center justify-between gap-2.5">
            <h2
              className={`font-extrabold tracking-tight text-[#142911] ${
                compact ? 'text-[19px]' : 'text-[22px]'
              }`}
            >
              About This Service
            </h2>
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#DFF0CE] px-3 py-1.5 text-[11px] font-bold text-[#1D3B16]">
              <Leaf className="h-3.5 w-3.5 text-[#3F8D29]" />
              <span>Eco-Friendly Products</span>
            </span>
          </div>

          <p className="text-[13.5px] leading-relaxed text-[#2C4527]/90">
            {service.description}
          </p>

          {/* Rating & Review Count */}
          <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs font-bold text-[#1E4618]">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 border border-[#E3EAD9] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {service.rating} ({service.reviews.toLocaleString('en-IN')} Hyderabad homes)
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 border border-[#E3EAD9]">
              <Users className="h-3.5 w-3.5 text-[#4A7031]" />
              {service.crewSize}
            </span>
          </div>
        </motion.section>

        {/* 4 Feature Icon Tiles */}
        <motion.section
          variants={fadeUpItem}
          aria-label="Service highlights"
          className="grid grid-cols-4 gap-2 sm:gap-3"
        >
          {service.featureBadges.map((feat) => (
            <div
              key={feat.label}
              className="flex flex-col items-center justify-center rounded-[18px] bg-[#EAF2E2] px-2 py-3 text-center"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/80 shadow-2xs">
                {renderFeatureIcon(feat.icon)}
              </span>
              <span className="mt-1.5 text-[10.5px] sm:text-xs font-bold leading-tight text-[#142911]">
                {feat.label}
              </span>
            </div>
          ))}
        </motion.section>

        {/* Package Size Selector Pills (updates price & duration live) */}
        {service.variants.length > 0 && (
          <motion.section variants={fadeUpItem} className="space-y-2">
            <p className="text-xs font-extrabold text-[#1E4618]">
              Select Property / Package Size
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {service.variants.map((variant) => {
                const selected = variant.id === selectedVariant?.id;
                return (
                  <motion.button
                    key={variant.id}
                    type="button"
                    whileTap={SSV_TAP}
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`relative shrink-0 rounded-2xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer tabular-nums ${
                      selected
                        ? 'bg-[#1E4618] text-white border-[#1E4618] shadow-sm'
                        : 'bg-white text-[#142911] border-[#DCE5D5] hover:border-[#4A7031]'
                    }`}
                  >
                    {variant.label} · ₹{variant.price.toLocaleString('en-IN')}
                  </motion.button>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* Pricing + Duration + Crew Size Card (Matches Reference) */}
        <motion.section
          variants={fadeUpItem}
          className="grid grid-cols-2 items-center divide-x divide-[#1E4618]/15 rounded-[22px] bg-[#EAF2E2] p-4 shadow-2xs"
        >
          <div className="pr-3">
            <span className="text-sm font-bold text-[#5A7053] line-through tabular-nums">
              ₹{activeOriginalPrice.toLocaleString('en-IN')}
            </span>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="text-[26px] font-extrabold leading-none tracking-tight text-[#142911] tabular-nums">
                ₹{activePrice.toLocaleString('en-IN')}
              </span>
              <span className="rounded-full bg-[#68C143] px-2.5 py-0.5 text-[10px] font-extrabold text-white tabular-nums">
                {discountPct}% OFF
              </span>
            </div>
            <p className="mt-1.5 text-[10.5px] font-semibold text-[#3A5A32]">
              {selectedVariant?.label || service.subtitle}
            </p>
          </div>

          <div className="space-y-2 pl-4 text-xs">
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#1E4618]" />
              <div>
                <p className="text-[11px] font-semibold text-[#4B6345]">
                  Service Duration
                </p>
                <p className="font-extrabold text-[#142911] tabular-nums">
                  {activeDuration}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 shrink-0 text-[#1E4618]" />
              <p className="font-extrabold text-[#142911]">{service.crewSize}</p>
            </div>
          </div>
        </motion.section>

        {/* What's Included? + Photo Preview Card */}
        <motion.section variants={fadeUpItem} className="space-y-3">
          <h2
            className={`font-extrabold tracking-tight text-[#142911] ${
              compact ? 'text-[18px]' : 'text-[20px]'
            }`}
          >
            What&rsquo;s Included?
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-center">
            <ul className="sm:col-span-6 space-y-2.5">
              {service.includes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[13px] font-semibold text-[#142911]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 fill-[#4B9B36] text-white" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setProcessModalOpen(true)}
              aria-label={`Open ${service.title} photos and workflow preview`}
              className="group relative sm:col-span-6 h-36 sm:h-40 w-full overflow-hidden rounded-[20px] bg-[#DCE7D2] shadow-[0_6px_18px_rgba(20,45,15,0.08)] cursor-pointer text-left"
            >
              <img
                src={previewImage}
                alt={`${service.title} work preview`}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-[#142911]/20 transition-colors group-hover:bg-[#142911]/30" />
              <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#142911] shadow-md transition-transform group-hover:scale-110">
                <Play className="h-4 w-4 fill-[#142911] translate-x-0.5" />
              </span>
              <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-extrabold text-[#142911]">
                <Images className="h-3 w-3 text-[#4A7031]" />
                {gallery.length} Photos &amp; Steps
              </span>
            </button>
          </div>
        </motion.section>

        {/* How Our Team Does It — Crew Breakdown, Roles, Steps & Tools */}
        <motion.section
          variants={fadeUpItem}
          className="rounded-[24px] bg-white p-4 sm:p-5 border border-[#E5ECD9] shadow-[0_6px_22px_rgba(20,45,15,0.05)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold text-[#4A7031]">
                Step-by-Step Execution &amp; Crew Roles
              </p>
              <h2 className="text-[17px] sm:text-[19px] font-extrabold text-[#142911]">
                How Our SSV Crew Does It
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2E2] px-3 py-1 text-[11px] font-extrabold text-[#1E4618]">
              <Users className="h-3.5 w-3.5" />
              {service.crewSize}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {service.howWeDoIt.map((step) => (
              <div
                key={step.step}
                className="rounded-2xl bg-[#FAF8F3] p-3.5 border border-[#E6ECD9] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E4618]">
                    <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#1E4618] text-[10px] font-extrabold text-white">
                      {step.step}
                    </span>
                    {step.title}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-[#4A7031]">
                  Crew: {step.role}
                </p>
                <p className="text-xs leading-relaxed text-[#2C4527]/85">
                  {step.detail}
                </p>
                <p className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#142911]/75 pt-0.5">
                  <Wrench className="h-3 w-3 text-[#4A7031]" />
                  {step.tools}
                </p>
              </div>
            ))}
          </div>

          {/* Photo Strip showing the service in action */}
          {gallery.length > 1 && (
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-bold text-[#4A7031]">
                Equipment &amp; Work Photos
              </p>
              <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-thumb-${idx}`}
                    type="button"
                    onClick={() => setHeroSlideIdx(idx)}
                    className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                      heroSlideIdx === idx
                        ? 'border-[#1E4618] shadow-xs'
                        : 'border-transparent opacity-85 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${service.title} preview ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.section>
      </motion.div>

      {/* Sticky Bottom CTA Bar with Corner Leaves & Book Now > */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F3]/98 backdrop-blur-md border-t border-[#3A5A32]/10 pt-2.5 pb-4 px-4">
        {/* Decorative Botanical Corner Leaves matching Reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 80 60"
          className="pointer-events-none absolute bottom-0 left-0 h-14 w-16 text-[#8FC561]/70"
        >
          <path d="M0 60 C10 30, 32 18, 48 12 C40 34, 24 50, 0 60 Z" fill="currentColor" />
          <path d="M12 60 C24 44, 45 40, 66 36 C50 52, 34 58, 12 60 Z" fill="#6BB143" fillOpacity="0.6" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 80 60"
          className="pointer-events-none absolute bottom-0 right-0 h-14 w-16 text-[#8FC561]/70 scale-x-[-1]"
        >
          <path d="M0 60 C10 30, 32 18, 48 12 C40 34, 24 50, 0 60 Z" fill="currentColor" />
          <path d="M12 60 C24 44, 45 40, 66 36 C50 52, 34 58, 12 60 Z" fill="#6BB143" fillOpacity="0.6" />
        </svg>

        <div className={`relative z-10 mx-auto ${compact ? 'max-w-md' : 'max-w-xl'}`}>
          <motion.button
            type="button"
            whileTap={SSV_TAP}
            whileHover={{ y: -1 }}
            onClick={() => onBookService(service, selectedVariant?.id)}
            className="flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[#1E4618] hover:bg-[#142911] px-6 text-[16px] font-extrabold text-white shadow-[0_12px_28px_rgba(30,70,24,0.3)] transition-colors cursor-pointer"
          >
            <Calendar className="h-5 w-5" />
            <span>Book Now</span>
            <ChevronRight className="h-5 w-5" />
          </motion.button>
        </div>
      </div>

      {/* Interactive Photo & Step-by-Step Walkthrough Lightbox Modal */}
      <AnimatePresence>
        {processModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#142911]/70 backdrop-blur-xs p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={SSV_SPRING}
              className="w-full max-w-lg overflow-hidden rounded-[26px] bg-[#FAF8F3] shadow-2xl border border-white/30"
            >
              <div className="flex items-center justify-between px-5 py-3.5 bg-white border-b border-[#3A5A32]/10">
                <div>
                  <p className="text-[11px] font-bold text-[#4A7031]">
                    {service.crewSize} · {activeDuration}
                  </p>
                  <h3 className="text-sm font-extrabold text-[#142911]">
                    {service.title} — Process Gallery
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close process gallery"
                  onClick={() => setProcessModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F1EA] text-[#142911] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-4 space-y-3.5 max-h-[75vh] overflow-y-auto">
                <div className="relative h-52 overflow-hidden rounded-2xl bg-[#DCE7D2]">
                  <img
                    src={gallery[heroSlideIdx]}
                    alt={service.title}
                    className="h-full w-full object-cover"
                  />
                  {gallery.length > 1 && (
                    <div className="absolute inset-x-3 bottom-3 flex justify-between">
                      <button
                        type="button"
                        aria-label="Previous gallery photo"
                        onClick={() =>
                          setHeroSlideIdx((p) => (p - 1 + gallery.length) % gallery.length)
                        }
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#142911] shadow cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next gallery photo"
                        onClick={() => setHeroSlideIdx((p) => (p + 1) % gallery.length)}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#142911] shadow cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  {service.howWeDoIt.map((s) => (
                    <div
                      key={s.step}
                      className="rounded-2xl bg-white p-3 border border-[#E5ECD9]"
                    >
                      <p className="text-xs font-extrabold text-[#1E4618]">
                        Step {s.step}: {s.title}
                      </p>
                      <p className="mt-0.5 text-[11px] font-semibold text-[#4A7031]">
                        {s.role} · {s.tools}
                      </p>
                      <p className="mt-1 text-xs text-[#2C4527]/85">{s.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
