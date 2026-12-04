import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Leaf,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  CLEANING_SERVICES,
  GALLERY_ITEMS,
  HYDERABAD_AREAS,
  SSV_BUSINESS,
  SSV_EQUIPMENT,
  SSV_VALUES,
} from '../data/services';
import { SSV_EASE, SSV_SPRING, SSV_TAP } from '../utils/motion';

interface PageSectionProps {
  compact?: boolean;
  onOpenCart: () => void;
}

export function AboutPageContent({ compact = false, onOpenCart }: PageSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={compact ? 'space-y-4 pt-1' : 'space-y-8'}
    >
      {/* Hero Story Card */}
      <div
        className={`rounded-[26px] bg-gradient-to-br from-[#1F331B] via-[#3A5A32] to-[#4A7031] text-white ${
          compact ? 'p-5' : 'p-8 sm:p-10'
        }`}
      >
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#C7D3B5]">
          <Sparkles className="h-3 w-3" />
          About SSV Home Cleaning
        </span>
        <h1 className={`mt-3 font-extrabold leading-tight ${compact ? 'text-xl' : 'text-3xl sm:text-4xl'}`}>
          Hyderabad&apos;s Trusted Home Cleaning Team
        </h1>
        <p className={`mt-2.5 text-[#E7EFE0]/90 leading-relaxed ${compact ? 'text-xs' : 'text-sm max-w-2xl'}`}>
          SSV Home Cleaning Services was started to make professional, reliable home cleaning
          accessible across Hyderabad — one call away. We work with trained, verified cleaning
          professionals and give every customer a clear quote before a booking is confirmed.
        </p>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <a
            href={SSV_BUSINESS.phoneHref}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#1F331B] shadow-sm"
          >
            <Phone className="h-3.5 w-3.5 text-[#4A7031]" />
            Call {SSV_BUSINESS.phoneDisplay}
          </a>
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-4 py-2 text-xs font-bold text-white cursor-pointer"
          >
            Get Instant Quote
          </button>
        </div>
      </div>

      {/* Our Values */}
      <div>
        <h2 className={`font-extrabold text-[#1F331B] ${compact ? 'text-base mb-2.5' : 'text-xl mb-4'}`}>
          What Guides Our Work
        </h2>
        <div className={`grid gap-3 ${compact ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}`}>
          {SSV_VALUES.map((val, idx) => (
            <motion.div
              key={val.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: idx * 0.05, ease: SSV_EASE }}
              whileHover={{ y: -3 }}
              className="rounded-2xl bg-white p-4 border border-[#3A5A32]/8 shadow-sm"
            >
              <ShieldCheck className="h-5 w-5 text-[#4A7031]" />
              <h3 className="mt-2 text-sm font-extrabold text-[#1F331B]">{val.title}</h3>
              <p className="mt-1 text-xs text-[#3A5A32]/70 leading-relaxed">{val.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Professional-Grade Equipment */}
      <div>
        <h2 className={`font-extrabold text-[#1F331B] ${compact ? 'text-base mb-2.5' : 'text-xl mb-4'}`}>
          Professional-Grade Equipment We Use
        </h2>
        <div className={`grid gap-3 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 gap-4'}`}>
          {SSV_EQUIPMENT.map((eq, idx) => (
            <motion.div
              key={eq.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, delay: 0.1 + idx * 0.05, ease: SSV_EASE }}
              className="flex items-start gap-3 rounded-2xl bg-[#F4F1EA] p-4 border border-[#3A5A32]/8"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4A7031]/15 text-[#4A7031]">
                <Leaf className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#1F331B]">{eq.title}</h3>
                <p className="mt-0.5 text-xs text-[#3A5A32]/70 leading-relaxed">{eq.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function GalleryPageContent({ compact = false }: { compact?: boolean }) {
  const [filter, setFilter] = useState('All');
  const cats = ['All', 'Kitchen', 'Bathroom', 'Living Room', 'Garden'];

  const items =
    filter === 'All' ? GALLERY_ITEMS : GALLERY_ITEMS.filter((item) => item.category === filter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={compact ? 'space-y-4 pt-1' : 'space-y-6'}
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#4A7031]">
            See the Difference
          </span>
          <h1 className={`mt-1 font-extrabold text-[#1F331B] ${compact ? 'text-xl' : 'text-3xl'}`}>
            SSV Work Gallery
          </h1>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {cats.map((c) => {
            const active = filter === c;
            return (
              <motion.button
                key={c}
                type="button"
                whileTap={SSV_TAP}
                onClick={() => setFilter(c)}
                className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'text-white'
                    : 'bg-[#F4F1EA] text-[#1F331B] border border-[#3A5A32]/10'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="galleryFilterPill"
                    transition={SSV_SPRING}
                    className="absolute inset-0 rounded-full bg-[#3A5A32]"
                  />
                )}
                <span className="relative z-10">{c}</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <motion.div layout className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
        {items.map((item, idx) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: idx * 0.04, ease: SSV_EASE }}
            whileHover={{ y: -4 }}
            className="overflow-hidden rounded-[24px] bg-white border border-[#3A5A32]/8 shadow-sm"
          >
            <div className="relative h-52 overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition duration-500 hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-[10px] font-extrabold text-[#1F331B]">
                {item.category}
              </span>
            </div>
            <div className="p-4">
              <h3 className="text-sm font-extrabold text-[#1F331B]">{item.title}</h3>
              <p className="mt-1 text-xs text-[#3A5A32]/70">{item.subtitle}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
}

export function ContactPageContent({ compact = false }: { compact?: boolean }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState('Gachibowli');
  const [service, setService] = useState(CLEANING_SERVICES[0].title);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={compact ? 'space-y-4 pt-1' : 'space-y-8'}
    >
      <div className={`grid gap-6 ${compact ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'}`}>
        {/* Left Info Card */}
        <div className="rounded-[26px] bg-gradient-to-br from-[#1F331B] to-[#3A5A32] p-6 sm:p-8 text-white space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#A3B18A]">
              Contact SSV
            </span>
            <h1 className={`mt-1 font-extrabold ${compact ? 'text-xl' : 'text-3xl'}`}>
              Book Your Home Cleaning Service
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-[#E7EFE0]/85 leading-relaxed">
              Call, WhatsApp, or request a callback and our Hyderabad team will share a transparent
              quote within minutes.
            </p>
          </div>

          <div className="space-y-3 text-xs sm:text-sm">
            <a
              href={SSV_BUSINESS.phoneHref}
              className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5 hover:bg-white/15 transition"
            >
              <Phone className="h-5 w-5 text-[#A3B18A]" />
              <div>
                <p className="text-[11px] text-[#C7D3B5]">Call Us</p>
                <p className="font-extrabold">{SSV_BUSINESS.phoneDisplay}</p>
              </div>
            </a>

            <a
              href={SSV_BUSINESS.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 p-3.5 hover:bg-emerald-500/30 transition"
            >
              <MessageCircle className="h-5 w-5 text-emerald-300" />
              <div>
                <p className="text-[11px] text-emerald-200">WhatsApp</p>
                <p className="font-extrabold">Chat with us on WhatsApp</p>
              </div>
            </a>

            <div className="flex items-center gap-3 rounded-2xl bg-white/10 p-3.5">
              <Clock className="h-5 w-5 text-[#A3B18A]" />
              <div>
                <p className="text-[11px] text-[#C7D3B5]">Working Hours</p>
                <p className="font-bold">{SSV_BUSINESS.hours}</p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-3.5">
              <MapPin className="h-5 w-5 text-[#A3B18A] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] text-[#C7D3B5]">Service Areas</p>
                <p className="font-semibold text-xs leading-relaxed">
                  {HYDERABAD_AREAS.join(', ')} &amp; surrounding Hyderabad.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Callback Demo Form */}
        <div className="rounded-[26px] bg-white p-6 sm:p-8 border border-[#3A5A32]/8 shadow-sm">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-[#1F331B]">
                Callback Request Received!
              </h3>
              <p className="mt-1.5 text-xs text-[#3A5A32]/70 max-w-xs">
                Demo preview: Our Hyderabad coordinator would call {phone || SSV_BUSINESS.phoneDisplay}{' '}
                shortly regarding <strong>{service}</strong> in <strong>{area}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="mt-5 rounded-full bg-[#3A5A32] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                Send Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <h2 className="text-lg font-extrabold text-[#1F331B]">Request a Free Quote</h2>
              <p className="text-xs text-[#3A5A32]/65">
                Fill in your details and we&apos;ll call you back shortly (Demo Form).
              </p>

              <div>
                <label className="text-[11px] font-bold text-[#1F331B]">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 w-full rounded-xl bg-[#F4F1EA] px-3.5 py-2.5 text-xs font-semibold text-[#1F331B] border border-[#3A5A32]/10 outline-none focus:border-[#4A7031]"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#1F331B]">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 77299 46387"
                  className="mt-1 w-full rounded-xl bg-[#F4F1EA] px-3.5 py-2.5 text-xs font-semibold text-[#1F331B] border border-[#3A5A32]/10 outline-none focus:border-[#4A7031]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-[#1F331B]">Area in Hyderabad</label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-[#F4F1EA] px-3 py-2.5 text-xs font-semibold text-[#1F331B] border border-[#3A5A32]/10 outline-none"
                  >
                    {HYDERABAD_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-[#1F331B]">Service Needed</label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="mt-1 w-full rounded-xl bg-[#F4F1EA] px-3 py-2.5 text-xs font-semibold text-[#1F331B] border border-[#3A5A32]/10 outline-none"
                  >
                    {CLEANING_SERVICES.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-full bg-gradient-to-r from-[#3A5A32] to-[#4A7031] py-3.5 text-xs font-extrabold text-white shadow-md hover:brightness-110 transition cursor-pointer"
              >
                Request Callback
              </button>
            </form>
          )}
        </div>
      </div>
    </motion.div>
  );
}
