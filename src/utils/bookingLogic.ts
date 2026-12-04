import type {
  BookingRecord,
  BookingTrackingStatus,
  JourneyServiceId,
  RequirementOption,
  StaffMember,
  UserProfile,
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

export interface ServiceRevenueSlice {
  serviceId: JourneyServiceId;
  serviceTitle: string;
  revenue: number;
  count: number;
  sharePercent: number;
}

export interface AreaDemandRow {
  area: string;
  count: number;
  revenue: number;
}

export interface CrmMetrics {
  totalBookings: number;
  totalRevenue: number;
  completedRevenue: number;
  activeJobs: number;
  unassignedJobs: number;
  completedJobs: number;
  completionRate: number;
  avgOrderValue: number;
  availableStaffCount: number;
  totalStaffCount: number;
  registeredUsersCount: number;
  uniqueCustomersCount: number;
  statusCounts: Record<BookingTrackingStatus, number>;
  revenueByService: ServiceRevenueSlice[];
  areaBreakdown: AreaDemandRow[];
  dailyTrend: { label: string; count: number; revenue: number }[];
}

export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length > 10) return digits.slice(-10);
  return digits;
}

export interface CrmCustomerRecord {
  customerKey: string;
  uid?: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  accountType: 'Registered' | 'Guest Booking';
  totalBookings: number;
  totalSpend: number;
  lastBookingDate: string;
  lastServiceTitle: string;
  primaryArea: string;
  savedLocationsCount: number;
  bookings: BookingRecord[];
  createdAt: string;
}

export function buildCrmCustomerDirectory(
  usersList: UserProfile[],
  bookings: BookingRecord[]
): CrmCustomerRecord[] {
  const map = new Map<string, CrmCustomerRecord>();

  const findKeyForBooking = (b: BookingRecord): string => {
    const emailNorm = b.userEmail?.trim().toLowerCase() || '';
    const phoneNorm = normalizePhoneDigits(b.customer.mobile);

    for (const [key, rec] of map.entries()) {
      if (b.userId && rec.uid && rec.uid === b.userId) return key;
      if (emailNorm && rec.email && rec.email.toLowerCase() === emailNorm) return key;
      if (phoneNorm.length >= 10 && normalizePhoneDigits(rec.phone) === phoneNorm) return key;
    }
    if (b.userId) return `uid:${b.userId}`;
    if (emailNorm) return `email:${emailNorm}`;
    if (phoneNorm.length >= 6) return `phone:${phoneNorm}`;
    return `name:${b.customer.name.trim().toLowerCase() || b.bookingId}`;
  };

  for (const user of usersList) {
    const key = `uid:${user.uid}`;
    map.set(key, {
      customerKey: key,
      uid: user.uid,
      name: user.name || 'SSV Customer',
      email: user.email || '',
      phone: user.phone || '',
      role: user.role || 'customer',
      accountType: 'Registered',
      totalBookings: 0,
      totalSpend: 0,
      lastBookingDate: '',
      lastServiceTitle: 'No bookings yet',
      primaryArea: user.savedLocations?.[0]?.streetArea || 'Hyderabad',
      savedLocationsCount: user.savedLocations?.length || 0,
      bookings: [],
      createdAt: user.createdAt,
    });
  }

  const sortedBookings = [...bookings].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  for (const booking of sortedBookings) {
    const key = findKeyForBooking(booking);
    const existing = map.get(key);
    const spend = booking.pricing.isQuoteRequest ? 0 : booking.pricing.estimatedPrice;

    if (existing) {
      existing.totalBookings += 1;
      existing.totalSpend += spend;
      existing.bookings.push(booking);
      if (!existing.phone && booking.customer.mobile) {
        existing.phone = booking.customer.mobile;
      }
      if (!existing.lastBookingDate) {
        existing.lastBookingDate = booking.date;
        existing.lastServiceTitle = booking.serviceTitle;
      }
      if (existing.primaryArea === 'Hyderabad' && booking.address.streetArea) {
        existing.primaryArea = booking.address.streetArea;
      }
    } else {
      map.set(key, {
        customerKey: key,
        uid: booking.userId,
        name: booking.customer.name,
        email: booking.userEmail || '',
        phone: booking.customer.mobile,
        role: 'customer',
        accountType: booking.userId ? 'Registered' : 'Guest Booking',
        totalBookings: 1,
        totalSpend: spend,
        lastBookingDate: booking.date,
        lastServiceTitle: booking.serviceTitle,
        primaryArea: booking.address.streetArea || 'Hyderabad',
        savedLocationsCount: booking.address.coords ? 1 : 0,
        bookings: [booking],
        createdAt: booking.createdAt,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) => {
    if (b.totalSpend !== a.totalSpend) return b.totalSpend - a.totalSpend;
    if (b.totalBookings !== a.totalBookings) return b.totalBookings - a.totalBookings;
    return a.name.localeCompare(b.name);
  });
}

export function computeCrmMetrics(
  bookings: BookingRecord[],
  staffList: StaffMember[],
  usersList: UserProfile[]
): CrmMetrics {
  const statusCounts: Record<BookingTrackingStatus, number> = {
    Confirmed: 0,
    Assigned: 0,
    'On the way': 0,
    Started: 0,
    Completed: 0,
  };

  let totalRevenue = 0;
  let completedRevenue = 0;
  let unassignedJobs = 0;
  let pricedCount = 0;

  const serviceMap = new Map<
    JourneyServiceId,
    { serviceTitle: string; revenue: number; count: number }
  >();
  const areaMap = new Map<string, { count: number; revenue: number }>();

  for (const b of bookings) {
    statusCounts[b.status] = (statusCounts[b.status] || 0) + 1;
    const price = b.pricing.isQuoteRequest ? 0 : b.pricing.estimatedPrice;
    if (!b.pricing.isQuoteRequest && price > 0) {
      totalRevenue += price;
      pricedCount += 1;
    }
    if (b.status === 'Completed') {
      completedRevenue += price;
    }
    if (!b.assignedStaff && b.status !== 'Completed') {
      unassignedJobs += 1;
    }

    const srvEntry = serviceMap.get(b.serviceId);
    if (srvEntry) {
      srvEntry.revenue += price;
      srvEntry.count += 1;
    } else {
      serviceMap.set(b.serviceId, {
        serviceTitle: b.serviceTitle,
        revenue: price,
        count: 1,
      });
    }

    const rawArea = b.address.streetArea?.split(',').pop()?.trim() || 'Hyderabad';
    const areaEntry = areaMap.get(rawArea);
    if (areaEntry) {
      areaEntry.count += 1;
      areaEntry.revenue += price;
    } else {
      areaMap.set(rawArea, { count: 1, revenue: price });
    }
  }

  const completedJobs = statusCounts.Completed;
  const activeJobs = bookings.length - completedJobs;
  const completionRate =
    bookings.length > 0 ? Math.round((completedJobs / bookings.length) * 100) : 0;
  const avgOrderValue = pricedCount > 0 ? Math.round(totalRevenue / pricedCount) : 0;

  const revenueByService: ServiceRevenueSlice[] = Array.from(serviceMap.entries())
    .map(([serviceId, info]) => ({
      serviceId,
      serviceTitle: info.serviceTitle,
      revenue: info.revenue,
      count: info.count,
      sharePercent:
        totalRevenue > 0 ? Math.round((info.revenue / totalRevenue) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue || b.count - a.count);

  const areaBreakdown: AreaDemandRow[] = Array.from(areaMap.entries())
    .map(([area, info]) => ({ area, count: info.count, revenue: info.revenue }))
    .sort((a, b) => b.count - a.count || b.revenue - a.revenue);

  const dayBuckets = new Map<string, { label: string; count: number; revenue: number }>();
  for (const b of bookings) {
    const label = b.date.replace(/,\s*/, ' · ') || 'Scheduled';
    const price = b.pricing.isQuoteRequest ? 0 : b.pricing.estimatedPrice;
    const prev = dayBuckets.get(label);
    if (prev) {
      prev.count += 1;
      prev.revenue += price;
    } else {
      dayBuckets.set(label, { label, count: 1, revenue: price });
    }
  }
  const dailyTrend = Array.from(dayBuckets.values()).slice(0, 7);

  const customers = buildCrmCustomerDirectory(usersList, bookings);

  return {
    totalBookings: bookings.length,
    totalRevenue,
    completedRevenue,
    activeJobs,
    unassignedJobs,
    completedJobs,
    completionRate,
    avgOrderValue,
    availableStaffCount: staffList.filter((s) => s.available).length,
    totalStaffCount: staffList.length,
    registeredUsersCount: usersList.length,
    uniqueCustomersCount: customers.length,
    statusCounts,
    revenueByService,
    areaBreakdown,
    dailyTrend,
  };
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function bookingsToCsv(bookings: BookingRecord[]): string {
  const headers = [
    'Booking ID',
    'Created At',
    'Customer Name',
    'Mobile',
    'Service',
    'Property Size',
    'Work Type',
    'Schedule Date',
    'Time Slot',
    'Area',
    'PIN Code',
    'Status',
    'Assigned Staff',
    'Payment Method',
    'Amount (INR)',
  ];

  const rows = bookings.map((b) => [
    b.bookingId,
    b.createdAt,
    b.customer.name,
    b.customer.mobile,
    b.serviceTitle,
    b.propertySize,
    b.workType,
    b.date,
    b.timeSlot,
    b.address.streetArea,
    b.address.pinCode,
    b.status,
    b.assignedStaff?.name || 'Unassigned',
    b.paymentMethod,
    b.pricing.isQuoteRequest ? 'Quote' : b.pricing.estimatedPrice,
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\n');
}
