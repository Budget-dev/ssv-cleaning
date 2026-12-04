import { motion } from 'framer-motion';
import { ChevronRight, Heart, Star } from 'lucide-react';
import type { CleaningService } from '../data/services';
import { SSV_EASE, SSV_SPRING, SSV_TAP } from '../utils/motion';

interface ServiceCardProps {
  service: CleaningService;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelect: (service: CleaningService) => void;
  onQuickAdd: (service: CleaningService) => void;
  compact?: boolean;
}

export function ServiceCard({
  service,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onQuickAdd,
  compact = false,
}: ServiceCardProps) {
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: SSV_EASE }}
      className={`group ssv-shimmer-hover relative flex flex-col overflow-hidden bg-white border border-[#3A5A32]/8 shadow-[0_8px_24px_rgba(31,51,27,0.06)] hover:shadow-[0_16px_38px_rgba(74,112,49,0.14)] transition-shadow ${
        compact ? 'rounded-[22px] p-2.5' : 'rounded-[26px] p-3.5'
      }`}
    >
      {/* Image Box */}
      <div
        onClick={() => onSelect(service)}
        className={`relative overflow-hidden cursor-pointer bg-[#ECE7DC] ${
          compact ? 'h-32 rounded-[14px]' : 'h-48 rounded-[20px]'
        }`}
      >
        <img
          src={service.image}
          alt={service.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />

        {/* Shimmer bar */}
        <div className="ssv-shimmer-bar pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />

        {/* Subtle bottom scrim on compact cards for polish */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/25 to-transparent" />

        {/* Heart Toggle */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.82 }}
          aria-label={isFavorite ? `Remove ${service.title} from saved` : `Save ${service.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(service.id);
          }}
          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/92 backdrop-blur-md shadow-sm transition cursor-pointer"
        >
          <motion.span
            key={String(isFavorite)}
            initial={{ scale: 0.75 }}
            animate={{ scale: 1 }}
            transition={SSV_SPRING}
            className="flex items-center justify-center"
          >
            <Heart
              className="h-3.5 w-3.5 transition-colors"
              style={
                isFavorite
                  ? { fill: '#e11d48', color: '#e11d48' }
                  : { color: 'rgba(58, 90, 50, 0.7)' }
              }
            />
          </motion.span>
        </motion.button>
      </div>

      {/* Content */}
      <div
        onClick={() => onSelect(service)}
        className={`flex flex-1 flex-col justify-between cursor-pointer ${
          compact ? 'pt-2.5 px-1' : 'pt-3.5 px-1.5'
        }`}
      >
        <div>
          <div className="flex items-center justify-between gap-1.5 text-[10px] font-semibold text-[#4A7031]">
            <span className="truncate">{service.categoryLabel}</span>
            <span className="inline-flex shrink-0 items-center gap-0.5 font-bold text-[#1F331B] tabular-nums">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              {service.rating}
            </span>
          </div>

          <h3
            className={`mt-1 font-extrabold text-[#1F331B] leading-snug line-clamp-2 ${
              compact ? 'text-[13px]' : 'text-[16px]'
            }`}
          >
            {service.title}
          </h3>

          {!compact && (
            <p className="mt-1.5 text-xs text-[#3A5A32]/70 line-clamp-2 leading-relaxed">
              {service.shortDesc}
            </p>
          )}
        </div>

        <div className={`flex items-center justify-between gap-1.5 ${compact ? 'mt-3' : 'mt-4'}`}>
          <div className="flex flex-col leading-none">
            <span
              className={`font-extrabold text-[#1F331B] tabular-nums ${
                compact ? 'text-[14px]' : 'text-[17px]'
              }`}
            >
              ₹{service.basePrice.toLocaleString('en-IN')}
            </span>
            <span
              className={`mt-0.5 line-through text-[#3A5A32]/45 font-medium tabular-nums ${
                compact ? 'text-[10px]' : 'text-xs'
              }`}
            >
              ₹{service.originalPrice.toLocaleString('en-IN')}
            </span>
          </div>

          <motion.button
            type="button"
            whileTap={SSV_TAP}
            onClick={(e) => {
              e.stopPropagation();
              onQuickAdd(service);
            }}
            className={`inline-flex items-center justify-center gap-0.5 rounded-xl bg-[#3A5A32] hover:bg-[#1E4618] text-white font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              compact ? 'h-8 px-2.5 text-[11px]' : 'h-9 px-3.5 text-xs'
            }`}
          >
            <span>Details</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
