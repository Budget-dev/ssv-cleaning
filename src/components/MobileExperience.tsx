import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Check,
  ChevronRight,
  Clock,
  Heart,
  History,
  Home,
  Image as ImageIcon,
  Info,
  Leaf,
  MapPin,
  Menu,
  MessageCircle,
  Monitor,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Truck,
  User,
  Wrench,
  X,
} from 'lucide-react';
import {
  CLEANING_SERVICES,
  HYDERABAD_AREAS,
  SERVICE_CATEGORIES,
  SSV_BUSINESS,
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
import { SSV_EASE, SSV_SPRING, SSV_TAP, pageTransitionVariants } from '../utils/motion';

type SortMode = 'popular' | 'price-low' | 'price-high';

interface MobileExperienceProps {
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
  onSwitchToDesktop?: () => void;
}

const CATEGORY_META: Record<ServiceCategoryId, string> = {
  all: '8 Services',
  'deep-cleaning': 'From ₹2,499',
  kitchen: 'From ₹1,299',
  bathroom: 'From ₹699',
  sofa: 'From ₹799',
  gardening: 'From ₹999',
  'water-tank': 'From ₹899',
};

export function MobileExperience({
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
  onSwitchToDesktop,
}: MobileExperienceProps) {
  const [showSavedTab, setShowSavedTab] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategoryId>('all');
  const [categoriesExpanded, setCategoriesExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('popular');
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = CLEANING_SERVICES.filter((srv) => {
      const matchesCat = selectedCategory === 'all' || srv.category === selectedCategory;
      const matchesQuery =
        !q ||
        srv.title.toLowerCase().includes(q) ||
        srv.categoryLabel.toLowerCase().includes(q) ||
        srv.shortDesc.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });

    if (sortMode === 'price-low') return [...list].sort((a, b) => a.basePrice - b.basePrice);
    if (sortMode === 'price-high') return [...list].sort((a, b) => b.basePrice - a.basePrice);
    return list;
  }, [selectedCategory, searchQuery, sortMode]);

  const savedServices = useMemo(
    () => CLEANING_SERVICES.filter((s) => favorites.includes(s.id)),
    [favorites]
  );

  const activeDetailService =
    CLEANING_SERVICES.find((s) => s.id === selectedServiceId) || CLEANING_SERVICES[0];

  const handleSelectServiceCard = (service: CleaningService) => {
    setShowSavedTab(false);
    onOpenServiceDetail(service);
  };

  const renderSearchAndCatalog = () => (
    <>
      {/* Location Context + Search Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-0.5 text-[11px] font-semibold text-[#3A5A32]/75">
          <span className="inline-flex items-center gap-1.5 text-[#1F331B] font-bold">
            <MapPin className="h-3.5 w-3.5 text-[#4A7031]" />
            Hyderabad, Telangana
          </span>
          <span className="inline-flex items-center gap-1 text-[#4A7031]">
            <Clock className="h-3 w-3" />
            Same-day slots
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <label className="flex flex-1 min-h-[44px] items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2 shadow-[0_2px_10px_rgba(31,51,27,0.04)] border border-[#3A5A32]/12 focus-within:border-[#4A7031] transition">
            <Search className="h-4 w-4 text-[#3A5A32]/55 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search deep clean, kitchen, sofa..."
              className="w-full bg-transparent text-[13px] font-medium text-[#1F331B] placeholder:text-[#3A5A32]/45 outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#3A5A32]/60 hover:text-[#1F331B]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>

          <button
            type="button"
            onClick={() => setFilterOpen(true)}
            aria-label="Sort and filter services"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#1F331B] shadow-[0_2px_10px_rgba(31,51,27,0.04)] border border-[#3A5A32]/12 active:scale-95 transition cursor-pointer"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Automated Swiping Service Banner Carousel on Home only */}
      {route === 'home' && (
        <ServiceBannerCarousel
          variant="mobile"
          onSelectService={(id) => {
            const match = CLEANING_SERVICES.find((s) => s.id === id);
            if (match) onOpenServiceDetail(match);
            else onStartBooking(mapServiceToJourneyId(id));
          }}
        />
      )}

      {/* Enhanced Visual Categories Section */}
      <section aria-label="Service categories" className="space-y-3">
        <div className="flex items-end justify-between px-0.5">
          <div>
            <h2 className="text-[16px] font-extrabold text-[#1F331B] tracking-tight">
              Browse Categories
            </h2>
            <p className="text-[11px] font-medium text-[#3A5A32]/65">
              Tap a specialty to filter services
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCategoriesExpanded((prev) => !prev)}
            className="min-h-[36px] inline-flex items-center gap-0.5 px-2 text-xs font-bold text-[#4A7031] cursor-pointer"
          >
            <span>{categoriesExpanded ? 'Show strip' : 'See all'}</span>
            <ChevronRight
              className={`h-3.5 w-3.5 transition-transform ${
                categoriesExpanded ? 'rotate-90' : ''
              }`}
            />
          </button>
        </div>

        <div
          className={
            categoriesExpanded
              ? 'grid grid-cols-3 gap-2.5 pt-0.5'
              : 'flex gap-2.5 overflow-x-auto py-1.5 -mx-4 px-4 snap-x snap-mandatory no-scrollbar'
          }
        >
          {SERVICE_CATEGORIES.map((cat, idx) => {
            const active = selectedCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.03, ease: SSV_EASE }}
                whileTap={SSV_TAP}
                onClick={() => setSelectedCategory(cat.id)}
                className={`group relative flex flex-col overflow-hidden rounded-2xl p-1.5 text-left transition-colors cursor-pointer ${
                  categoriesExpanded ? 'w-full' : 'w-[104px] shrink-0 snap-start'
                } ${
                  active
                    ? 'bg-[#EDF2E7] ring-2 ring-[#3A5A32] shadow-[0_6px_16px_rgba(58,90,50,0.14)]'
                    : 'bg-white border border-[#3A5A32]/10 shadow-[0_2px_8px_rgba(31,51,27,0.04)]'
                }`}
              >
                <div className="relative h-[66px] w-full overflow-hidden rounded-xl bg-[#ECE7DC]">
                  {cat.id === 'all' ? (
                    <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-0.5 bg-white">
                      <img
                        src="/images/deep-cleaning.jpg"
                        alt="Deep Cleaning"
                        className="h-full w-full object-cover"
                      />
                      <img
                        src="/images/kitchen-cleaning.jpg"
                        alt="Kitchen Cleaning"
                        className="h-full w-full object-cover"
                      />
                      <img
                        src="/images/bathroom-cleaning.jpg"
                        alt="Bathroom Cleaning"
                        className="h-full w-full object-cover"
                      />
                      <img
                        src="/images/gardening.jpg"
                        alt="Home Gardening"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <img
                      src={cat.thumb}
                      alt={cat.label}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F331B]/35 via-transparent to-transparent" />
                  {active && (
                    <motion.span
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      transition={SSV_SPRING}
                      className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#3A5A32] text-white shadow"
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </motion.span>
                  )}
                </div>
                <div className="px-1 pt-2 pb-1">
                  <p className="text-[12px] font-extrabold leading-tight truncate text-[#1F331B]">
                    {cat.shortLabel}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold text-[#4A7031] tabular-nums truncate">
                    {CATEGORY_META[cat.id]}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Popular / Filtered Services 2-Column Grid */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-[16px] font-extrabold text-[#1F331B] tracking-tight">
            {selectedCategory === 'all'
              ? 'Popular in Hyderabad'
              : SERVICE_CATEGORIES.find((c) => c.id === selectedCategory)?.label}
          </h2>
          <span className="text-[11px] font-semibold text-[#3A5A32]/65 tabular-nums">
            {filteredServices.length} available
          </span>
        </div>

        {filteredServices.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center border border-[#3A5A32]/10 space-y-2">
            <p className="text-xs font-bold text-[#1F331B]">No matching services found</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="rounded-full bg-[#3A5A32] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                compact
                isFavorite={favorites.includes(service.id)}
                onToggleFavorite={onToggleFavorite}
                onSelect={handleSelectServiceCard}
                onQuickAdd={handleSelectServiceCard}
              />
            ))}
          </div>
        )}
      </section>
    </>
  );

  if (route === 'admin') {
    return (
      <AdminCrmDashboard
        compact
        bookings={bookings}
        staffList={staffList}
        usersList={usersList}
        onBookingCreated={onBookingCreated}
        onStartNewBooking={() => onStartBooking('home-cleaning')}
        onExitAdmin={() => setRoute('home')}
        onSwitchViewportMode={onSwitchToDesktop}
        onLocalBookingUpdate={onLocalBookingUpdate}
        onLocalBookingDelete={onLocalBookingDelete}
        onLocalStaffToggle={onLocalStaffToggle}
        onLocalStaffAdd={onLocalStaffAdd}
      />
    );
  }

  const isImmersiveRoute =
    (route === 'book' || route === 'service-detail') && !showSavedTab;

  return (
    <div className="min-h-screen w-full bg-[#FAF8F3] text-[#1F331B] flex flex-col">
      {/* Clean Mobile Top App Bar (Hidden during focused booking / service detail flow) */}
      {!isImmersiveRoute && (
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-[#FAF8F3]/95 backdrop-blur-md px-4 border-b border-[#3A5A32]/10">
          <motion.button
            type="button"
            whileTap={SSV_TAP}
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#1F331B] shadow-[0_2px_8px_rgba(31,51,27,0.06)] border border-[#3A5A32]/10 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </motion.button>

          <button
            type="button"
            onClick={() => {
              setShowSavedTab(false);
              setRoute('home');
            }}
            aria-label="SSV Home Cleaning Home"
            className="flex items-center justify-center cursor-pointer"
          >
            <img src="/logo.png" alt="SSV Home Cleaning" className="h-9 w-auto object-contain" />
          </button>

          {onSwitchToDesktop ? (
            <motion.button
              type="button"
              whileTap={SSV_TAP}
              onClick={onSwitchToDesktop}
              aria-label="Switch to Desktop View"
              className="flex h-10 items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-[#3A5A32] border border-[#3A5A32]/15 cursor-pointer"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </motion.button>
          ) : (
            <div className="w-11 shrink-0" aria-hidden="true" />
          )}
        </header>
      )}

      {/* Main Mobile Content with Smooth Page Transitions */}
      <main
        className={`flex-1 w-full max-w-2xl mx-auto px-4 pt-3.5 space-y-5 ${
          isImmersiveRoute ? 'pb-6' : 'pb-28'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={showSavedTab ? 'saved' : route === 'service-detail' ? `detail-${selectedServiceId}` : route}
            variants={pageTransitionVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-5"
          >
        {showSavedTab ? (
          <section className="pt-1 space-y-3">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-extrabold text-[#1F331B]">Saved Services</h1>
              <span className="text-xs font-bold text-[#4A7031] tabular-nums">
                {savedServices.length} saved
              </span>
            </div>
            {savedServices.length === 0 ? (
              <div className="rounded-3xl bg-white p-6 text-center text-xs text-[#3A5A32]/70 border border-[#3A5A32]/10">
                No saved services yet. Tap the heart icon on any service to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {savedServices.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    compact
                    isFavorite
                    onToggleFavorite={onToggleFavorite}
                    onSelect={handleSelectServiceCard}
                    onQuickAdd={handleSelectServiceCard}
                  />
                ))}
              </div>
            )}
          </section>
        ) : route === 'service-detail' ? (
          <ServiceDetailPage
            compact
            service={activeDetailService}
            isFavorite={favorites.includes(activeDetailService.id)}
            onToggleFavorite={onToggleFavorite}
            onBack={() => setRoute('home')}
            onBookService={(srv) => onStartBooking(mapServiceToJourneyId(srv.id))}
          />
        ) : route === 'book' ? (
          <BookingJourneyPage
            compact
            initialServiceId={bookingInitialService}
            staffList={staffList}
            currentUser={currentUser}
            onExit={() => setRoute('home')}
            onBookingCreated={onBookingCreated}
            onGoToTrack={(id) => onGoToTrack(id)}
          />
        ) : route === 'track' ? (
          <TrackBookingPage
            compact
            bookings={bookings}
            initialBookingId={trackBookingId}
            onStartNewBooking={() => onStartBooking('home-cleaning')}
            onSelectBookingId={(id) => onGoToTrack(id)}
            onLocalBookingUpdate={onLocalBookingUpdate}
          />
        ) : route === 'history' ? (
          <UserHistoryPage
            compact
            currentUser={currentUser}
            bookings={bookings}
            onGoToAuth={() => setRoute('auth')}
            onGoToTrack={(id) => onGoToTrack(id)}
            onStartBooking={() => onStartBooking('home-cleaning')}
          />
        ) : route === 'auth' ? (
          <AuthPage
            compact
            currentUser={currentUser}
            onAuthSuccess={onAuthSuccess}
            onGoToHistory={() => setRoute('history')}
          />
        ) : route === 'about' ? (
          <AboutPageContent compact onOpenCart={() => onStartBooking('home-cleaning')} />
        ) : route === 'gallery' ? (
          <GalleryPageContent compact />
        ) : route === 'contact' ? (
          <ContactPageContent compact />
        ) : route === 'services' ? (
          <div className="pt-1 space-y-4">
            <div>
              <p className="text-[11px] font-bold text-[#4A7031]">SSV Services Catalog</p>
              <h1 className="text-xl font-extrabold text-[#1F331B] tracking-tight">
                All Cleaning &amp; Garden Services
              </h1>
            </div>
            {renderSearchAndCatalog()}
          </div>
        ) : (
          <>
            {renderSearchAndCatalog()}

            {/* SSV Quality Promise Strip */}
            <section className="rounded-3xl bg-[#F4F1EA] px-4 py-4 border border-[#3A5A32]/10">
              <div className="grid grid-cols-3 divide-x divide-[#3A5A32]/12 text-center">
                <div className="px-2">
                  <ShieldCheck className="mx-auto h-4.5 w-4.5 text-[#3A5A32]" />
                  <p className="mt-1.5 text-[11px] font-extrabold text-[#1F331B]">Verified Crew</p>
                  <p className="text-[10px] text-[#3A5A32]/70">Trained staff</p>
                </div>
                <div className="px-2">
                  <Leaf className="mx-auto h-4.5 w-4.5 text-[#4A7031]" />
                  <p className="mt-1.5 text-[11px] font-extrabold text-[#1F331B]">Eco-Safe</p>
                  <p className="text-[10px] text-[#3A5A32]/70">Pet &amp; kid safe</p>
                </div>
                <div className="px-2">
                  <Sparkles className="mx-auto h-4.5 w-4.5 text-[#3A5A32]" />
                  <p className="mt-1.5 text-[11px] font-extrabold text-[#1F331B]">Upfront Quote</p>
                  <p className="text-[10px] text-[#3A5A32]/70">No hidden fees</p>
                </div>
              </div>
            </section>

            {/* Hyderabad Areas & Quick Contact */}
            <section className="rounded-3xl bg-white p-4.5 border border-[#3A5A32]/10 shadow-[0_2px_10px_rgba(31,51,27,0.04)]">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-[#1F331B]">
                    Serving 14+ Hyderabad Areas
                  </p>
                  <p className="mt-1 text-[11px] text-[#3A5A32]/75 leading-relaxed">
                    {HYDERABAD_AREAS.slice(0, 8).join(' · ')} &amp; more.
                  </p>
                </div>
              </div>
              <div className="mt-3.5 flex gap-2.5">
                <a
                  href={SSV_BUSINESS.phoneHref}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#3A5A32] text-xs font-bold text-white shadow-sm active:scale-[0.98] transition"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Now
                </a>
                <a
                  href={SSV_BUSINESS.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-2xl bg-[#EDF2E7] text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 active:scale-[0.98] transition"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#4A7031]" />
                  WhatsApp
                </a>
              </div>
            </section>
          </>
        )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Framer Motion Bottom Navigation Dock — 4 Clean Customer Tabs (NO Admin) */}
      {!isImmersiveRoute && (
        <div className="pointer-events-none fixed bottom-3 left-3 right-3 z-40 flex justify-center">
          <nav
            aria-label="Mobile bottom navigation"
            className="pointer-events-auto w-full max-w-md rounded-[26px] border border-[#244E1B]/12 bg-white/95 backdrop-blur-xl p-1.5 shadow-[0_14px_34px_rgba(20,45,15,0.16)]"
          >
            <div className="grid grid-cols-4 items-center gap-1">
              {(
                [
                  { id: 'home', label: 'Home', icon: Home, badge: 0 },
                  { id: 'book', label: 'Book', icon: CalendarPlus, badge: 0 },
                  {
                    id: 'track',
                    label: 'Track',
                    icon: Truck,
                    badge: bookings.filter((b) => b.status !== 'Completed').length,
                  },
                  { id: 'saved', label: 'Saved', icon: Heart, badge: savedServices.length },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const isActive =
                  (item.id === 'saved' && showSavedTab) ||
                  (!showSavedTab && route === item.id);
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => {
                      if (item.id === 'saved') {
                        setShowSavedTab(true);
                      } else if (item.id === 'book') {
                        setShowSavedTab(false);
                        onStartBooking('home-cleaning');
                      } else {
                        setShowSavedTab(false);
                        setRoute(item.id);
                      }
                    }}
                    className={`relative flex flex-col items-center justify-center gap-0.5 min-h-[52px] rounded-[20px] transition-colors cursor-pointer ${
                      isActive
                        ? 'text-white'
                        : 'text-[#3A5A32]/70 hover:text-[#142911]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobileBottomTabPill"
                        transition={SSV_SPRING}
                        className="absolute inset-0 rounded-[20px] bg-[#1E4618] shadow-[0_8px_18px_rgba(30,70,24,0.28)]"
                      />
                    )}
                    <motion.span
                      animate={isActive ? { y: -1.5, scale: 1.08 } : { y: 0, scale: 1 }}
                      transition={SSV_SPRING}
                      className="relative z-10 flex items-center justify-center"
                    >
                      <Icon
                        className={`h-[19px] w-[19px] ${
                          isActive ? 'stroke-[2.3]' : 'stroke-[1.9]'
                        }`}
                      />
                      {item.badge > 0 && (
                        <motion.span
                          initial={{ scale: 0.6 }}
                          animate={{ scale: 1 }}
                          transition={SSV_SPRING}
                          className={`absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-extrabold tabular-nums ${
                            isActive
                              ? 'bg-[#68C143] text-white'
                              : 'bg-[#DFF0CE] text-[#1E4618]'
                          }`}
                        >
                          {item.badge}
                        </motion.span>
                      )}
                    </motion.span>
                    <span className="relative z-10 text-[10.5px] font-extrabold tracking-tight whitespace-nowrap">
                      {item.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </nav>
        </div>
      )}

      {/* Sort & Filter Bottom Sheet */}
      <AnimatePresence>
        {filterOpen && (
          <div className="fixed inset-0 z-50 flex flex-col justify-end bg-[#1F331B]/45 backdrop-blur-[2px]">
            <div className="flex-1" onClick={() => setFilterOpen(false)} />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="w-full rounded-t-[28px] bg-white px-5 pt-3 pb-6 shadow-2xl space-y-4"
            >
              <div className="mx-auto h-1.5 w-10 rounded-full bg-[#3A5A32]/20" />
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#1F331B]">Sort Services</h3>
                <button
                  type="button"
                  aria-label="Close sort options"
                  onClick={() => setFilterOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F1EA] text-[#1F331B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'popular', label: 'Popular' },
                    { id: 'price-low', label: 'Price: Low' },
                    { id: 'price-high', label: 'Price: High' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortMode(opt.id)}
                    className={`min-h-[44px] rounded-xl px-2 text-xs font-bold transition cursor-pointer ${
                      sortMode === opt.id
                        ? 'bg-[#3A5A32] text-white shadow-sm'
                        : 'bg-[#F4F1EA] text-[#1F331B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="w-full min-h-[48px] rounded-2xl bg-[#3A5A32] text-sm font-extrabold text-white cursor-pointer"
              >
                Apply Sort
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Left-Side Slide-Out Navigation Drawer (Strictly slides from LEFT, NO Admin link) */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.aside
              aria-label="Mobile navigation drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="relative z-10 flex h-full w-[82%] max-w-[300px] flex-col justify-between bg-[#FAF8F3] shadow-2xl border-r border-[#3A5A32]/12"
            >
              <div className="flex flex-col overflow-y-auto">
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-[#3A5A32]/10">
                  <img src="/logo.png" alt="SSV Home Cleaning" className="h-9 w-auto object-contain" />
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMenuOpen(false)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F1EA] text-[#1F331B] cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </div>

                {/* Account Card inside Left Sidebar */}
                <div className="px-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowSavedTab(false);
                      setRoute('auth');
                      setMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-2xl bg-white p-3.5 text-left border border-[#3A5A32]/10 shadow-xs cursor-pointer"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF2E7] text-[#3A5A32]">
                      <User className="h-5 w-5" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-[#1F331B] truncate">
                        {currentUser ? currentUser.name : 'Customer Account'}
                      </p>
                      <p className="text-[11px] font-medium text-[#4A7031] truncate">
                        {currentUser ? currentUser.email : 'Sign in to save addresses'}
                      </p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-[#3A5A32]/45 shrink-0" />
                  </button>
                </div>

                {/* Navigation Links (NO Admin) */}
                <nav className="px-3 py-4 space-y-1">
                  {(
                    [
                      { id: 'home', label: 'Home & Overview', icon: Home },
                      { id: 'services', label: 'All Services', icon: Wrench },
                      { id: 'book', label: 'Book a Service', icon: CalendarPlus },
                      { id: 'track', label: 'Track Booking', icon: Truck },
                      { id: 'history', label: 'My Booking History', icon: History },
                      { id: 'gallery', label: 'Work Gallery', icon: ImageIcon },
                      { id: 'about', label: 'About SSV', icon: Info },
                      { id: 'contact', label: 'Contact & Support', icon: Phone },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = !showSavedTab && route === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setShowSavedTab(false);
                          if (item.id === 'book') onStartBooking('home-cleaning');
                          else setRoute(item.id);
                          setMenuOpen(false);
                        }}
                        className={`flex w-full min-h-[44px] items-center justify-between rounded-xl px-3.5 text-[13px] font-bold transition cursor-pointer ${
                          active
                            ? 'bg-[#3A5A32] text-white shadow-xs'
                            : 'text-[#1F331B] hover:bg-white'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 ${active ? 'text-white' : 'text-[#4A7031]'}`}
                          />
                          <span>{item.label}</span>
                        </span>
                        <ChevronRight
                          className={`h-3.5 w-3.5 ${
                            active ? 'text-white/80' : 'text-[#3A5A32]/35'
                          }`}
                        />
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Drawer Footer */}
              <div className="border-t border-[#3A5A32]/10 bg-white p-4 space-y-2.5">
                <p className="text-[11px] font-semibold text-[#3A5A32]/70 text-center">
                  {SSV_BUSINESS.hours} · Hyderabad
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={SSV_BUSINESS.phoneHref}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#3A5A32] text-xs font-bold text-white"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call Us
                  </a>
                  <a
                    href={SSV_BUSINESS.whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EDF2E7] text-xs font-bold text-[#1F331B]"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#4A7031]" />
                    WhatsApp
                  </a>
                </div>
                {onSwitchToDesktop && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSwitchToDesktop();
                    }}
                    className="w-full min-h-[40px] rounded-xl bg-[#F4F1EA] text-xs font-bold text-[#1F331B] cursor-pointer"
                  >
                    Switch to Desktop View
                  </button>
                )}
              </div>
            </motion.aside>

            {/* Right Backdrop Scrim */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMenuOpen(false)}
              className="flex-1 bg-[#1F331B]/45 backdrop-blur-[2px]"
            />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
