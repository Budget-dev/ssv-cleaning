import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarPlus,
  Heart,
  Home,
  LogIn,
  Menu,
  MessageCircle,
  Monitor,
  Phone,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  User,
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
import { AdminStaffPage, TrackBookingPage } from './TrackingAndAdminPages';
import { AuthPage } from './AuthPage';
import { UserHistoryPage } from './UserHistoryPage';

type SortMode = 'popular' | 'price-low' | 'price-high';

interface MobileExperienceProps {
  route: ActiveRoute;
  setRoute: (r: ActiveRoute) => void;
  favorites: string[];
  bookings: BookingRecord[];
  staffList: StaffMember[];
  usersList: UserProfile[];
  currentUser: UserProfile | null;
  bookingInitialService: JourneyServiceId;
  trackBookingId: string | null;
  onToggleFavorite: (id: string) => void;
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

export function MobileExperience({
  route,
  setRoute,
  favorites,
  bookings,
  staffList,
  usersList,
  currentUser,
  bookingInitialService,
  trackBookingId,
  onToggleFavorite,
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

  const handleSelectServiceCard = (service: CleaningService) => {
    setShowSavedTab(false);
    onStartBooking(mapServiceToJourneyId(service.id));
  };

  const renderSearchAndCatalog = () => (
    <>
      {/* Search Input + Filter Button */}
      <div className="flex items-center gap-2.5">
        <label className="flex flex-1 items-center gap-2.5 rounded-full bg-white px-4 py-2.5 shadow-sm border border-[#3A5A32]/12">
          <Search className="h-4 w-4 text-[#3A5A32]/55 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Deep clean, sofa, garden..."
            className="w-full bg-transparent text-xs font-semibold text-[#1F331B] placeholder:text-[#3A5A32]/45 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-[#3A5A32]/50 hover:text-[#1F331B]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>

        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          aria-label="Filter services"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1F331B] shadow-sm border border-[#3A5A32]/12 cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4" />
        </button>
      </div>

      {/* Automated Swiping Service Banner Carousel on Home only */}
      {route === 'home' && (
        <ServiceBannerCarousel
          variant="mobile"
          onSelectService={(id) => onStartBooking(mapServiceToJourneyId(id))}
        />
      )}

      {/* Categories Horizontal Strip */}
      <section>
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[15px] font-extrabold text-[#1F331B]">Categories</h2>
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className="text-xs font-bold text-[#4A7031] cursor-pointer"
          >
            See all
          </button>
        </div>

        <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
          {SERVICE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 transition cursor-pointer border ${
                  active
                    ? 'bg-[#3A5A32] text-white border-[#3A5A32] shadow-sm'
                    : 'bg-white text-[#1F331B] border-[#3A5A32]/10'
                }`}
              >
                <img
                  src={cat.thumb}
                  alt={cat.shortLabel}
                  className="h-7 w-7 rounded-xl object-cover shrink-0"
                />
                <span className="text-xs font-bold whitespace-nowrap">{cat.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Popular / Filtered Services 2-Column Grid */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-[15px] font-extrabold text-[#1F331B]">
            {selectedCategory === 'all'
              ? 'Hyderabad Services'
              : SERVICE_CATEGORIES.find((c) => c.id === selectedCategory)?.label}
          </h2>
          <span className="text-[11px] font-bold text-[#3A5A32]/60">
            {filteredServices.length} available
          </span>
        </div>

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
      </section>
    </>
  );

  return (
    <div className="min-h-screen w-full bg-[#FAF8F3] text-[#1F331B] flex flex-col">
      {/* Normal Full-Width Sticky Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between bg-[#FAF8F3]/95 backdrop-blur-md px-4 py-3 border-b border-[#3A5A32]/10">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1F331B] shadow-sm border border-[#3A5A32]/10 cursor-pointer"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            setShowSavedTab(false);
            setRoute('home');
          }}
          className="flex items-center gap-2 cursor-pointer"
        >
          <img src="/logo.png" alt="SSV Home Cleaning" className="h-9 w-auto object-contain" />
        </button>

        <div className="flex items-center gap-2">
          {onSwitchToDesktop && (
            <button
              type="button"
              onClick={onSwitchToDesktop}
              aria-label="Switch to Desktop View"
              className="flex h-10 items-center gap-1 rounded-full bg-white px-3 text-xs font-bold text-[#3A5A32] border border-[#3A5A32]/15 cursor-pointer"
            >
              <Monitor className="h-3.5 w-3.5" />
              <span>Desktop</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setShowSavedTab(false);
              setRoute('auth');
            }}
            aria-label="Account or Login"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1F331B] shadow-sm border border-[#3A5A32]/10 cursor-pointer"
          >
            {currentUser ? <User className="h-4.5 w-4.5 text-[#4A7031]" /> : <LogIn className="h-4.5 w-4.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setShowSavedTab(false);
              onGoToTrack();
            }}
            aria-label="Track bookings"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1F331B] shadow-sm border border-[#3A5A32]/10 cursor-pointer"
          >
            <Truck className="h-4.5 w-4.5" />
            {bookings.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#4A7031] px-1 text-[10px] font-extrabold text-white">
                {bookings.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Mobile Content */}
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-3 pb-28 space-y-5">
        {showSavedTab ? (
          <section className="pt-1 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1F331B]">Saved Services</h2>
              <span className="text-xs font-bold text-[#4A7031]">{savedServices.length} saved</span>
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
            onGoToAdmin={() => setRoute('admin')}
          />
        ) : route === 'admin' ? (
          <AdminStaffPage
            compact
            bookings={bookings}
            staffList={staffList}
            usersList={usersList}
            onLocalBookingUpdate={onLocalBookingUpdate}
            onLocalBookingDelete={onLocalBookingDelete}
            onLocalStaffToggle={onLocalStaffToggle}
            onLocalStaffAdd={onLocalStaffAdd}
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
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#4A7031]">
                SSV Services Catalog
              </span>
              <h1 className="text-xl font-extrabold text-[#1F331B]">All Cleaning &amp; Garden Services</h1>
            </div>
            {renderSearchAndCatalog()}
          </div>
        ) : (
          <>
            {renderSearchAndCatalog()}

            {/* Hyderabad Areas & Quick Contact */}
            <section className="rounded-3xl bg-white p-4 border border-[#3A5A32]/10">
              <p className="text-xs font-extrabold text-[#1F331B]">
                Serving 14+ Hyderabad Areas
              </p>
              <p className="mt-1 text-[11px] text-[#3A5A32]/75 leading-relaxed">
                {HYDERABAD_AREAS.slice(0, 8).join(' • ')} &amp; more.
              </p>
              <div className="mt-3 flex gap-2">
                <a
                  href={SSV_BUSINESS.phoneHref}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-[#3A5A32] py-2.5 text-[11px] font-bold text-white"
                >
                  <Phone className="h-3 w-3" />
                  Call Now
                </a>
                <a
                  href={SSV_BUSINESS.whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-[#4A7031] py-2.5 text-[11px] font-bold text-white"
                >
                  <MessageCircle className="h-3 w-3" />
                  WhatsApp
                </a>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Fixed Bottom Navigation Bar (Normal Mobile UI/UX) */}
      {route !== 'book' && (
        <nav
          aria-label="Mobile bottom navigation"
          className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#3A5A32]/12 bg-white/95 backdrop-blur-md px-3 py-2 shadow-[0_-8px_24px_rgba(31,51,27,0.08)]"
        >
          <div className="mx-auto flex max-w-md items-center justify-between">
            {(
              [
                { id: 'home', label: 'Home', icon: Home },
                { id: 'book', label: 'Book', icon: CalendarPlus },
                { id: 'track', label: 'Track', icon: Truck },
                { id: 'saved', label: 'Saved', icon: Heart },
                { id: 'admin', label: 'Admin', icon: ShieldCheck },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const isActive =
                (item.id === 'saved' && showSavedTab) ||
                (!showSavedTab && route === item.id);
              return (
                <button
                  key={item.id}
                  type="button"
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
                  className={`flex flex-col sm:flex-row items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                    isActive ? 'bg-[#3A5A32] text-white' : 'text-[#3A5A32]/65'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Filter Bottom Sheet */}
      <AnimatePresence>
        {filterOpen && (
          <div className="fixed inset-0 z-50 flex items-end bg-[#1F331B]/40 backdrop-blur-[2px]">
            <div className="flex-1 h-full" onClick={() => setFilterOpen(false)} />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="w-full rounded-t-[28px] bg-white p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-[#1F331B]">Sort &amp; Filter</h3>
                <button
                  type="button"
                  onClick={() => setFilterOpen(false)}
                  className="rounded-full bg-[#F4F1EA] p-1.5 text-[#1F331B]"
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
                    className={`rounded-xl py-2 text-xs font-bold transition cursor-pointer ${
                      sortMode === opt.id
                        ? 'bg-[#3A5A32] text-white'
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
                className="w-full rounded-full bg-[#4A7031] py-3 text-xs font-extrabold text-white cursor-pointer"
              >
                Apply Filters
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Side Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 flex bg-[#1F331B]/40 backdrop-blur-[2px]">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="flex h-full w-64 flex-col justify-between bg-white p-5 shadow-2xl"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#3A5A32]/10">
                  <img src="/logo.png" alt="SSV Home Cleaning" className="h-10 w-auto" />
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-full bg-[#F4F1EA] p-1.5 text-[#1F331B]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-1">
                  {(
                    [
                      { id: 'home', label: 'Home & Overview' },
                      { id: 'services', label: 'All Services' },
                      { id: 'book', label: 'Book Service' },
                      { id: 'track', label: 'Track Booking' },
                      { id: 'history', label: 'My Booking History' },
                      { id: 'auth', label: currentUser ? `Account (${currentUser.name.split(' ')[0]})` : 'Login / Sign Up' },
                      { id: 'admin', label: 'Admin Portal' },
                      { id: 'about', label: 'About Us' },
                      { id: 'gallery', label: 'Work Gallery' },
                      { id: 'contact', label: 'Contact & Quote' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setShowSavedTab(false);
                        if (p.id === 'book') onStartBooking('home-cleaning');
                        else setRoute(p.id);
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                        route === p.id
                          ? 'bg-[#3A5A32] text-white'
                          : 'text-[#1F331B] hover:bg-[#F4F1EA]'
                      }`}
                    >
                      <span>{p.label}</span>
                      <span>→</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <a
                  href={SSV_BUSINESS.phoneHref}
                  className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#F4F1EA] py-2.5 text-xs font-extrabold text-[#3A5A32]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#4A7031]" />
                  {SSV_BUSINESS.phoneDisplay}
                </a>
                {onSwitchToDesktop && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onSwitchToDesktop();
                    }}
                    className="w-full rounded-full bg-[#3A5A32] py-2.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Desktop Website View
                  </button>
                )}
              </div>
            </motion.div>
            <div className="flex-1" onClick={() => setMenuOpen(false)} />
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
