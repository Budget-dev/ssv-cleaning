import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  LogIn,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Smartphone,
  Sparkles,
  Truck,
  User,
} from 'lucide-react';
import {
  CLEANING_SERVICES,
  FAQ_ITEMS,
  HYDERABAD_AREAS,
  PROCESS_STEPS,
  SERVICE_CATEGORIES,
  SSV_BUSINESS,
  SSV_TESTIMONIALS,
  type CleaningService,
  type ServiceCategoryId,
} from '../data/services';
import type {
  BookingRecord,
  JourneyServiceId,
  StaffMember,
  UserProfile,
} from '../data/bookingData';
import { mapServiceToJourneyId, type ActiveRoute } from '../App';
import { ServiceBannerCarousel } from './ServiceBannerCarousel';
import { ServiceCard } from './ServiceCard';
import { AboutPageContent, ContactPageContent, GalleryPageContent } from './PagesContent';
import { BookingJourneyPage } from './BookingJourneyPage';
import { ServiceDetailPage } from './ServiceDetailPage';
import { TrackBookingPage } from './TrackingAndAdminPages';
import { AdminCrmDashboard } from './AdminCrmDashboard';
import { AuthPage } from './AuthPage';
import { UserHistoryPage } from './UserHistoryPage';
import {
  SSV_EASE,
  SSV_SPRING,
  SSV_TAP,
  fadeUpItem,
  pageTransitionVariants,
  staggerContainer,
} from '../utils/motion';

interface DesktopExperienceProps {
  route: ActiveRoute;
  setRoute: (r: ActiveRoute, paramId?: string | null) => void;
  favorites: string[];
  bookings: BookingRecord[];
  staffList: StaffMember[];
  usersList: UserProfile[];
  currentUser: UserProfile | null;
  bookingInitialService: JourneyServiceId;
  selectedServiceId: string;
  trackBookingId: string | null;
  onToggleFavorite: (id: string) => void;
  onOpenServiceDetail: (service: CleaningService) => void;
  onStartBooking: (journeyId?: JourneyServiceId) => void;
  onBookingCreated: (booking: BookingRecord) => void;
  onGoToTrack: (bookingId?: string) => void;
  onLocalBookingUpdate: (bookingId: string, updates: Partial<BookingRecord>) => void;
  onLocalBookingDelete: (bookingId: string) => void;
  onLocalStaffToggle: (staffId: string, available: boolean) => void;
  onLocalStaffAdd: (member: StaffMember) => void;
  onAuthSuccess: (profile: UserProfile) => void;
  onSwitchToMobilePreview: () => void;
}

const NAV_PAGES: { id: ActiveRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'book', label: 'Book' },
  { id: 'services', label: 'Services' },
  { id: 'track', label: 'Track' },
  { id: 'history', label: 'History' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export function DesktopExperience({
  route,
  setRoute,
  favorites,
  bookings,
  staffList,
  usersList,
  currentUser,
  bookingInitialService,
  selectedServiceId,
  trackBookingId,
  onToggleFavorite,
  onOpenServiceDetail,
  onStartBooking,
  onBookingCreated,
  onGoToTrack,
  onLocalBookingUpdate,
  onLocalBookingDelete,
  onLocalStaffToggle,
  onLocalStaffAdd,
  onAuthSuccess,
  onSwitchToMobilePreview,
}: DesktopExperienceProps) {
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CLEANING_SERVICES.filter((srv) => {
      const matchesCat = selectedCategory === 'all' || srv.category === selectedCategory;
      const matchesQ =
        !q ||
        srv.title.toLowerCase().includes(q) ||
        srv.categoryLabel.toLowerCase().includes(q) ||
        srv.shortDesc.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [selectedCategory, searchQuery]);

  const navigateTo = (page: ActiveRoute) => {
    setRoute(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectServiceCard = (service: CleaningService) => {
    onOpenServiceDetail(service);
  };

  const activeDetailService =
    CLEANING_SERVICES.find((s) => s.id === selectedServiceId) || CLEANING_SERVICES[0];

  if (route === 'admin') {
    return (
      <AdminCrmDashboard
        bookings={bookings}
        staffList={staffList}
        usersList={usersList}
        onBookingCreated={onBookingCreated}
        onStartNewBooking={() => onStartBooking('home-cleaning')}
        onExitAdmin={() => navigateTo('home')}
        onSwitchViewportMode={onSwitchToMobilePreview}
        onLocalBookingUpdate={onLocalBookingUpdate}
        onLocalBookingDelete={onLocalBookingDelete}
        onLocalStaffToggle={onLocalStaffToggle}
        onLocalStaffAdd={onLocalStaffAdd}
      />
    );
  }

  const renderServicesCatalog = () => (
    <section id="services" className={route === 'home' ? 'mt-14' : 'mt-4'}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#4A7031]">
            <Sparkles className="h-3.5 w-3.5" />
            Home Cleaning Services in Hyderabad
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1F331B] tracking-tight">
            Deep Cleaning, Kitchen, Bath, Sofa, Water Tank &amp; Gardening
          </h2>
        </div>

        <label className="flex w-full md:w-80 items-center gap-2.5 rounded-full bg-white px-4 py-2.5 border border-[#3A5A32]/15 focus-within:border-[#4A7031] transition shadow-sm">
          <Search className="h-4 w-4 text-[#3A5A32]/55" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search deep clean, sofa, garden..."
            className="w-full bg-transparent text-xs font-semibold text-[#1F331B] outline-none placeholder:text-[#3A5A32]/45"
          />
        </label>
      </div>

      <div className="mt-6 flex gap-3 overflow-x-auto pb-2 no-scrollbar">
        {SERVICE_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <motion.button
              key={cat.id}
              type="button"
              whileTap={SSV_TAP}
              whileHover={{ y: -1.5 }}
              onClick={() => setSelectedCategory(cat.id)}
              className={`relative flex shrink-0 items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-bold transition-colors cursor-pointer border ${
                active
                  ? 'text-white border-transparent'
                  : 'bg-white text-[#1F331B] border-[#3A5A32]/10 hover:bg-[#F4F1EA]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="desktopCategoryPill"
                  transition={SSV_SPRING}
                  className="absolute inset-0 rounded-2xl bg-[#3A5A32] shadow-[0_10px_22px_rgba(58,90,50,0.22)]"
                />
              )}
              <img src={cat.thumb} alt={cat.label} className="relative z-10 h-8 w-8 rounded-xl object-cover" />
              <span className="relative z-10">{cat.label}</span>
            </motion.button>
          );
        })}
      </div>

      <motion.div layout className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <AnimatePresence>
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              isFavorite={favorites.includes(service.id)}
              onToggleFavorite={onToggleFavorite}
              onSelect={handleSelectServiceCard}
              onQuickAdd={handleSelectServiceCard}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </section>
  );

  return (
    <div className="min-h-screen w-full bg-[#FAF8F3] text-[#1F331B]">
      {/* Full-Width Sticky Website Header */}
      <header className="sticky top-0 z-40 w-full bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#3A5A32]/10">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between gap-4 px-5 sm:px-8 py-3.5">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-3 cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="SSV Home Cleaning Services"
              className="h-11 w-auto object-contain"
            />
          </button>

          {/* Center Nav Links with Smooth Sliding Pill */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full bg-[#F4F1EA] p-1 border border-[#3A5A32]/10">
            {NAV_PAGES.map((page) => {
              const active = route === page.id;
              return (
                <motion.button
                  key={page.id}
                  type="button"
                  whileTap={SSV_TAP}
                  onClick={() => navigateTo(page.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-[#1F331B] hover:text-[#4A7031]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktopHeaderNavPill"
                      transition={SSV_SPRING}
                      className="absolute inset-0 rounded-full bg-[#3A5A32] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{page.label}</span>
                </motion.button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onSwitchToMobilePreview}
              className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#F4F1EA] px-3.5 py-2 text-xs font-extrabold text-[#3A5A32] border border-[#3A5A32]/15 transition cursor-pointer"
            >
              <Smartphone className="h-3.5 w-3.5 text-[#4A7031]" />
              <span>Mobile UI</span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('auth')}
              className="flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/12 hover:bg-[#3A5A32] hover:text-white transition cursor-pointer"
            >
              {currentUser ? <User className="h-3.5 w-3.5" /> : <LogIn className="h-3.5 w-3.5" />}
              <span className="hidden xl:inline">{currentUser ? currentUser.name.split(' ')[0] : 'Login'}</span>
            </button>

            <button
              type="button"
              onClick={() => onGoToTrack()}
              className="relative flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/12 hover:bg-[#3A5A32] hover:text-white transition cursor-pointer"
            >
              <Truck className="h-4 w-4" />
              <span className="hidden sm:inline">Track</span>
              {bookings.length > 0 && (
                <span className="flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#4A7031] px-1 text-[10px] font-extrabold text-white">
                  {bookings.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => onStartBooking('home-cleaning')}
              className="group inline-flex items-center gap-2 rounded-full bg-[#3A5A32] hover:bg-[#1F331B] pl-4 pr-1.5 py-1.5 text-xs font-bold text-white shadow-md transition cursor-pointer"
            >
              <span>Get a Quote</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#1F331B] transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Edge-to-Edge Content Container with Smooth Route Transitions */}
      <main className="mx-auto max-w-[1380px] px-5 sm:px-8 pt-6 pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            variants={pageTransitionVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
        {route === 'service-detail' && (
          <ServiceDetailPage
            service={activeDetailService}
            isFavorite={favorites.includes(activeDetailService.id)}
            onToggleFavorite={onToggleFavorite}
            onBack={() => navigateTo('services')}
            onBookService={(srv) => onStartBooking(mapServiceToJourneyId(srv.id))}
          />
        )}

        {route === 'book' && (
          <BookingJourneyPage
            initialServiceId={bookingInitialService}
            staffList={staffList}
            currentUser={currentUser}
            onExit={() => navigateTo('home')}
            onBookingCreated={onBookingCreated}
            onGoToTrack={(id) => onGoToTrack(id)}
          />
        )}

        {route === 'track' && (
          <TrackBookingPage
            bookings={bookings}
            initialBookingId={trackBookingId}
            onStartNewBooking={() => onStartBooking('home-cleaning')}
            onSelectBookingId={(id) => onGoToTrack(id)}
            onLocalBookingUpdate={onLocalBookingUpdate}
          />
        )}

        {route === 'history' && (
          <UserHistoryPage
            currentUser={currentUser}
            bookings={bookings}
            onGoToAuth={() => navigateTo('auth')}
            onGoToTrack={(id) => onGoToTrack(id)}
            onStartBooking={() => onStartBooking('home-cleaning')}
          />
        )}

        {route === 'auth' && (
          <AuthPage
            currentUser={currentUser}
            onAuthSuccess={onAuthSuccess}
            onGoToHistory={() => navigateTo('history')}
          />
        )}

        {route === 'about' && (
          <AboutPageContent onOpenCart={() => onStartBooking('home-cleaning')} />
        )}

        {route === 'services' && renderServicesCatalog()}
        {route === 'gallery' && <GalleryPageContent />}
        {route === 'contact' && <ContactPageContent />}

        {route === 'home' && (
          <>
            <ServiceBannerCarousel
              variant="desktop"
              onSelectService={(id) => {
                const match = CLEANING_SERVICES.find((s) => s.id === id);
                if (match) onOpenServiceDetail(match);
                else onStartBooking(mapServiceToJourneyId(id));
              }}
              onQuickQuote={() => onStartBooking('home-cleaning')}
            />

            {renderServicesCatalog()}

            {/* How It Works */}
            <section className="mt-16 rounded-[28px] bg-[#F4F1EA] p-6 sm:p-10 border border-[#3A5A32]/10">
              <div className="max-w-xl">
                <span className="text-xs font-bold uppercase tracking-widest text-[#4A7031]">
                  How It Works
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1F331B]">
                  Book. Clean. Enjoy.
                </h2>
              </div>

              <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {PROCESS_STEPS.map((item, index) => (
                  <motion.div
                    key={item.step}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ delay: index * 0.08 }}
                    className="rounded-3xl bg-white p-5 border border-[#3A5A32]/10 shadow-sm"
                  >
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2D4726] to-[#4A7031] text-xs font-extrabold text-white">
                      {item.step}
                    </span>
                    <h3 className="mt-4 text-base font-extrabold text-[#1F331B]">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#3A5A32]/75">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Hyderabad Service Areas + Testimonials */}
            <motion.section
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              <motion.div
                variants={fadeUpItem}
                className="lg:col-span-5 rounded-[28px] bg-gradient-to-br from-[#1F331B] to-[#3A5A32] p-6 sm:p-8 text-white flex flex-col justify-between"
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#C7D3B5]">
                    <MapPin className="h-3.5 w-3.5" />
                    Service Areas
                  </span>
                  <h2 className="mt-2 text-2xl font-extrabold">Home Cleaning Across Hyderabad</h2>
                  <p className="mt-2 text-xs text-[#E7EFE0]/85">
                    Same-day slots available across 14+ neighborhoods ({SSV_BUSINESS.hours}).
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {HYDERABAD_AREAS.map((area) => (
                      <span
                        key={area}
                        className="rounded-full bg-white/12 border border-white/15 px-3 py-1 text-[11px] font-bold text-[#E7EFE0]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <motion.a
                    whileTap={SSV_TAP}
                    href={SSV_BUSINESS.phoneHref}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#1F331B]"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#4A7031]" />
                    {SSV_BUSINESS.phoneDisplay}
                  </motion.a>
                  <motion.a
                    whileTap={SSV_TAP}
                    href={SSV_BUSINESS.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#4A7031] border border-white/20 px-4 py-2 text-xs font-extrabold text-white"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp Now
                  </motion.a>
                </div>
              </motion.div>

              <motion.div
                variants={fadeUpItem}
                className="lg:col-span-7 rounded-[28px] bg-[#F4F1EA] p-6 sm:p-8 border border-[#3A5A32]/10"
              >
                <span className="text-xs font-bold uppercase tracking-widest text-[#4A7031]">
                  Testimonials
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-[#1F331B]">
                  What Hyderabad Homeowners Say
                </h2>

                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {SSV_TESTIMONIALS.map((t, idx) => (
                    <motion.div
                      key={t.name}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{ duration: 0.28, delay: idx * 0.06, ease: SSV_EASE }}
                      whileHover={{ y: -3 }}
                      className="flex flex-col justify-between rounded-2xl bg-white p-4 border border-[#3A5A32]/10 shadow-sm"
                    >
                      <p className="text-xs leading-relaxed text-[#1F331B]/80">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                      <div className="mt-4 flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4A7031]/15 text-xs font-extrabold text-[#3A5A32]">
                          {t.initial}
                        </span>
                        <div>
                          <p className="text-xs font-extrabold text-[#1F331B]">{t.name}</p>
                          <p className="text-[10px] font-semibold text-[#4A7031]">{t.area}</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </motion.section>

            {/* FAQ Section */}
            <section className="mt-14">
              <div className="text-center max-w-xl mx-auto">
                <span className="text-xs font-bold uppercase tracking-widest text-[#4A7031]">
                  Questions &amp; Answers
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1F331B]">
                  Frequently Asked Questions
                </h2>
              </div>

              <div className="mt-7 max-w-3xl mx-auto space-y-3">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl bg-white border border-[#3A5A32]/10 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-extrabold text-[#1F331B] cursor-pointer"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#4A7031] transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.22 }}
                            className="px-5 pb-4 text-xs leading-relaxed text-[#3A5A32]/75"
                          >
                            {item.a}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
          </motion.div>
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-14 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#3A5A32]/12 pt-6 text-xs text-[#3A5A32]/75">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="SSV Home Cleaning Services" className="h-9 w-auto" />
            <span className="font-semibold">
              © 2026 {SSV_BUSINESS.name} • {SSV_BUSINESS.city}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-bold text-[#1F331B]">
            {NAV_PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => navigateTo(p.id)}
                className="hover:text-[#4A7031] cursor-pointer"
              >
                {p.label}
              </button>
            ))}
            <a
              href={SSV_BUSINESS.phoneHref}
              className="inline-flex items-center gap-1.5 text-[#4A7031]"
            >
              <Phone className="h-3.5 w-3.5" />
              {SSV_BUSINESS.phoneDisplay}
            </a>
          </div>
        </footer>
      </main>
    </div>
  );
}
