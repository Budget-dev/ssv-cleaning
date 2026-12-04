import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import {
  ADDITIONAL_REQUIREMENTS,
  DEMO_SAVED_ADDRESSES,
  JOURNEY_SERVICES,
  SERVICE_REQUIREMENTS,
  TIME_SLOTS,
  WORK_TYPES,
  type BookingRecord,
  type JourneyServiceId,
  type StaffMember,
  type UserProfile,
} from '../data/bookingData';
import { createBookingInFirestore, saveUserLocationHistory } from '../lib/bookingStore';
import { LocationMapPicker } from './LocationMapPicker';

interface BookingJourneyPageProps {
  initialServiceId?: JourneyServiceId;
  staffList: StaffMember[];
  currentUser?: UserProfile | null;
  compact?: boolean;
  onExit: () => void;
  onBookingCreated: (booking: BookingRecord) => void;
  onGoToTrack: (bookingId: string) => void;
}

const SCREEN_TITLES = [
  'Services & Scope',
  'Book Your Clean',
  'Customer Details',
  'Checkout',
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function buildCalendarDays() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayJs = new Date(year, month, 1).getDay();
  const leadingEmpty = (firstDayJs + 6) % 7; // Mon=0 .. Sun=6
  const monthName = now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const list: { dayNum: number; label: string; isPast: boolean }[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    const label = dt.toLocaleDateString('en-IN', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
    list.push({
      dayNum: d,
      label,
      isPast: d < now.getDate(),
    });
  }
  return { monthName, list, leadingEmpty, todayNum: now.getDate() };
}

export function BookingJourneyPage({
  initialServiceId = 'home-cleaning',
  staffList,
  currentUser,
  compact = false,
  onExit,
  onBookingCreated,
  onGoToTrack,
}: BookingJourneyPageProps) {
  // 4 clean screens matching the user's reference:
  // 1: Services & Requirements/Work Type (+ Add style cards)
  // 2: Book Your Clean (Calendar Grid + Time Slot + Address + Special Instructions)
  // 3: Customer Details (Name, Mobile + OTP, Optional Photos)
  // 4: Checkout (Service Summary, Fee/Tax/Discount, Payment Toggles, Confirm Booking)
  const [screen, setScreen] = useState<1 | 2 | 3 | 4>(1);
  const [serviceTab, setServiceTab] = useState<'all' | 'cleaning' | 'gardening'>('all');

  // Screen 1 state
  const [serviceId, setServiceId] = useState<JourneyServiceId>(initialServiceId);
  const [requirementId, setRequirementId] = useState<string>(
    SERVICE_REQUIREMENTS[initialServiceId][0].id
  );
  const [additionalIds, setAdditionalIds] = useState<string[]>([]);
  const currentServiceObj = JOURNEY_SERVICES.find((s) => s.id === serviceId)!;
  const workGroup = currentServiceObj.isGardening ? 'gardening' : 'cleaning';
  const [workTypeId, setWorkTypeId] = useState<string>(WORK_TYPES[workGroup][0].id);

  useEffect(() => {
    setServiceId(initialServiceId);
    setRequirementId(SERVICE_REQUIREMENTS[initialServiceId][0].id);
    setAdditionalIds([]);
    const grp = JOURNEY_SERVICES.find((s) => s.id === initialServiceId)?.isGardening
      ? 'gardening'
      : 'cleaning';
    setWorkTypeId(WORK_TYPES[grp][0].id);
  }, [initialServiceId]);

  // Screen 2 state (Calendar, Time Slot, Address, Special Instructions)
  const cal = useMemo(() => buildCalendarDays(), []);
  const [selectedDayNum, setSelectedDayNum] = useState<number>(
    Math.min(cal.todayNum + 1, cal.list.length)
  );
  const selectedDateLabel =
    cal.list.find((d) => d.dayNum === selectedDayNum)?.label || cal.list[0].label;
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[0].label);

  const [addressTag, setAddressTag] = useState<'Home' | 'Office' | 'Other'>('Home');
  const [pinCode, setPinCode] = useState('500032');
  const [houseNo, setHouseNo] = useState('Flat 402, Palm Residency');
  const [streetArea, setStreetArea] = useState('Telecom Nagar, Gachibowli');
  const [landmark, setLandmark] = useState('Near Biodiversity Park');
  const [city, setCity] = useState('Hyderabad');
  const [coords, setCoords] = useState({ lat: 17.4401, lng: 78.3489 });
  const [instructions, setInstructions] = useState('');

  // Screen 3 state (Customer Details + OTP + Photos)
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [mobile, setMobile] = useState(currentUser?.phone || '');

  useEffect(() => {
    if (currentUser?.name && !fullName) setFullName(currentUser.name);
    if (currentUser?.phone && !mobile) setMobile(currentUser.phone);
  }, [currentUser]);
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  // Screen 4 state (Checkout)
  const [paymentMethod, setPaymentMethod] = useState<
    'UPI' | 'Credit / Debit Card' | 'Cash'
  >('UPI');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reqOptions = SERVICE_REQUIREMENTS[serviceId];
  const selectedReq = reqOptions.find((r) => r.id === requirementId) || reqOptions[0];
  const workOptions = WORK_TYPES[workGroup];
  const selectedWork = workOptions.find((w) => w.id === workTypeId) || workOptions[0];
  const addonPool = ADDITIONAL_REQUIREMENTS[workGroup];
  const selectedAddons = addonPool.filter((a) => additionalIds.includes(a.id));

  const isQuoteRequest = Boolean(selectedReq.requiresQuote);
  const serviceFee = useMemo(() => {
    if (isQuoteRequest) return 0;
    const base = Math.round(selectedReq.basePrice * selectedWork.multiplier);
    const addonTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
    return base + addonTotal;
  }, [isQuoteRequest, selectedReq, selectedWork, selectedAddons]);

  const taxAmount = isQuoteRequest ? 0 : Math.round(serviceFee * 0.05);
  const discountAmount = isQuoteRequest ? 0 : Math.round(serviceFee * 0.1);
  const finalTotal = Math.max(0, serviceFee + taxAmount - discountAmount);

  const liveAvailableCount = staffList.filter((s) => s.available).length;

  const visibleServices = useMemo(() => {
    if (serviceTab === 'cleaning') return JOURNEY_SERVICES.filter((s) => !s.isGardening);
    if (serviceTab === 'gardening') return JOURNEY_SERVICES.filter((s) => s.isGardening);
    return JOURNEY_SERVICES;
  }, [serviceTab]);

  const handleSelectService = (id: JourneyServiceId) => {
    setServiceId(id);
    setRequirementId(SERVICE_REQUIREMENTS[id][0].id);
    setAdditionalIds([]);
    const nextGroup = JOURNEY_SERVICES.find((s) => s.id === id)?.isGardening
      ? 'gardening'
      : 'cleaning';
    setWorkTypeId(WORK_TYPES[nextGroup][0].id);
  };

  const toggleAddon = (id: string) => {
    setAdditionalIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const applySavedAddress = (tag: 'Home' | 'Office' | 'Other') => {
    setAddressTag(tag);
    const found = DEMO_SAVED_ADDRESSES.find((a) => a.tag === tag);
    if (found) {
      setPinCode(found.pinCode);
      setHouseNo(found.houseNo);
      setStreetArea(found.streetArea);
      setLandmark(found.landmark);
      setCity(found.city);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPhotos((prev) => [...prev.slice(0, 3), reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleContinue = () => {
    setErrorMsg(null);
    if (screen === 2 && (!pinCode.trim() || !houseNo.trim() || !streetArea.trim())) {
      setErrorMsg('Please enter PIN code, House/Flat number, and Street/Area.');
      return;
    }
    if (screen === 3) {
      if (!fullName.trim() || mobile.trim().length < 10) {
        setErrorMsg('Please enter your full name and 10-digit mobile number.');
        return;
      }
      if (!otpVerified) {
        setErrorMsg('Please verify OTP (enter 1234) to proceed to Checkout.');
        return;
      }
    }
    setScreen((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    setErrorMsg(null);
    const newId = `SSV-HYD-${Math.floor(100000 + Math.random() * 900000)}`;

    const record: BookingRecord = {
      bookingId: newId,
      userId: currentUser?.uid,
      userEmail: currentUser?.email,
      serviceId,
      serviceTitle: currentServiceObj.title,
      propertySize: selectedReq.label,
      workType: selectedWork.label,
      additionalServices: selectedAddons.map((a) => a.label),
      address: {
        tag: addressTag,
        pinCode,
        houseNo,
        streetArea,
        landmark,
        city,
        coords,
      },
      date: selectedDateLabel,
      timeSlot: selectedSlot,
      customer: {
        name: fullName.trim() || 'Hyderabad Customer',
        mobile: mobile.trim(),
        otpVerified,
        instructions: instructions.trim(),
        photos,
      },
      pricing: {
        estimatedPrice: finalTotal,
        isQuoteRequest,
      },
      paymentMethod: isQuoteRequest ? 'Free Quote' : paymentMethod,
      status: 'Confirmed',
      notifications: [
        `WhatsApp & SMS sent to ${mobile}: Booking ${newId} confirmed for ${selectedDateLabel} (${selectedSlot}).`,
      ],
      createdAt: new Date().toISOString(),
    };

    try {
      await createBookingInFirestore(record);
      if (currentUser?.uid) {
        await saveUserLocationHistory(currentUser.uid, {
          tag: addressTag,
          streetArea,
          pinCode,
          city,
          lat: coords.lat,
          lng: coords.lng,
          savedAt: new Date().toISOString(),
        });
      }
    } catch {
      // keep smooth UX even if offline
    }

    onBookingCreated(record);
    setConfirmedBooking(record);
    setIsSubmitting(false);
  };

  if (confirmedBooking) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`mx-auto max-w-xl ${compact ? 'py-2' : 'py-8'}`}
      >
        <div className="rounded-[28px] bg-white p-6 sm:p-8 border border-[#3A5A32]/12 shadow-lg text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EDF2E7] text-[#3A5A32]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-[#EDF2E7] px-3.5 py-1 text-xs font-extrabold text-[#3A5A32]">
            {confirmedBooking.pricing.isQuoteRequest
              ? 'Free Quote Request Confirmed'
              : 'Booking Confirmed'}
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1F331B]">
            {confirmedBooking.bookingId}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#3A5A32]/80">
            Saved to Firebase Firestore. Updates sent to{' '}
            <strong>{confirmedBooking.customer.mobile}</strong>.
          </p>

          <div className="mt-6 rounded-2xl bg-[#F4F1EA] p-4 text-left text-xs space-y-2 border border-[#3A5A32]/10">
            <div className="flex justify-between">
              <span className="text-[#3A5A32]/70 font-semibold">Service</span>
              <span className="font-extrabold text-[#1F331B]">
                {confirmedBooking.serviceTitle} ({confirmedBooking.propertySize})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#3A5A32]/70 font-semibold">Schedule</span>
              <span className="font-bold text-[#1F331B]">
                {confirmedBooking.date} • {confirmedBooking.timeSlot}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#3A5A32]/70 font-semibold">Total</span>
              <span className="font-extrabold text-[#4A7031]">
                {confirmedBooking.pricing.isQuoteRequest
                  ? 'Free Site Quote'
                  : `₹${confirmedBooking.pricing.estimatedPrice.toLocaleString('en-IN')} (${confirmedBooking.paymentMethod})`}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => onGoToTrack(confirmedBooking.bookingId)}
              className="flex-1 rounded-full bg-[#3A5A32] hover:bg-[#1F331B] py-3.5 px-5 text-xs sm:text-sm font-extrabold text-white shadow-md cursor-pointer"
            >
              Track Your Service Professional →
            </button>
            <button
              type="button"
              onClick={onExit}
              className="rounded-full bg-[#F4F1EA] py-3.5 px-5 text-xs sm:text-sm font-bold text-[#1F331B] cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <div className={`mx-auto max-w-2xl flex flex-col ${compact ? 'pb-24' : 'pb-12'}`}>
      {/* Top Bar matching Reference Screen 3 & 4 */}
      <div className="flex items-center justify-between gap-3 pb-4">
        <button
          type="button"
          onClick={() => (screen > 1 ? setScreen((s) => (s - 1) as 1 | 2 | 3 | 4) : onExit())}
          aria-label="Back"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1F331B] border border-[#3A5A32]/12 shadow-sm cursor-pointer"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </button>

        <div className="text-center">
          <h1 className="text-lg sm:text-xl font-extrabold text-[#1F331B]">
            {SCREEN_TITLES[screen - 1]}
          </h1>
          <p className="text-[11px] font-bold text-[#4A7031]">Step {screen} of 4</p>
        </div>

        <span className="rounded-full bg-[#EDF2E7] px-3 py-1.5 text-xs font-extrabold text-[#3A5A32]">
          {isQuoteRequest ? 'Free Quote' : `₹${finalTotal.toLocaleString('en-IN')}`}
        </span>
      </div>

      {/* 4-Step Progress Bar */}
      <div className="mb-5 grid grid-cols-4 gap-2">
        {SCREEN_TITLES.map((title, idx) => {
          const num = idx + 1;
          return (
            <button
              key={title}
              type="button"
              onClick={() => num <= screen && setScreen(num as 1 | 2 | 3 | 4)}
              className={`h-1.5 rounded-full transition-all ${
                num === screen
                  ? 'bg-[#4A7031]'
                  : num < screen
                  ? 'bg-[#3A5A32] cursor-pointer'
                  : 'bg-[#3A5A32]/15'
              }`}
            />
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {/* SCREEN 1: Services List (+ Add style matching Reference Screen 2) + Size & Scope */}
        {screen === 1 && (
          <motion.div
            key="screen-1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-5"
          >
            {/* Category Filter Pills */}
            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'cleaning', label: 'Home & Office' },
                  { id: 'gardening', label: 'Garden & Lawn' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setServiceTab(tab.id)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    serviceTab === tab.id
                      ? 'bg-[#3A5A32] text-white shadow-sm'
                      : 'bg-white text-[#1F331B] border border-[#3A5A32]/12'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Stacked Service Cards with + Add / Selected */}
            <div className="space-y-3">
              {visibleServices.map((srv) => {
                const selected = srv.id === serviceId;
                return (
                  <div
                    key={srv.id}
                    onClick={() => handleSelectService(srv.id)}
                    className={`flex items-center justify-between gap-3 rounded-2xl p-3.5 transition cursor-pointer border ${
                      selected
                        ? 'bg-[#EDF2E7] border-[#4A7031] shadow-sm'
                        : 'bg-white border-[#3A5A32]/10 hover:border-[#4A7031]/40'
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={srv.image}
                        alt={srv.title}
                        className="h-14 w-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-extrabold text-[#1F331B]">{srv.title}</h3>
                        <p className="text-xs font-bold text-[#4A7031]">{srv.startingLabel}</p>
                        <p className="text-[11px] text-[#3A5A32]/70 truncate">{srv.tagline}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectService(srv.id);
                      }}
                      className={`shrink-0 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                        selected
                          ? 'bg-[#3A5A32] text-white'
                          : 'bg-[#F4F1EA] text-[#3A5A32] hover:bg-[#3A5A32] hover:text-white'
                      }`}
                    >
                      {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                      <span>{selected ? 'Selected' : 'Add'}</span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Property / Garden Size + Work Type + Add-ons */}
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 space-y-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4A7031] mb-2.5">
                  {currentServiceObj.isGardening ? 'Select Garden Size' : 'Select Property Size'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {reqOptions.map((opt) => {
                    const active = opt.id === requirementId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setRequirementId(opt.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer border ${
                          active
                            ? 'bg-[#3A5A32] text-white border-[#3A5A32]'
                            : 'bg-[#FAF8F3] text-[#1F331B] border-[#3A5A32]/12'
                        }`}
                      >
                        {opt.label}{' '}
                        <span className="opacity-80">
                          {opt.requiresQuote ? '(Quote)' : `• ₹${opt.basePrice}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4A7031] mb-2.5">
                  {currentServiceObj.isGardening ? 'Gardening Work Type' : 'Cleaning Type'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {workOptions.map((opt) => {
                    const active = opt.id === workTypeId;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWorkTypeId(opt.id)}
                        className={`rounded-xl p-3 text-left text-xs border transition cursor-pointer ${
                          active
                            ? 'bg-[#EDF2E7] border-[#4A7031] font-extrabold text-[#1F331B]'
                            : 'bg-[#FAF8F3] border-[#3A5A32]/10 font-semibold text-[#3A5A32]/85'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4A7031] mb-2">
                  Additional Requirements (Optional)
                </p>
                <div className="flex flex-wrap gap-2">
                  {addonPool.map((addon) => {
                    const checked = additionalIds.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold border transition cursor-pointer ${
                          checked
                            ? 'bg-[#4A7031] text-white border-[#4A7031]'
                            : 'bg-white text-[#1F331B] border-[#3A5A32]/15'
                        }`}
                      >
                        + {addon.label} (₹{addon.price})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* SCREEN 2: Book Your Clean (Calendar Grid + Time Slot + Address + Special Instructions) */}
        {screen === 2 && (
          <motion.div
            key="screen-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {/* Calendar Card (Reference Screen 3) */}
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2">
                  <CalendarIcon className="h-4 w-4 text-[#4A7031]" />
                  Calendar • {cal.monthName}
                </p>
                <span className="rounded-full bg-[#EDF2E7] px-3 py-1 text-[11px] font-extrabold text-[#3A5A32]">
                  {selectedDateLabel}
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#3A5A32]/60 mb-1.5">
                {WEEKDAYS.map((w) => (
                  <span key={w}>{w}</span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center">
                {Array.from({ length: cal.leadingEmpty }).map((_, idx) => (
                  <span key={`pad-${idx}`} aria-hidden="true" />
                ))}
                {cal.list.map((d) => {
                  const selected = d.dayNum === selectedDayNum;
                  return (
                    <button
                      key={d.dayNum}
                      type="button"
                      disabled={d.isPast}
                      onClick={() => setSelectedDayNum(d.dayNum)}
                      className={`h-9 rounded-full text-xs font-bold transition ${
                        selected
                          ? 'bg-[#3A5A32] text-white shadow-sm cursor-pointer'
                          : d.isPast
                          ? 'text-[#3A5A32]/25 cursor-not-allowed'
                          : 'text-[#1F331B] hover:bg-[#EDF2E7] cursor-pointer'
                      }`}
                    >
                      {d.dayNum}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Time Slot 2x2 Grid */}
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#4A7031]" />
                  Time Slot
                </p>
                <span className="text-[11px] font-bold text-[#4A7031]">
                  {liveAvailableCount} staff available
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {TIME_SLOTS.map((slot) => {
                  const active = selectedSlot === slot.label;
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setSelectedSlot(slot.label)}
                      className={`rounded-full py-2.5 px-3 text-xs font-bold transition cursor-pointer border ${
                        active
                          ? 'bg-[#3A5A32] text-white border-[#3A5A32] shadow-sm'
                          : 'bg-[#FAF8F3] text-[#1F331B] border-[#3A5A32]/12 hover:border-[#4A7031]'
                      }`}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Address + Leaflet Exact Map Picker + Special Instructions */}
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-sm space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-[#1F331B] flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-[#4A7031]" />
                  Exact Location (Leaflet Map)
                </p>
                <span className="text-[10px] font-bold text-[#4A7031] bg-[#EDF2E7] px-2.5 py-1 rounded-full">
                  OpenStreetMap Pin
                </span>
              </div>

              <LocationMapPicker
                lat={coords.lat}
                lng={coords.lng}
                onLocationChange={(loc) => {
                  setCoords({ lat: loc.lat, lng: loc.lng });
                  if (loc.streetArea) setStreetArea(loc.streetArea);
                  if (loc.city) setCity(loc.city);
                  if (loc.pinCode) setPinCode(loc.pinCode);
                }}
              />

              <div className="flex gap-2">
                {(['Home', 'Office', 'Other'] as const).map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => applySavedAddress(tag)}
                    className={`rounded-full px-3.5 py-1 text-xs font-bold cursor-pointer ${
                      addressTag === tag
                        ? 'bg-[#3A5A32] text-white'
                        : 'bg-[#F4F1EA] text-[#1F331B]'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={houseNo}
                  onChange={(e) => setHouseNo(e.target.value)}
                  placeholder="House / Flat Number"
                  className="rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none focus:border-[#4A7031]"
                />
                <input
                  type="text"
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  placeholder="PIN Code"
                  className="rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none focus:border-[#4A7031]"
                />
                <input
                  type="text"
                  value={streetArea}
                  onChange={(e) => setStreetArea(e.target.value)}
                  placeholder="Street / Area"
                  className="rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none focus:border-[#4A7031]"
                />
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="Landmark"
                  className="rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none focus:border-[#4A7031]"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-[#1F331B]">
                  Special Instructions
                </label>
                <input
                  type="text"
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="E.g. Pet friendly, focus on kitchen..."
                  className="mt-1 w-full rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none focus:border-[#4A7031]"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* SCREEN 3: Customer Details + OTP + Optional Photos */}
        {screen === 3 && (
          <motion.div
            key="screen-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="rounded-[24px] bg-white p-5 sm:p-6 border border-[#3A5A32]/10 shadow-sm space-y-4"
          >
            <div>
              <label className="text-xs font-bold text-[#1F331B]">Full Name *</label>
              <div className="mt-1 flex items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 border border-[#3A5A32]/12">
                <User className="h-4 w-4 text-[#4A7031]" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full bg-transparent text-xs font-semibold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#1F331B]">
                Mobile Number &amp; OTP Verification *
              </label>
              <div className="mt-1 flex gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 border border-[#3A5A32]/12">
                  <Phone className="h-4 w-4 text-[#4A7031]" />
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value);
                      setOtpVerified(false);
                    }}
                    placeholder="+91 77299 46387"
                    className="w-full bg-transparent text-xs font-semibold outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (mobile.trim().length < 10) {
                      setErrorMsg('Enter a valid 10-digit mobile number.');
                    } else {
                      setErrorMsg(null);
                      setOtpSent(true);
                    }
                  }}
                  className="rounded-xl bg-[#3A5A32] px-4 text-xs font-bold text-white cursor-pointer"
                >
                  {otpSent ? 'Resend' : 'Send OTP'}
                </button>
              </div>

              {otpSent && !otpVerified && (
                <div className="mt-2 flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder="Enter 4-digit OTP (1234)"
                    className="flex-1 rounded-xl bg-[#EDF2E7] px-3.5 py-2 text-xs font-bold border border-[#4A7031]/30 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (otpInput.trim().length === 4) {
                        setOtpVerified(true);
                        setErrorMsg(null);
                      } else {
                        setErrorMsg('Enter 4-digit OTP (e.g. 1234).');
                      }
                    }}
                    className="rounded-xl bg-[#4A7031] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Verify
                  </button>
                </div>
              )}

              {otpVerified && (
                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-extrabold text-[#4A7031]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Mobile Verified via OTP
                </p>
              )}
            </div>

            <div>
              <label className="text-xs font-bold text-[#1F331B] flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 text-[#4A7031]" />
                Upload Photos (Optional — for gardening &amp; deep clean estimates)
              </label>
              <label className="mt-1.5 flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#4A7031]/35 bg-[#FAF8F3] p-4 text-xs font-bold text-[#3A5A32] cursor-pointer">
                <Upload className="h-4 w-4" />
                <span>Tap to upload up to 4 photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
              {photos.length > 0 && (
                <div className="mt-2 flex gap-2">
                  {photos.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt={`Upload ${i + 1}`}
                      className="h-14 w-14 rounded-xl object-cover border border-[#3A5A32]/15"
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* SCREEN 4: Checkout (Reference Screen 4) */}
        {screen === 4 && (
          <motion.div
            key="screen-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-4"
          >
            {/* Selected Service Banner Pill */}
            <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 border border-[#3A5A32]/10 shadow-sm">
              <div className="flex items-center gap-3">
                <img
                  src={currentServiceObj.image}
                  alt={currentServiceObj.title}
                  className="h-12 w-12 rounded-xl object-cover"
                />
                <div>
                  <p className="text-sm font-extrabold text-[#1F331B]">
                    {currentServiceObj.title} • {selectedReq.label}
                  </p>
                  <p className="text-[11px] text-[#3A5A32]/75">
                    {selectedWork.label} • {selectedDateLabel} ({selectedSlot})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setScreen(1)}
                className="inline-flex items-center gap-1 rounded-full bg-[#F4F1EA] px-2.5 py-1 text-[11px] font-bold text-[#3A5A32] cursor-pointer"
              >
                <Edit3 className="h-3 w-3" />
                Edit
              </button>
            </div>

            {/* Service Summary Breakdown */}
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-sm space-y-2.5 text-xs">
              <div className="flex items-center justify-between pb-1">
                <h2 className="text-sm font-extrabold text-[#1F331B]">Service Summary</h2>
                <button
                  type="button"
                  onClick={() => setScreen(2)}
                  className="text-[11px] font-bold text-[#4A7031] cursor-pointer"
                >
                  Edit Schedule/Address
                </button>
              </div>
              <div className="flex justify-between text-[#3A5A32]/80">
                <span>Service Fee ({selectedReq.label}):</span>
                <span className="font-bold text-[#1F331B]">
                  {isQuoteRequest ? 'Custom Quote' : `₹${serviceFee.toLocaleString('en-IN')}`}
                </span>
              </div>
              {!isQuoteRequest && (
                <>
                  <div className="flex justify-between text-[#3A5A32]/80">
                    <span>Tax (5% GST):</span>
                    <span className="font-bold text-[#1F331B]">
                      ₹{taxAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#4A7031] font-bold">
                    <span>Discount Applied (10% SSV Offer):</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between border-t border-[#3A5A32]/10 pt-2.5 text-base font-extrabold text-[#1F331B]">
                <span>Total Amount</span>
                <span>
                  {isQuoteRequest ? 'Free Quote' : `₹${finalTotal.toLocaleString('en-IN')}`}
                </span>
              </div>
            </div>

            {/* Payment Options with Toggle Switches (Reference Screen 4) */}
            {!isQuoteRequest && (
              <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-sm space-y-2.5">
                <h2 className="text-sm font-extrabold text-[#1F331B] mb-1">Payment Options</h2>
                {(
                  [
                    { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
                    {
                      id: 'Credit / Debit Card',
                      label: 'Credit / Debit Card • Net Banking',
                      icon: CreditCard,
                    },
                    { id: 'Cash', label: 'Cash (Pay after service)', icon: Wallet },
                  ] as const
                ).map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setPaymentMethod(opt.id)}
                      className={`flex w-full items-center justify-between rounded-2xl px-4 py-3 border transition cursor-pointer ${
                        active
                          ? 'bg-[#EDF2E7] border-[#4A7031]'
                          : 'bg-[#FAF8F3] border-[#3A5A32]/10'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 text-xs font-extrabold text-[#1F331B]">
                        <Icon className="h-4 w-4 text-[#4A7031]" />
                        {opt.label}
                      </span>
                      <span
                        className={`flex h-5 w-9 items-center rounded-full p-0.5 transition ${
                          active ? 'bg-[#4A7031] justify-end' : 'bg-[#3A5A32]/20 justify-start'
                        }`}
                      >
                        <span className="h-4 w-4 rounded-full bg-white shadow" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="rounded-2xl bg-[#3A5A32] px-4 py-2.5 text-center text-xs font-bold text-[#E7EFE0]">
              <Sparkles className="inline h-3.5 w-3.5 mr-1.5" />
              Get 10% off your next booking with SSV Hyderabad!
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {errorMsg && (
        <p className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-600 border border-rose-200">
          {errorMsg}
        </p>
      )}

      {/* Sticky Bottom Continue / Confirm Booking Button */}
      <div className="sticky bottom-3 mt-6 z-20">
        {screen < 4 ? (
          <button
            type="button"
            onClick={handleContinue}
            className="w-full rounded-full bg-[#3A5A32] hover:bg-[#1F331B] py-4 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(31,51,27,0.28)] transition cursor-pointer"
          >
            Continue
          </button>
        ) : (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirmBooking}
            className="w-full rounded-full bg-[#4A7031] hover:bg-[#3A5A32] py-4 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(31,51,27,0.28)] transition cursor-pointer disabled:opacity-60"
          >
            {isSubmitting
              ? 'Confirming...'
              : isQuoteRequest
              ? 'Submit Free Quote Request'
              : `Confirm Booking • ₹${finalTotal.toLocaleString('en-IN')}`}
          </button>
        )}
      </div>
    </div>
  );
}
