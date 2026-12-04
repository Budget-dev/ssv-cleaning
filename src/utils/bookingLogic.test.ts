import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bookingsToCsv,
  buildCalendarMonthGrid,
  buildCrmCustomerDirectory,
  calculateBookingPricing,
  computeCrmMetrics,
  filterAdminBookings,
  findMatchingBooking,
  formatBookingDateShort,
  formatRelativeTime,
  getDiscountPercent,
  getNextBookingStatus,
  getPathForRoute,
  mapServiceToJourneyId,
  parseRouteFromPath,
  validateCustomerStep,
  validateScheduleStep,
} from './bookingLogic';
import {
  DEFAULT_BOOKINGS,
  DEFAULT_STAFF,
  type BookingRecord,
  type UserProfile,
} from '../data/bookingData';

test('parseRouteFromPath resolves /admin, /track/:id, and /service/:id cleanly', () => {
  assert.deepEqual(parseRouteFromPath('/admin'), {
    route: 'admin',
    trackId: null,
    serviceId: null,
  });
  assert.deepEqual(parseRouteFromPath('/admin/bookings'), {
    route: 'admin',
    trackId: null,
    serviceId: null,
  });
  assert.deepEqual(parseRouteFromPath('/track/ssv-hyd-123456'), {
    route: 'track',
    trackId: 'SSV-HYD-123456',
    serviceId: null,
  });
  assert.deepEqual(parseRouteFromPath('/service/full-home-deep-clean'), {
    route: 'service-detail',
    trackId: null,
    serviceId: 'full-home-deep-clean',
  });
  assert.deepEqual(parseRouteFromPath('/unknown-page'), {
    route: 'home',
    trackId: null,
    serviceId: null,
  });
  assert.equal(getPathForRoute('admin'), '/admin');
  assert.equal(getPathForRoute('home'), '/');
  assert.equal(
    getPathForRoute('service-detail', 'full-home-deep-clean'),
    '/service/full-home-deep-clean'
  );
});

test('mapServiceToJourneyId routes cleaning and gardening services properly', () => {
  assert.equal(mapServiceToJourneyId('home-gardening-lawn-care'), 'garden-maintenance');
  assert.equal(mapServiceToJourneyId('full-home-deep-clean'), 'deep-cleaning');
  assert.equal(mapServiceToJourneyId('modular-kitchen-degrease'), 'home-cleaning');
});

test('calculateBookingPricing computes base, add-ons, 5% GST, and 10% SSV discount', () => {
  const result = calculateBookingPricing(
    { id: '2bhk', label: '2 BHK', basePrice: 2000 },
    { id: 'deep', label: 'Deep cleaning', desc: '', multiplier: 1.0 },
    [{ price: 500 }, { price: 500 }]
  );
  // subtotal = 3000, GST = 150, discount = 300, total = 2850
  assert.equal(result.isQuoteRequest, false);
  assert.equal(result.baseAdjusted, 2000);
  assert.equal(result.addonsTotal, 1000);
  assert.equal(result.subtotal, 3000);
  assert.equal(result.gstAmount, 150);
  assert.equal(result.discountAmount, 300);
  assert.equal(result.finalTotal, 2850);
});

test('calculateBookingPricing returns zeroed breakdown for quote requests', () => {
  const result = calculateBookingPricing(
    { id: 'custom', label: 'Custom', basePrice: 0, requiresQuote: true },
    { id: 'deep', label: 'Deep', desc: '', multiplier: 1.2 },
    [{ price: 499 }]
  );
  assert.equal(result.isQuoteRequest, true);
  assert.equal(result.finalTotal, 0);
});

test('validateScheduleStep enforces address and 6-digit PIN code', () => {
  assert.ok(validateScheduleStep({ houseNo: '', streetArea: 'Gachibowli', pinCode: '500032' }));
  assert.ok(validateScheduleStep({ houseNo: 'Flat 201', streetArea: '', pinCode: '500032' }));
  assert.ok(validateScheduleStep({ houseNo: 'Flat 201', streetArea: 'Gachibowli', pinCode: '500' }));
  assert.equal(
    validateScheduleStep({ houseNo: 'Flat 201', streetArea: 'Gachibowli', pinCode: '500032' }),
    null
  );
});

test('validateCustomerStep enforces name, 10-digit mobile, and OTP verification', () => {
  assert.ok(validateCustomerStep({ fullName: 'A', mobile: '9848012345', otpVerified: true }));
  assert.ok(validateCustomerStep({ fullName: 'Anitha', mobile: '98480', otpVerified: true }));
  assert.ok(validateCustomerStep({ fullName: 'Anitha', mobile: '+91 98480 12345', otpVerified: false }));
  assert.equal(
    validateCustomerStep({ fullName: 'Anitha Reddy', mobile: '+91 98480 12345', otpVerified: true }),
    null
  );
});

test('getNextBookingStatus advances through all 5 stages and stops at Completed', () => {
  assert.equal(getNextBookingStatus('Confirmed'), 'Assigned');
  assert.equal(getNextBookingStatus('Assigned'), 'On the way');
  assert.equal(getNextBookingStatus('On the way'), 'Started');
  assert.equal(getNextBookingStatus('Started'), 'Completed');
  assert.equal(getNextBookingStatus('Completed'), null);
});

test('filterAdminBookings matches status and search across ID, customer, and area', () => {
  const sample: BookingRecord[] = [
    {
      bookingId: 'SSV-HYD-842190',
      serviceId: 'deep-cleaning',
      serviceTitle: 'Deep Cleaning',
      propertySize: '3 BHK',
      workType: 'Full house cleaning',
      additionalServices: [],
      address: {
        tag: 'Home',
        pinCode: '500032',
        houseNo: 'Flat 402',
        streetArea: 'Gachibowli',
        landmark: 'Near Park',
        city: 'Hyderabad',
      },
      date: 'Sat, Dec 5',
      timeSlot: '9:00 AM – 11:00 AM',
      customer: { name: 'Anitha Reddy', mobile: '+91 98480 12345', otpVerified: true, instructions: '', photos: [] },
      pricing: { estimatedPrice: 4200, isQuoteRequest: false },
      paymentMethod: 'UPI',
      status: 'Confirmed',
      createdAt: '2026-12-04T10:00:00.000Z',
    },
    {
      bookingId: 'SSV-HYD-901244',
      serviceId: 'garden-maintenance',
      serviceTitle: 'Garden Maintenance',
      propertySize: 'Medium garden',
      workType: 'Complete garden cleanup',
      additionalServices: [],
      address: {
        tag: 'Home',
        pinCode: '500033',
        houseNo: 'Villa 9',
        streetArea: 'Jubilee Hills',
        landmark: 'Road No 36',
        city: 'Hyderabad',
      },
      date: 'Sun, Dec 6',
      timeSlot: '11:00 AM – 1:00 PM',
      customer: { name: 'Vikram Rao', mobile: '+91 99890 44112', otpVerified: true, instructions: '', photos: [] },
      pricing: { estimatedPrice: 2350, isQuoteRequest: false },
      paymentMethod: 'Cash',
      status: 'On the way',
      createdAt: '2026-12-04T09:00:00.000Z',
    },
  ];

  assert.equal(filterAdminBookings(sample, 'All', '').length, 2);
  assert.equal(filterAdminBookings(sample, 'Confirmed', '').length, 1);
  assert.equal(filterAdminBookings(sample, 'All', 'jubilee').length, 1);
  assert.equal(filterAdminBookings(sample, 'All', '842190')[0].customer.name, 'Anitha Reddy');
});

test('formatRelativeTime formats minutes, hours, and days', () => {
  const now = Date.parse('2026-12-04T12:00:00.000Z');
  assert.equal(formatRelativeTime('2026-12-04T11:45:00.000Z', now), '15m ago');
  assert.equal(formatRelativeTime('2026-12-04T09:00:00.000Z', now), '3h ago');
  assert.equal(formatRelativeTime('2026-12-02T12:00:00.000Z', now), '2d ago');
});

test('buildCalendarMonthGrid computes Monday-first calendar offsets and active dates', () => {
  const refToday = new Date(2026, 11, 4); // Dec 4, 2026 (Friday)
  const dec = buildCalendarMonthGrid(2026, 11, refToday);
  assert.equal(dec.monthLabel, 'December 2026');
  assert.equal(dec.leadingEmpty, 1); // Dec 1, 2026 is Tuesday -> 1 empty Mon slot
  assert.equal(dec.days.length, 31);
  assert.equal(dec.days[2].isPast, true); // Dec 3 < Dec 4
  assert.equal(dec.days[3].isToday, true); // Dec 4
  assert.equal(dec.days[5].shortLabel, formatBookingDateShort(new Date(2026, 11, 6)));
});

test('findMatchingBooking matches full ID, partial ID, phone, and returns null when unmatched', () => {
  const sample: BookingRecord[] = [
    {
      bookingId: 'SSV-HYD-842190',
      serviceId: 'deep-cleaning',
      serviceTitle: 'Deep Cleaning',
      propertySize: '3 BHK',
      workType: 'Full house cleaning',
      additionalServices: [],
      address: {
        tag: 'Home',
        pinCode: '500032',
        houseNo: 'Flat 402',
        streetArea: 'Gachibowli',
        landmark: 'Near Park',
        city: 'Hyderabad',
      },
      date: 'Sat, Dec 5',
      timeSlot: '9:00 AM – 11:00 AM',
      customer: {
        name: 'Anitha Reddy',
        mobile: '+91 98480 41290',
        otpVerified: true,
        instructions: '',
        photos: [],
      },
      pricing: { estimatedPrice: 4200, isQuoteRequest: false },
      paymentMethod: 'UPI',
      status: 'Confirmed',
      createdAt: '2026-12-04T10:00:00.000Z',
    },
    {
      bookingId: 'SSV-HYD-901244',
      serviceId: 'garden-maintenance',
      serviceTitle: 'Garden Maintenance',
      propertySize: 'Medium garden',
      workType: 'Complete garden cleanup',
      additionalServices: [],
      address: {
        tag: 'Home',
        pinCode: '500033',
        houseNo: 'Villa 9',
        streetArea: 'Jubilee Hills',
        landmark: 'Road No 36',
        city: 'Hyderabad',
      },
      date: 'Sun, Dec 6',
      timeSlot: '11:00 AM – 1:00 PM',
      customer: {
        name: 'Vikram Rao',
        mobile: '+91 99890 44112',
        otpVerified: true,
        instructions: '',
        photos: [],
      },
      pricing: { estimatedPrice: 2350, isQuoteRequest: false },
      paymentMethod: 'Cash',
      status: 'On the way',
      createdAt: '2026-12-04T09:00:00.000Z',
    },
  ];

  assert.equal(findMatchingBooking(sample, '')?.bookingId, 'SSV-HYD-842190');
  assert.equal(findMatchingBooking(sample, '901244')?.bookingId, 'SSV-HYD-901244');
  assert.equal(findMatchingBooking(sample, '9989044112')?.customer.name, 'Vikram Rao');
  assert.equal(findMatchingBooking(sample, 'INVALID999'), null);
  assert.equal(findMatchingBooking([], '842190'), null);
});

test('getDiscountPercent computes whole-percentage savings', () => {
  assert.equal(getDiscountPercent(1999, 2499), 20);
  assert.equal(getDiscountPercent(2499, 3299), 24);
  assert.equal(getDiscountPercent(1500, 1500), 0);
});

test('buildCrmCustomerDirectory merges registered users with booking customers and computes LTV', () => {
  const users: UserProfile[] = [
    {
      uid: 'u-anitha',
      name: 'Anitha Reddy',
      email: 'anitha@example.com',
      phone: '+91 98480 41290',
      role: 'customer',
      savedLocations: [
        {
          tag: 'Home',
          streetArea: 'Narsingi, Gachibowli',
          pinCode: '500032',
          city: 'Hyderabad',
          lat: 17.3924,
          lng: 78.3612,
          savedAt: '2026-12-04T08:00:00.000Z',
        },
      ],
      createdAt: '2026-12-01T08:00:00.000Z',
    },
  ];

  const directory = buildCrmCustomerDirectory(users, DEFAULT_BOOKINGS);
  // DEFAULT_BOOKINGS has 3 distinct customers; Anitha matches registered user by normalized 10-digit phone
  assert.equal(directory.length, 3);
  const anitha = directory.find((c) => c.uid === 'u-anitha');
  assert.ok(anitha);
  assert.equal(anitha.accountType, 'Registered');
  assert.equal(anitha.totalBookings, 1);
  assert.equal(anitha.totalSpend, 5650);

  const venkatesh = directory.find((c) => c.name === 'Venkatesh Rao');
  assert.ok(venkatesh);
  assert.equal(venkatesh.accountType, 'Guest Booking');
  assert.equal(venkatesh.totalSpend, 2658);
});

test('computeCrmMetrics calculates total revenue, unassigned count, and service slices', () => {
  const metrics = computeCrmMetrics(DEFAULT_BOOKINGS, DEFAULT_STAFF, []);
  assert.equal(metrics.totalBookings, 3);
  assert.equal(metrics.totalRevenue, 5650 + 2658 + 3156);
  assert.equal(metrics.unassignedJobs, 1);
  assert.equal(metrics.availableStaffCount, 3);
  assert.equal(metrics.totalStaffCount, 4);
  assert.equal(metrics.revenueByService.length, 3);
  assert.equal(metrics.areaBreakdown.length, 3);
});

test('bookingsToCsv produces valid CSV header and escaped rows', () => {
  const csv = bookingsToCsv(DEFAULT_BOOKINGS);
  const lines = csv.split('\n');
  assert.equal(lines.length, DEFAULT_BOOKINGS.length + 1);
  assert.ok(lines[0].startsWith('Booking ID,Created At,Customer Name'));
  assert.ok(lines[1].includes('SSV-HYD-842190'));
  assert.ok(lines[1].includes('"Flat 604') || lines[1].includes('"Narsingi, Gachibowli"'));
});


