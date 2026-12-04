import type {
  BookingRecord,
  BookingTrackingStatus,
  JourneyServiceId,
  RequirementOption,
  WorkTypeOption,
} from '../data/bookingData';
import { TRACKING_STATUS_ORDER } from '../data/bookingData';

export type ActiveRoute =
  | 'home'
  | 'about'
  | 'services'
  | 'service-detail'
  | 'gallery'
  | 'contact'
  | 'book'
  | 'track'
  | 'history'
  | 'auth'
  | 'admin';

export const VALID_ROUTES: ActiveRoute[] = [
  'home',
  'about',
  'services',
  'service-detail',
  'gallery',
  'contact',
  'book',
  'track',
  'history',
  'auth',
  'admin',
];

export function parseRouteFromPath(pathname: string): {
  route: ActiveRoute;
  trackId: string | null;
  serviceId: string | null;
} {
  const rawPath = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  const segments = rawPath ? rawPath.split('/') : [];
  const first = segments[0] || '';

  if (first === 'track' && segments[1]) {
    return {
      route: 'track',
      trackId: decodeURIComponent(segments[1]).toUpperCase(),
      serviceId: null,
    };
  }
  if (first === 'service' && segments[1]) {
    return {
      route: 'service-detail',
      trackId: null,
      serviceId: decodeURIComponent(segments[1]),
    };
  }
  if (first === 'admin') {
    return { route: 'admin', trackId: null, serviceId: null };
  }
  const matched = VALID_ROUTES.includes(first as ActiveRoute)
    ? (first as ActiveRoute)
    : 'home';
  return { route: matched, trackId: null, serviceId: null };
}

export function getPathForRoute(
  nextRoute: ActiveRoute,
  paramId?: string | null
): string {
  if (nextRoute === 'home') return '/';
  if (nextRoute === 'track' && paramId) return `/track/${encodeURIComponent(paramId)}`;
  if (nextRoute === 'service-detail' && paramId) return `/service/${encodeURIComponent(paramId)}`;
  return `/${nextRoute}`;
}

export function mapServiceToJourneyId(serviceId?: string): JourneyServiceId {
  if (!serviceId) return 'home-cleaning';
  if (serviceId.includes('garden') || serviceId.includes('lawn')) return 'garden-maintenance';
  if (serviceId.includes('deep') || serviceId.includes('move-in')) return 'deep-cleaning';
  return 'home-cleaning';
}

export interface BookingPricingBreakdown {
  isQuoteRequest: boolean;
  baseAdjusted: number;
  addonsTotal: number;
  subtotal: number;
  gstAmount: number;
  discountAmount: number;
  finalTotal: number;
}

export function calculateBookingPricing(
  selectedReq: RequirementOption,
  selectedWork: WorkTypeOption,
  selectedAddons: { price: number }[]
): BookingPricingBreakdown {
  if (selectedReq.requiresQuote) {
    return {
      isQuoteRequest: true,
      baseAdjusted: 0,
      addonsTotal: 0,
      subtotal: 0,
      gstAmount: 0,
      discountAmount: 0,
      finalTotal: 0,
    };
  }

  const baseAdjusted = Math.round(selectedReq.basePrice * selectedWork.multiplier);
  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.price, 0);
  const subtotal = baseAdjusted + addonsTotal;
  const gstAmount = Math.round(subtotal * 0.05);
  const discountAmount = Math.round(subtotal * 0.1);
  const finalTotal = Math.max(0, subtotal + gstAmount - discountAmount);

  return {
    isQuoteRequest: false,
    baseAdjusted,
    addonsTotal,
    subtotal,
    gstAmount,
    discountAmount,
    finalTotal,
  };
}

export function validateScheduleStep(input: {
  pinCode: string;
  houseNo: string;
  streetArea: string;
}): string | null {
  if (!input.houseNo.trim()) return 'Please enter your House / Flat number.';
  if (!input.streetArea.trim()) return 'Please enter your Street or Locality in Hyderabad.';
  if (!/^\d{6}$/.test(input.pinCode.trim())) {
    return 'Please enter a valid 6-digit Hyderabad PIN code.';
  }
  return null;
}

export function validateCustomerStep(input: {
  fullName: string;
  mobile: string;
  otpVerified: boolean;
}): string | null {
  if (input.fullName.trim().length < 2) {
    return 'Please enter your full name.';
  }
  const digits = input.mobile.replace(/\D/g, '');
  if (digits.length < 10) {
    return 'Please enter a valid 10-digit mobile number.';
  }
  if (!input.otpVerified) {
    return 'Please verify your mobile number to receive booking updates.';
  }
  return null;
}

export function getNextBookingStatus(
  current: BookingTrackingStatus
): BookingTrackingStatus | null {
  const idx = TRACKING_STATUS_ORDER.indexOf(current);
  if (idx < 0 || idx >= TRACKING_STATUS_ORDER.length - 1) return null;
  return TRACKING_STATUS_ORDER[idx + 1];
}

export function filterAdminBookings(
  bookings: BookingRecord[],
  statusFilter: 'All' | BookingTrackingStatus,
  searchQuery: string
): BookingRecord[] {
  const q = searchQuery.trim().toLowerCase();
  return bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesQuery =
      !q ||
      b.bookingId.toLowerCase().includes(q) ||
      b.customer.name.toLowerCase().includes(q) ||
      b.customer.mobile.toLowerCase().includes(q) ||
      b.serviceTitle.toLowerCase().includes(q) ||
      b.address.streetArea.toLowerCase().includes(q) ||
      b.address.pinCode.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
}

export function formatRelativeTime(isoDate: string, nowMs: number = Date.now()): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) return 'Recently';
  const diffMins = Math.max(0, Math.floor((nowMs - parsed) / 60000));
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export interface CalendarDayCell {
  isoKey: string;
  dayNum: number;
  shortLabel: string;
  isPast: boolean;
  isToday: boolean;
  hasSlotDot: boolean;
}

export interface CalendarMonthGrid {
  year: number;
  month: number;
  monthLabel: string;
  leadingEmpty: number;
  days: CalendarDayCell[];
}

export function formatBookingDateShort(date: Date): string {
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function buildCalendarMonthGrid(
  year: number,
  month: number,
  todayDate: Date = new Date()
): CalendarMonthGrid {
  const todayMidnight = new Date(
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayDate.getDate()
  ).getTime();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayJs = new Date(year, month, 1).getDay();
  const leadingEmpty = (firstDayJs + 6) % 7; // Monday-first column alignment
  const monthLabel = new Date(year, month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const days: CalendarDayCell[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    const dtMs = dt.getTime();
    const isPast = dtMs < todayMidnight;
    const isToday = dtMs === todayMidnight;
    // Highlight prime/featured available slots across the month with subtle indicator dots
    const hasSlotDot = !isPast && d % 2 === 0;
    days.push({
      isoKey: `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      dayNum: d,
      shortLabel: formatBookingDateShort(dt),
      isPast,
      isToday,
      hasSlotDot: hasSlotDot || isToday,
    });
  }

  return {
    year,
    month,
    monthLabel,
    leadingEmpty,
    days,
  };
}

export function findMatchingBooking(
  bookings: BookingRecord[],
  rawQuery: string
): BookingRecord | null {
  if (bookings.length === 0) return null;
  const q = rawQuery.trim().toLowerCase();
  if (!q) return bookings[0];

  const digitsQuery = q.replace(/\D/g, '');

  const exactIdMatch = bookings.find((b) => b.bookingId.toLowerCase() === q);
  if (exactIdMatch) return exactIdMatch;

  return (
    bookings.find((b) => {
      if (b.bookingId.toLowerCase().includes(q)) return true;
      if (digitsQuery.length >= 4) {
        const phoneDigits = b.customer.mobile.replace(/\D/g, '');
        if (phoneDigits.includes(digitsQuery)) return true;
      }
      if (q.length >= 3 && b.customer.name.toLowerCase().includes(q)) return true;
      return false;
    }) || null
  );
}

export function getDiscountPercent(basePrice: number, originalPrice: number): number {
  if (originalPrice <= 0 || basePrice >= originalPrice) return 0;
  return Math.round(((originalPrice - basePrice) / originalPrice) * 100);
}
