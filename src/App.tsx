import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import {
  DEFAULT_STAFF,
  type BookingRecord,
  type JourneyServiceId,
  type StaffMember,
  type UserProfile,
} from './data/bookingData';
import { initAnalytics } from './lib/firebase';
import {
  seedStaffIfNeeded,
  subscribeToAuth,
  subscribeToBookings,
  subscribeToStaff,
  subscribeToUsers,
} from './lib/bookingStore';
import { DesktopExperience } from './components/DesktopExperience';
import { MobileExperience } from './components/MobileExperience';

export type ActiveRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'gallery'
  | 'contact'
  | 'book'
  | 'track'
  | 'history'
  | 'auth'
  | 'admin';

const VALID_ROUTES: ActiveRoute[] = [
  'home',
  'about',
  'services',
  'gallery',
  'contact',
  'book',
  'track',
  'history',
  'auth',
  'admin',
];

function parseLocationRoute(): { route: ActiveRoute; trackId: string | null } {
  if (typeof window === 'undefined') return { route: 'home', trackId: null };
  const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const segments = rawPath ? rawPath.split('/') : [];
  const first = segments[0] || '';
  if (first === 'track' && segments[1]) {
    return { route: 'track', trackId: segments[1].toUpperCase() };
  }
  const matched = VALID_ROUTES.includes(first as ActiveRoute)
    ? (first as ActiveRoute)
    : 'home';
  return { route: matched, trackId: null };
}

function getPathForRoute(nextRoute: ActiveRoute, trackId?: string | null): string {
  if (nextRoute === 'home') return '/';
  if (nextRoute === 'track' && trackId) return `/track/${encodeURIComponent(trackId)}`;
  return `/${nextRoute}`;
}

export function mapServiceToJourneyId(serviceId?: string): JourneyServiceId {
  if (!serviceId) return 'home-cleaning';
  if (serviceId.includes('garden')) return 'garden-maintenance';
  if (serviceId.includes('deep') || serviceId.includes('move-in')) return 'deep-cleaning';
  return 'home-cleaning';
}

export function App() {
  const initialLoc = parseLocationRoute();
  const [route, setRouteState] = useState<ActiveRoute>(initialLoc.route);
  const [bookingInitialService, setBookingInitialService] =
    useState<JourneyServiceId>('home-cleaning');
  const [trackBookingId, setTrackBookingId] = useState<string | null>(initialLoc.trackId);

  const [favorites, setFavorites] = useState<string[]>([
    'full-home-deep-clean',
    'sofa-upholstery-shampoo',
  ]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [staffList, setStaffList] = useState<StaffMember[]>(DEFAULT_STAFF);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [forceMobilePreview, setForceMobilePreview] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const setRoute = (nextRoute: ActiveRoute, nextTrackId?: string | null) => {
    setRouteState(nextRoute);
    const targetPath = getPathForRoute(
      nextRoute,
      nextRoute === 'track' ? nextTrackId ?? trackBookingId : undefined
    );
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseLocationRoute();
      setRouteState(parsed.route);
      if (parsed.trackId) setTrackBookingId(parsed.trackId);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const checkViewport = () => setIsMobileViewport(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    initAnalytics();
    seedStaffIfNeeded();

    const unsubBookings = subscribeToBookings((list) => {
      setBookings(list);
    });
    const unsubStaff = subscribeToStaff((list) => {
      setStaffList(list);
    });
    const unsubUsers = subscribeToUsers((list) => {
      setUsersList(list);
    });
    const unsubAuth = subscribeToAuth((_fbUser, profile) => {
      setCurrentUser(profile);
    });

    return () => {
      unsubBookings();
      unsubStaff();
      unsubUsers();
      unsubAuth();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleStartBooking = (journeyId: JourneyServiceId = 'home-cleaning') => {
    setBookingInitialService(journeyId);
    setRoute('book');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookingCreated = (newBooking: BookingRecord) => {
    setBookings((prev) => {
      if (prev.some((b) => b.bookingId === newBooking.bookingId)) return prev;
      return [newBooking, ...prev];
    });
    setTrackBookingId(newBooking.bookingId);
    showToast(`Booking ${newBooking.bookingId} saved to Firebase!`);
  };

  const handleGoToTrack = (bookingId?: string) => {
    if (bookingId) setTrackBookingId(bookingId);
    setRoute('track', bookingId ?? trackBookingId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLocalBookingUpdate = (bookingId: string, updates: Partial<BookingRecord>) => {
    setBookings((prev) =>
      prev.map((b) => (b.bookingId === bookingId ? { ...b, ...updates } : b))
    );
    showToast(`Updated ${bookingId}`);
  };

  const handleLocalBookingDelete = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.bookingId !== bookingId));
    showToast(`Deleted ${bookingId}`);
  };

  const handleLocalStaffToggle = (staffId: string, available: boolean) => {
    setStaffList((prev) =>
      prev.map((s) => (s.id === staffId ? { ...s, available } : s))
    );
  };

  const handleLocalStaffAdd = (member: StaffMember) => {
    setStaffList((prev) => [...prev, member]);
    showToast(`Added ${member.name} to crew`);
  };

  const sharedProps = {
    route,
    setRoute,
    favorites,
    bookings,
    staffList,
    usersList,
    currentUser,
    bookingInitialService,
    trackBookingId,
    onToggleFavorite: handleToggleFavorite,
    onStartBooking: handleStartBooking,
    onBookingCreated: handleBookingCreated,
    onGoToTrack: handleGoToTrack,
    onLocalBookingUpdate: handleLocalBookingUpdate,
    onLocalBookingDelete: handleLocalBookingDelete,
    onLocalStaffToggle: handleLocalStaffToggle,
    onLocalStaffAdd: handleLocalStaffAdd,
    onAuthSuccess: (profile: UserProfile) => {
      setCurrentUser(profile);
      showToast(`Signed in as ${profile.name}`);
      setRoute('history');
    },
  };

  return (
    <>
      {isMobileViewport || forceMobilePreview ? (
        <MobileExperience
          {...sharedProps}
          onSwitchToDesktop={
            forceMobilePreview ? () => setForceMobilePreview(false) : undefined
          }
        />
      ) : (
        <DesktopExperience
          {...sharedProps}
          onSwitchToMobilePreview={() => setForceMobilePreview(true)}
        />
      )}

      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="fixed bottom-20 md:bottom-6 left-1/2 z-[60] -translate-x-1/2 flex items-center gap-2 rounded-full bg-[#1F331B] px-4 py-2.5 text-xs font-bold text-white shadow-xl border border-white/15"
          >
            <CheckCircle2 className="h-4 w-4 text-[#A3B18A] shrink-0" />
            <span className="whitespace-nowrap">{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default App;
