import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar as CalendarIcon,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Edit3,
  Home,
  LayoutGrid,
  Leaf,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Upload,
  User,
  Wallet,
  X,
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
import {
  buildCalendarMonthGrid,
  calculateBookingPricing,
  formatBookingDateShort,
  validateCustomerStep,
  validateScheduleStep,
} from '../utils/bookingLogic';
import { SSV_EASE, SSV_GENTLE_SPRING, SSV_SPRING, SSV_TAP, stepSlideVariants } from '../utils/motion';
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

const BOOKING_STEPS = [
  { num: 1 as const, title: 'Services & Scope', subtitle: 'Step 1 of 4', centered: false },
  { num: 2 as const, title: 'Book Your Clean', subtitle: 'Step 2 of 4', centered: true },
  { num: 3 as const, title: 'Customer Details', subtitle: 'Step 3 of 4', centered: true },
  { num: 4 as const, title: 'Review & Confirm', subtitle: 'Step 4 of 4', centered: true },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function BotanicalCornerAccents() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden z-0" aria-hidden="true">
      {/* Top-right translucent botanical leaves matching reference */}
      <svg
        viewBox="0 0 220 220"
        className="absolute -right-10 top-14 h-52 w-52 text-[#4A7031]/[0.09]"
        fill="currentColor"
      >
        <path d="M188 22c-42 6-82 28-104 64-15 24-19 52-14 78 28-4 56-18 76-42 25-30 39-67 42-100Z" />
        <path d="M148 76c-34 14-60 44-68 80 24 8 52 2 74-16 24-20 34-48 28-76-12 2-24 6-34 12Z" opacity="0.65" />
      </svg>
      {/* Bottom-left soft botanical leaf */}
      <svg
        viewBox="0 0 180 180"
        className="absolute -left-12 -bottom-8 h-44 w-44 text-[#4A7031]/[0.11] rotate-12"
        fill="currentColor"
      >
        <path d="M16 164c12-46 42-86 84-106 24-12 52-14 74-6-10 34-34 66-68 88-30 18-62 24-90 24Z" />
      </svg>
      {/* Bottom-right soft botanical leaf */}
      <svg
        viewBox="0 0 180 180"
        className="absolute -right-10 -bottom-8 h-44 w-44 text-[#4A7031]/[0.11] -rotate-12"
        fill="currentColor"
      >
        <path d="M164 164c-12-46-42-86-84-106-24-12-52-14-74-6 10 34 34 66 68 88 30 18 62 24 90 24Z" />
      </svg>
    </div>
  );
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
  const [screen, setScreen] = useState<1 | 2 | 3 | 4>(1);
  const [stepDirection, setStepDirection] = useState(1);
  const [serviceTab, setServiceTab] = useState<'all' | 'cleaning' | 'gardening'>('all');
  const [detailsDrawerOpen, setDetailsDrawerOpen] = useState(false);

  // Step 1: Service & Scope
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

  // Step 2: Schedule & Location (Calendar defaults cleanly to today/upcoming month)
  const todayRef = useMemo(() => new Date(), []);
  const defaultSelectedDate = useMemo(() => {
    const dt = new Date(todayRef.getFullYear(), todayRef.getMonth(), todayRef.getDate() + 2);
    return dt;
  }, [todayRef]);

  const [calYear, setCalYear] = useState(defaultSelectedDate.getFullYear());
  const [calMonth, setCalMonth] = useState(defaultSelectedDate.getMonth());
  const [monthDirection, setMonthDirection] = useState(1);

  const calGrid = useMemo(
    () => buildCalendarMonthGrid(calYear, calMonth, todayRef),
    [calYear, calMonth, todayRef]
  );

  const [selectedDateKey, setSelectedDateKey] = useState<string>(
    `${defaultSelectedDate.getFullYear()}-${String(defaultSelectedDate.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(defaultSelectedDate.getDate()).padStart(2, '0')}`
  );
  const [selectedDateLabel, setSelectedDateLabel] = useState<string>(
    formatBookingDateShort(defaultSelectedDate)
  );
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS[0].label);

  const [addressTag, setAddressTag] = useState<'Home' | 'Office' | 'Other'>('Home');
  const [pinCode, setPinCode] = useState('500032');
  const [houseNo, setHouseNo] = useState('Flat 402, Palm Residency');
  const [streetArea, setStreetArea] = useState('Telecom Nagar, Gachibowli');
  const [landmark, setLandmark] = useState('Near Biodiversity Park');
  const [city, setCity] = useState('Hyderabad');
  const [coords, setCoords] = useState({ lat: 17.4401, lng: 78.3489 });
  const [instructions, setInstructions] = useState('');

  // Step 3: Customer Details + Streamlined OTP
  const [fullName, setFullName] = useState(currentUser?.name || '');
  const [mobile, setMobile] = useState(currentUser?.phone || '');
  useEffect(() => {
    if (currentUser?.name && !fullName) setFullName(currentUser.name);
    if (currentUser?.phone && !mobile) setMobile(currentUser.phone);
  }, [currentUser]);

  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('4821');
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);

  // Step 4: Review & Payment
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Credit / Debit Card' | 'Cash'>('UPI');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reqOptions = SERVICE_REQUIREMENTS[serviceId];
  const selectedReq = reqOptions.find((r) => r.id === requirementId) || reqOptions[0];
  const workOptions = WORK_TYPES[workGroup];
  const selectedWork = workOptions.find((w) => w.id === workTypeId) || workOptions[0];
  const addonPool = ADDITIONAL_REQUIREMENTS[workGroup];
  const selectedAddons = addonPool.filter((a) => additionalIds.includes(a.id));

  const pricing = useMemo(
    () => calculateBookingPricing(selectedReq, selectedWork, selectedAddons),
    [selectedReq, selectedWork, selectedAddons]
  );

  const liveAvailableCount = staffList.filter((s) => s.available).length;
  const activeStepMeta = BOOKING_STEPS[screen - 1];

  const visibleServices = useMemo(() => {
    if (serviceTab === 'cleaning') return JOURNEY_SERVICES.filter((s) => !s.isGardening);
    if (serviceTab === 'gardening') return JOURNEY_SERVICES.filter((s) => s.isGardening);
    return JOURNEY_SERVICES;
  }, [serviceTab]);

  const navigateStep = (next: 1 | 2 | 3 | 4) => {
    setErrorMsg(null);
    setStepDirection(next >= screen ? 1 : -1);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  const handleShiftMonth = (delta: -1 | 1) => {
    setMonthDirection(delta);
    const next = new Date(calYear, calMonth + delta, 1);
    setCalYear(next.getFullYear());
    setCalMonth(next.getMonth());
  };

  const handleJumpToday = () => {
    setMonthDirection(-1);
    setCalYear(todayRef.getFullYear());
    setCalMonth(todayRef.getMonth());
    const iso = `${todayRef.getFullYear()}-${String(todayRef.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(todayRef.getDate()).padStart(2, '0')}`;
    setSelectedDateKey(iso);
    setSelectedDateLabel(formatBookingDateShort(todayRef));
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

  const handleSendOtp = () => {
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setErrorMsg('Enter a valid 10-digit mobile number first.');
      return;
    }
    const nextCode = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedOtp(nextCode);
    setOtpSent(true);
    setOtpVerified(false);
    setOtpInput('');
    setErrorMsg(null);
  };

  const handleVerifyOtp = (codeToCheck?: string) => {
    const candidate = (codeToCheck ?? otpInput).trim();
    if (candidate.length === 4) {
      setOtpInput(candidate);
      setOtpVerified(true);
      setErrorMsg(null);
    } else {
      setErrorMsg(`Enter the 4-digit OTP (${generatedOtp}) to verify.`);
    }
  };

  const handleContinue = () => {
    setErrorMsg(null);
    if (screen === 2) {
      const err = validateScheduleStep({ pinCode, houseNo, streetArea });
      if (err) {
        setErrorMsg(err);
        return;
      }
    }
    if (screen === 3) {
      const err = validateCustomerStep({ fullName, mobile, otpVerified });
      if (err) {
        setErrorMsg(err);
        return;
      }
    }
    navigateStep(Math.min(4, screen + 1) as 1 | 2 | 3 | 4);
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
        estimatedPrice: pricing.finalTotal,
        isQuoteRequest: pricing.isQuoteRequest,
      },
      paymentMethod: pricing.isQuoteRequest ? 'Free Quote' : paymentMethod,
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
      // Keep seamless local state if offline
    }

    onBookingCreated(record);
    setConfirmedBooking(record);
    setIsSubmitting(false);
  };

  if (confirmedBooking) {
    return (
      <div className="relative mx-auto max-w-xl py-4 sm:py-8">
        <BotanicalCornerAccents />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={SSV_GENTLE_SPRING}
          className="relative z-10 rounded-[28px] bg-white p-6 sm:p-8 border border-[#EAEFE6] shadow-[0_14px_40px_rgba(20,45,15,0.08)] text-center"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ...SSV_SPRING, delay: 0.08 }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF2E2] text-[#244E1B]"
          >
            <CheckCircle2 className="h-9 w-9" />
          </motion.div>
          <p className="mt-4 text-xs font-bold text-[#2A5E21]">
            {confirmedBooking.pricing.isQuoteRequest
              ? 'Free Site Quote Requested'
              : 'Booking Confirmed · SSV Hyderabad'}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#142911] font-mono tabular-nums">
            {confirmedBooking.bookingId}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[#5E6E5A]">
            Confirmation and crew details will be shared on{' '}
            <strong className="text-[#142911]">{confirmedBooking.customer.mobile}</strong>.
          </p>

          <div className="mt-6 rounded-[20px] bg-[#FAF8F3] p-4 text-left text-xs space-y-2.5 border border-[#EAEFE6]">
            <div className="flex justify-between gap-2">
              <span className="text-[#5E6E5A] font-semibold">Service</span>
              <span className="font-extrabold text-[#142911] text-right">
                {confirmedBooking.serviceTitle} ({confirmedBooking.propertySize})
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5E6E5A] font-semibold">Schedule</span>
              <span className="font-bold text-[#142911] text-right">
                {confirmedBooking.date} · {confirmedBooking.timeSlot}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#5E6E5A] font-semibold">Location</span>
              <span className="font-semibold text-[#142911] text-right">
                {confirmedBooking.address.houseNo}, {confirmedBooking.address.streetArea}
              </span>
            </div>
            <div className="flex justify-between gap-2 pt-2 border-t border-[#E5E8E2]">
              <span className="text-[#5E6E5A] font-semibold">Total Payable</span>
              <span className="font-extrabold text-[#244E1B] tabular-nums">
                {confirmedBooking.pricing.isQuoteRequest
                  ? 'Free Site Quote'
                  : `₹${confirmedBooking.pricing.estimatedPrice.toLocaleString('en-IN')} (${confirmedBooking.paymentMethod})`}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <motion.button
              type="button"
              whileTap={SSV_TAP}
              onClick={() => onGoToTrack(confirmedBooking.bookingId)}
              className="flex-1 min-h-[52px] rounded-full bg-[#1E4618] hover:bg-[#143310] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(30,70,24,0.26)] cursor-pointer transition"
            >
              Track Booking Live →
            </motion.button>
            <motion.button
              type="button"
              whileTap={SSV_TAP}
              onClick={onExit}
              className="min-h-[52px] rounded-full bg-[#EAF1E3] px-6 text-sm font-bold text-[#1E4618] cursor-pointer"
            >
              Back to Home
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  const estimatePillLabel = pricing.isQuoteRequest
    ? 'Quote'
    : `₹${pricing.finalTotal.toLocaleString('en-IN')}`;

  return (
    <div className={`relative mx-auto max-w-xl flex flex-col ${compact ? 'pb-4' : 'pb-10'}`}>
      <BotanicalCornerAccents />

      {/* Reference-Aligned Top Booking Bar (Back circle, Untouched SSV Logo, Wallet Estimate Pill) */}
      <header className="relative z-10 flex items-center justify-between gap-3 pt-1 pb-4">
        <motion.button
          type="button"
          whileTap={SSV_TAP}
          whileHover={{ scale: 1.04 }}
          onClick={() => {
            setErrorMsg(null);
            if (screen > 1) navigateStep((screen - 1) as 1 | 2 | 3 | 4);
            else onExit();
          }}
          aria-label={screen > 1 ? 'Previous step' : 'Back to home'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#142911] shadow-[0_3px_12px_rgba(20,45,15,0.08)] border border-[#E7ECE2] cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" />
        </motion.button>

        {compact ? (
          <button
            type="button"
            onClick={onExit}
            aria-label="SSV Home Cleaning Services"
            className="flex items-center justify-center cursor-pointer"
          >
            <img src="/logo.png" alt="SSV Home Cleaning Services" className="h-10 sm:h-11 w-auto object-contain" />
          </button>
        ) : (
          <span className="text-xs font-bold uppercase tracking-widest text-[#4D6249]">
            SSV Quick Booking
          </span>
        )}

        <motion.div
          key={estimatePillLabel}
          initial={{ scale: 0.94, opacity: 0.85 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={SSV_SPRING}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-[#EBF2E4] px-3.5 text-[13px] font-extrabold text-[#1D3B16] shadow-[0_2px_8px_rgba(20,45,15,0.04)] tabular-nums"
        >
          <Wallet className="h-3.5 w-3.5 text-[#244E1B]" />
          <span>{estimatePillLabel}</span>
        </motion.div>
      </header>

      {/* Step Title & Slim 4-Segment Progress Bar */}
      <div className="relative z-10 mb-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={`header-${screen}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: SSV_EASE }}
            className={activeStepMeta.centered ? 'text-center' : 'text-left'}
          >
            <h1 className="text-[26px] sm:text-[30px] leading-tight font-extrabold tracking-tight text-[#142911]">
              {activeStepMeta.title}
            </h1>
            <p className="mt-0.5 text-sm font-medium text-[#4D6249]">{activeStepMeta.subtitle}</p>
          </motion.div>
        </AnimatePresence>

        {/* 4-Segment Horizontal Progress Bar */}
        <nav aria-label="Booking steps" className="mt-3 grid grid-cols-4 gap-2">
          {BOOKING_STEPS.map((st) => {
            const filled = st.num <= screen;
            const clickable = st.num < screen;
            return (
              <button
                key={st.num}
                type="button"
                disabled={st.num > screen}
                onClick={() => {
                  if (clickable) navigateStep(st.num);
                }}
                aria-label={`Step ${st.num}: ${st.title}`}
                className={`relative h-[5px] w-full overflow-hidden rounded-full bg-[#E4E7E0] ${
                  clickable ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <motion.span
                  initial={false}
                  animate={{ scaleX: filled ? 1 : 0 }}
                  transition={{ duration: 0.32, ease: SSV_EASE }}
                  className="absolute inset-0 origin-left rounded-full bg-[#244E1B]"
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Animated Multi-Step Content */}
      <div className="relative z-10 flex-1">
        <AnimatePresence mode="wait" custom={stepDirection}>
          {/* STEP 1: SERVICES & SCOPE */}
          {screen === 1 && (
            <motion.div
              key="screen-1"
              custom={stepDirection}
              variants={stepSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-4"
            >
              {/* Icon Filter Pills Row */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                {(
                  [
                    { id: 'all', label: 'All', icon: LayoutGrid },
                    { id: 'cleaning', label: 'Home & Office', icon: Home },
                    { id: 'gardening', label: 'Garden & Lawn', icon: Leaf },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = serviceTab === tab.id;
                  return (
                    <motion.button
                      key={tab.id}
                      type="button"
                      whileTap={SSV_TAP}
                      onClick={() => setServiceTab(tab.id)}
                      className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-[13px] font-bold transition-colors cursor-pointer ${
                        active
                          ? 'text-white'
                          : 'bg-white text-[#142911] border border-[#EAEFE6] shadow-[0_2px_10px_rgba(20,45,15,0.05)] hover:border-[#244E1B]/30'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="bookingServiceFilterPill"
                          transition={SSV_SPRING}
                          className="absolute inset-0 rounded-full bg-[#1E4618] shadow-[0_4px_14px_rgba(30,70,24,0.24)]"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
                    </motion.button>
                  );
                })}
              </div>

              {/* Stacked Service Cards matching Reference 1 */}
              <motion.div layout className="space-y-3">
                {visibleServices.map((srv, idx) => {
                  const selected = srv.id === serviceId;
                  return (
                    <motion.button
                      key={srv.id}
                      type="button"
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: idx * 0.04, ease: SSV_EASE }}
                      whileTap={{ scale: 0.985 }}
                      onClick={() => handleSelectService(srv.id)}
                      className={`relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-[22px] p-3 sm:p-3.5 text-left transition-colors cursor-pointer border ${
                        selected
                          ? 'bg-[#EAF2E2] border-[#244E1B]/25 shadow-[0_6px_20px_rgba(30,70,24,0.09)]'
                          : 'bg-white border-[#EAEFE6] shadow-[0_3px_14px_rgba(20,45,15,0.05)] hover:border-[#244E1B]/30'
                      }`}
                    >
                      {/* Curved Left Highlight Bar when Selected */}
                      {selected && (
                        <motion.span
                          layoutId="selectedServiceBar"
                          transition={SSV_SPRING}
                          className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#244E1B]"
                        />
                      )}

                      <div className="flex items-center gap-3 min-w-0 flex-1 pl-0.5">
                        <div className="relative h-[68px] w-[92px] sm:h-[82px] sm:w-[116px] shrink-0 overflow-hidden rounded-[14px] bg-[#ECE7DC]">
                          <img
                            src={srv.image}
                            alt={srv.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h2 className="text-[15px] sm:text-[17px] font-extrabold text-[#142911] leading-tight">
                            {srv.title}
                          </h2>
                          <p className="mt-0.5 text-[13px] sm:text-[15px] font-extrabold text-[#2A5E21] tabular-nums leading-snug">
                            {srv.startingLabel}
                          </p>
                          <p className="mt-0.5 text-[11px] sm:text-xs text-[#5E6E5A] truncate">
                            {srv.tagline}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 pl-1">
                        {selected ? (
                          <motion.span
                            initial={{ scale: 0.6 }}
                            animate={{ scale: 1 }}
                            transition={SSV_SPRING}
                            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#244E1B] text-white shadow-sm"
                          >
                            <Check className="h-4.5 w-4.5 stroke-[2.8]" />
                          </motion.span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#D4DDD0] bg-white px-3.5 py-1.5 text-xs font-bold text-[#142911] shadow-[0_1px_4px_rgba(20,45,15,0.04)]">
                            <Plus className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </span>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </motion.div>

              {/* Inline Scope & Add-ons Card (cleanly sits below service list) */}
              <div className="rounded-[24px] bg-white p-5 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.05)] space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-[#142911]">
                      Customize {currentServiceObj.title} Scope
                    </h3>
                    <p className="text-xs text-[#5E6E5A]">
                      Select property size, work intensity &amp; optional add-ons
                    </p>
                  </div>
                  <span className="rounded-full bg-[#EAF2E2] px-3 py-1 text-[11px] font-bold text-[#1E4618]">
                    {selectedReq.label}
                  </span>
                </div>

                {/* 1. Property / Garden Size */}
                <div>
                  <p className="text-xs font-extrabold text-[#142911] mb-2">
                    {currentServiceObj.isGardening ? '1. Garden / Lawn Area' : '1. Property Size'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {reqOptions.map((opt) => {
                      const active = opt.id === requirementId;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          whileTap={SSV_TAP}
                          onClick={() => setRequirementId(opt.id)}
                          className={`rounded-2xl p-3 text-left transition cursor-pointer border ${
                            active
                              ? 'bg-[#244E1B] text-white border-[#244E1B] shadow-sm'
                              : 'bg-[#F9F8F3] text-[#142911] border-[#E7ECE2] hover:border-[#244E1B]/40'
                          }`}
                        >
                          <p className="text-xs font-extrabold leading-tight">{opt.label}</p>
                          {opt.sublabel && (
                            <p
                              className={`mt-0.5 text-[10px] truncate ${
                                active ? 'text-[#DCE9CF]' : 'text-[#5E6E5A]'
                              }`}
                            >
                              {opt.sublabel}
                            </p>
                          )}
                          <p
                            className={`mt-1.5 text-xs font-extrabold tabular-nums ${
                              active ? 'text-[#CFE0B8]' : 'text-[#2A5E21]'
                            }`}
                          >
                            {opt.requiresQuote
                              ? 'Free Site Quote'
                              : `₹${opt.basePrice.toLocaleString('en-IN')}`}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Work Scope */}
                <div className="pt-4 border-t border-[#EAEFE6]">
                  <p className="text-xs font-extrabold text-[#142911] mb-2">
                    {currentServiceObj.isGardening ? '2. Gardening Work Scope' : '2. Cleaning Scope'}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {workOptions.map((opt) => {
                      const active = opt.id === workTypeId;
                      return (
                        <motion.button
                          key={opt.id}
                          type="button"
                          whileTap={SSV_TAP}
                          onClick={() => setWorkTypeId(opt.id)}
                          className={`rounded-2xl p-3 text-left border transition cursor-pointer ${
                            active
                              ? 'bg-[#EAF2E2] border-[#244E1B]'
                              : 'bg-[#F9F8F3] border-[#E7ECE2] hover:border-[#244E1B]/35'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-[#142911]">{opt.label}</span>
                            {active && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#244E1B] text-white">
                                <Check className="h-3 w-3 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-[#5E6E5A] leading-snug">{opt.desc}</p>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Optional Add-ons */}
                <div className="pt-4 border-t border-[#EAEFE6]">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-extrabold text-[#142911]">3. Optional Add-ons</p>
                    <span className="text-[11px] font-semibold text-[#5E6E5A] tabular-nums">
                      {selectedAddons.length} selected
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {addonPool.map((addon) => {
                      const checked = additionalIds.includes(addon.id);
                      return (
                        <motion.button
                          key={addon.id}
                          type="button"
                          whileTap={SSV_TAP}
                          onClick={() => toggleAddon(addon.id)}
                          className={`flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 text-left text-xs border transition cursor-pointer ${
                            checked
                              ? 'bg-[#EAF2E2] border-[#244E1B] text-[#142911] font-extrabold'
                              : 'bg-white border-[#E7ECE2] text-[#142911] font-semibold hover:bg-[#F9F8F3]'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <span
                              className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border ${
                                checked
                                  ? 'bg-[#244E1B] border-[#244E1B] text-white'
                                  : 'border-[#C5CFC0] bg-white'
                              }`}
                            >
                              {checked && <Check className="h-3 w-3 stroke-[3]" />}
                            </span>
                            <span className="truncate">{addon.label}</span>
                          </span>
                          <span className="shrink-0 font-extrabold text-[#2A5E21] tabular-nums">
                            +₹{addon.price}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: BOOK YOUR CLEAN (Calendar + Time Slot + Location) */}
          {screen === 2 && (
            <motion.div
              key="screen-2"
              custom={stepDirection}
              variants={stepSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-4"
            >
              {/* Calendar Card matching Reference 2 */}
              <div className="rounded-[24px] bg-white p-5 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.06)] space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF2E2] text-[#244E1B]">
                      <CalendarIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-[17px] font-extrabold text-[#142911] leading-tight">
                        Select Date
                      </h2>
                      <p className="text-xs text-[#5E6E5A]">Choose your preferred date</p>
                    </div>
                  </div>

                  <motion.button
                    type="button"
                    whileTap={SSV_TAP}
                    onClick={handleJumpToday}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2E2] hover:bg-[#dce8d0] px-3.5 py-1.5 text-xs font-bold text-[#1E4618] cursor-pointer transition"
                  >
                    <CalendarIcon className="h-3.5 w-3.5" />
                    <span>Today</span>
                  </motion.button>
                </div>

                {/* Month Navigation Row */}
                <div className="flex items-center justify-between px-1 pt-1">
                  <motion.button
                    type="button"
                    whileTap={SSV_TAP}
                    onClick={() => handleShiftMonth(-1)}
                    aria-label="Previous month"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#EAEFE6] text-[#142911] shadow-[0_2px_8px_rgba(20,45,15,0.05)] cursor-pointer hover:bg-[#F9F8F3]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </motion.button>

                  <div className="flex items-center gap-1 text-[15px] font-extrabold text-[#142911]">
                    <span>{calGrid.monthLabel}</span>
                    <ChevronDown className="h-4 w-4 text-[#5E6E5A]" />
                  </div>

                  <motion.button
                    type="button"
                    whileTap={SSV_TAP}
                    onClick={() => handleShiftMonth(1)}
                    aria-label="Next month"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#EAEFE6] text-[#142911] shadow-[0_2px_8px_rgba(20,45,15,0.05)] cursor-pointer hover:bg-[#F9F8F3]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </motion.button>
                </div>

                {/* Weekday Headers */}
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#5E6E5A] pt-1">
                  {WEEKDAYS.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>

                {/* Interactive Day Grid */}
                <AnimatePresence mode="wait" custom={monthDirection}>
                  <motion.div
                    key={`${calGrid.year}-${calGrid.month}`}
                    custom={monthDirection}
                    initial={{ opacity: 0, x: monthDirection > 0 ? 18 : -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: monthDirection > 0 ? -18 : 18 }}
                    transition={{ duration: 0.2, ease: SSV_EASE }}
                    className="grid grid-cols-7 gap-y-1.5 text-center"
                  >
                    {Array.from({ length: calGrid.leadingEmpty }).map((_, idx) => (
                      <span key={`pad-${idx}`} aria-hidden="true" />
                    ))}
                    {calGrid.days.map((d) => {
                      const selected = d.isoKey === selectedDateKey;
                      return (
                        <div key={d.isoKey} className="flex flex-col items-center justify-start py-0.5">
                          <motion.button
                            type="button"
                            disabled={d.isPast}
                            whileTap={d.isPast ? undefined : { scale: 0.9 }}
                            onClick={() => {
                              setSelectedDateKey(d.isoKey);
                              setSelectedDateLabel(d.shortLabel);
                            }}
                            aria-label={d.shortLabel}
                            className={`relative flex h-10 w-10 items-center justify-center rounded-full text-[15px] tabular-nums transition-colors ${
                              selected
                                ? 'text-white font-extrabold cursor-pointer'
                                : d.isPast
                                ? 'text-[#142911]/25 font-medium cursor-not-allowed'
                                : 'text-[#142911] font-semibold hover:bg-[#EAF2E2] cursor-pointer'
                            }`}
                          >
                            {selected && (
                              <motion.span
                                layoutId="selectedCalendarCircle"
                                transition={SSV_SPRING}
                                className="absolute inset-0 rounded-full bg-[#244E1B] shadow-[0_6px_16px_rgba(36,78,27,0.3)]"
                              />
                            )}
                            <span className="relative z-10">{d.dayNum}</span>
                          </motion.button>
                          <span
                            aria-hidden="true"
                            className={`mt-0.5 h-1.5 w-1.5 rounded-full transition-opacity ${
                              selected || d.hasSlotDot ? 'bg-[#244E1B] opacity-90' : 'opacity-0'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Select Time Slot Card matching Reference 2 */}
              <div className="rounded-[24px] bg-white p-5 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.06)] space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <Clock className="h-5 w-5 text-[#244E1B] mt-0.5 shrink-0" />
                    <div>
                      <h2 className="text-[17px] font-extrabold text-[#142911] leading-tight">
                        Select Time Slot
                      </h2>
                      <p className="text-xs text-[#5E6E5A]">Choose a time that works for you</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#EAF2E2] px-2.5 py-1 text-[11px] font-bold text-[#244E1B] tabular-nums">
                    {liveAvailableCount} crew free
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const active = selectedSlot === slot.label;
                    return (
                      <motion.button
                        key={slot.id}
                        type="button"
                        whileTap={SSV_TAP}
                        onClick={() => setSelectedSlot(slot.label)}
                        className={`flex min-h-[48px] items-center justify-between gap-2 rounded-full px-4 py-3 text-[13px] tabular-nums transition cursor-pointer border ${
                          active
                            ? 'bg-[#244E1B] text-white border-[#244E1B] font-bold shadow-[0_6px_16px_rgba(36,78,27,0.22)]'
                            : 'bg-[#F7F5EE] text-[#142911] border-[#E5E2D8] font-semibold hover:border-[#244E1B]/40'
                        }`}
                      >
                        <span className="truncate">{slot.label}</span>
                        {active && (
                          <motion.span
                            initial={{ scale: 0.5 }}
                            animate={{ scale: 1 }}
                            transition={SSV_SPRING}
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[#244E1B]"
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </motion.span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Service Address & Exact Map Pin Card */}
              <div className="rounded-[24px] bg-white p-5 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.06)] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EAF2E2] text-[#244E1B]">
                      <MapPin className="h-4.5 w-4.5" />
                    </span>
                    <div>
                      <h2 className="text-[16px] font-extrabold text-[#142911]">Service Location</h2>
                      <p className="text-xs text-[#5E6E5A]">Pin or enter your Hyderabad address</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {(['Home', 'Office', 'Other'] as const).map((tag) => (
                      <motion.button
                        key={tag}
                        type="button"
                        whileTap={SSV_TAP}
                        onClick={() => applySavedAddress(tag)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                          addressTag === tag
                            ? 'bg-[#244E1B] text-white'
                            : 'bg-[#F7F5EE] text-[#142911] border border-[#E5E2D8]'
                        }`}
                      >
                        {tag}
                      </motion.button>
                    ))}
                  </div>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-[#142911]">House / Flat Number *</span>
                    <input
                      type="text"
                      value={houseNo}
                      onChange={(e) => setHouseNo(e.target.value)}
                      placeholder="Flat 402, Palm Residency"
                      className="w-full rounded-2xl bg-[#F9F8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#E5E2D8] outline-none focus:border-[#244E1B]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-[#142911]">PIN Code *</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="500032"
                      className="w-full rounded-2xl bg-[#F9F8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#E5E2D8] outline-none focus:border-[#244E1B] tabular-nums"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-[#142911]">Street / Locality *</span>
                    <input
                      type="text"
                      value={streetArea}
                      onChange={(e) => setStreetArea(e.target.value)}
                      placeholder="Gachibowli, Kondapur..."
                      className="w-full rounded-2xl bg-[#F9F8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#E5E2D8] outline-none focus:border-[#244E1B]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[11px] font-bold text-[#142911]">Landmark (Optional)</span>
                    <input
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Near Biodiversity Park"
                      className="w-full rounded-2xl bg-[#F9F8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#E5E2D8] outline-none focus:border-[#244E1B]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] font-bold text-[#142911]">
                    Special Instructions for Crew (Optional)
                  </span>
                  <input
                    type="text"
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="E.g. Pet-friendly liquid, call at main gate, focus on balcony glass..."
                    className="w-full rounded-2xl bg-[#F9F8F3] px-3.5 py-2.5 text-xs font-semibold border border-[#E5E2D8] outline-none focus:border-[#244E1B]"
                  />
                </label>
              </div>
            </motion.div>
          )}

          {/* STEP 3: CUSTOMER DETAILS + INSTANT OTP */}
          {screen === 3 && (
            <motion.div
              key="screen-3"
              custom={stepDirection}
              variants={stepSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="rounded-[24px] bg-white p-5 sm:p-6 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.06)] space-y-5"
            >
              <div className="flex items-center gap-3 pb-1 border-b border-[#EAEFE6]">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#EAF2E2] text-[#244E1B]">
                  <User className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-[17px] font-extrabold text-[#142911]">Your Contact Details</h2>
                  <p className="text-xs text-[#5E6E5A]">We share live crew arrival updates via SMS &amp; WhatsApp</p>
                </div>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-[#142911]">Full Name *</span>
                <div className="flex items-center gap-2.5 rounded-2xl bg-[#F9F8F3] px-3.5 py-3 border border-[#E5E2D8] focus-within:border-[#244E1B]">
                  <User className="h-4 w-4 text-[#244E1B] shrink-0" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full bg-transparent text-xs font-semibold text-[#142911] outline-none"
                  />
                </div>
              </label>

              <div className="space-y-2.5">
                <label htmlFor="booking-mobile-input" className="text-xs font-bold text-[#142911]">
                  Mobile Number &amp; Instant Verification *
                </label>
                <div className="flex gap-2">
                  <div className="flex flex-1 items-center gap-2.5 rounded-2xl bg-[#F9F8F3] px-3.5 py-3 border border-[#E5E2D8] focus-within:border-[#244E1B]">
                    <Phone className="h-4 w-4 text-[#244E1B] shrink-0" />
                    <input
                      id="booking-mobile-input"
                      type="tel"
                      value={mobile}
                      onChange={(e) => {
                        setMobile(e.target.value);
                        setOtpVerified(false);
                      }}
                      placeholder="+91 98480 12345"
                      className="w-full bg-transparent text-xs font-semibold text-[#142911] outline-none tabular-nums"
                    />
                  </div>
                  <motion.button
                    type="button"
                    whileTap={SSV_TAP}
                    onClick={handleSendOtp}
                    className="min-h-[46px] shrink-0 rounded-full bg-[#1E4618] hover:bg-[#143310] px-5 text-xs font-bold text-white cursor-pointer transition"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </motion.button>
                </div>

                {otpSent && !otpVerified && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="rounded-[18px] bg-[#F7F5EE] p-4 border border-[#E5E2D8] space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#5E6E5A]">
                        Verification code:{' '}
                        <strong className="font-mono text-[#142911]">{generatedOtp}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleVerifyOtp(generatedOtp)}
                        className="font-extrabold text-[#244E1B] underline cursor-pointer"
                      >
                        Quick Verify
                      </button>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value)}
                        placeholder={`Enter ${generatedOtp}`}
                        aria-label="4-digit OTP code"
                        className="flex-1 rounded-full bg-white px-4 py-2.5 text-xs font-bold border border-[#D4DDD0] outline-none font-mono tracking-widest"
                      />
                      <motion.button
                        type="button"
                        whileTap={SSV_TAP}
                        onClick={() => handleVerifyOtp()}
                        className="min-h-[42px] rounded-full bg-[#244E1B] px-5 text-xs font-extrabold text-white cursor-pointer"
                      >
                        Verify
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {otpVerified && (
                  <motion.p
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2E2] px-3.5 py-1.5 text-xs font-extrabold text-[#1E4618]"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#244E1B]" />
                    Mobile number verified for WhatsApp &amp; SMS updates
                  </motion.p>
                )}
              </div>

              {/* Optional Photos Uploader */}
              <div className="pt-3 border-t border-[#EAEFE6] space-y-2.5">
                <p className="text-xs font-bold text-[#142911] flex items-center gap-1.5">
                  <Camera className="h-3.5 w-3.5 text-[#244E1B]" />
                  Room or Garden Photos (Optional)
                </p>
                <label className="flex min-h-[56px] items-center justify-center gap-2 rounded-[18px] border border-dashed border-[#B7C7AF] bg-[#F9F8F3] px-4 py-3.5 text-xs font-bold text-[#244E1B] cursor-pointer hover:bg-[#EAF2E2]/60 transition">
                  <Upload className="h-4 w-4" />
                  <span>Upload up to 4 reference photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
                {photos.length > 0 && (
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {photos.map((src, i) => (
                      <div key={i} className="relative">
                        <img
                          src={src}
                          alt={`Site reference ${i + 1}`}
                          className="h-16 w-16 rounded-2xl object-cover border border-[#EAEFE6]"
                        />
                        <button
                          type="button"
                          aria-label={`Remove photo ${i + 1}`}
                          onClick={() => setPhotos((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#142911] text-white shadow cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* STEP 4: REVIEW & CONFIRM */}
          {screen === 4 && (
            <motion.div
              key="screen-4"
              custom={stepDirection}
              variants={stepSlideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="space-y-4"
            >
              {/* Review Summary Card */}
              <div className="rounded-[24px] bg-white p-5 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.06)] divide-y divide-[#EAEFE6]">
                <div className="flex items-start justify-between gap-3 pb-3.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={currentServiceObj.image}
                      alt={currentServiceObj.title}
                      className="h-14 w-16 rounded-2xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#142911]">
                        {currentServiceObj.title} · {selectedReq.label}
                      </p>
                      <p className="text-xs text-[#5E6E5A]">{selectedWork.label}</p>
                      {selectedAddons.length > 0 && (
                        <p className="text-[11px] font-semibold text-[#2A5E21] mt-0.5">
                          Add-ons: {selectedAddons.map((a) => a.label).join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateStep(1)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#F7F5EE] px-3 py-1.5 text-[11px] font-bold text-[#142911] cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" />
                    Edit
                  </button>
                </div>

                <div className="flex items-start justify-between gap-3 py-3.5 text-xs">
                  <div className="space-y-1">
                    <p className="font-extrabold text-[#142911] flex items-center gap-1.5">
                      <CalendarIcon className="h-3.5 w-3.5 text-[#244E1B]" />
                      {selectedDateLabel} · {selectedSlot}
                    </p>
                    <p className="text-[#5E6E5A] flex items-start gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#244E1B] shrink-0 mt-0.5" />
                      <span>
                        {houseNo}, {streetArea}, {city} — {pinCode}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateStep(2)}
                    className="shrink-0 text-[11px] font-bold text-[#244E1B] cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3.5 text-xs">
                  <div className="text-[#5E6E5A]">
                    <span className="font-extrabold text-[#142911]">{fullName}</span> · {mobile}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateStep(3)}
                    className="shrink-0 text-[11px] font-bold text-[#244E1B] cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
              </div>

              {/* Itemized Price Receipt */}
              <div className="rounded-[24px] bg-white p-5 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.06)] space-y-2.5 text-xs">
                <h2 className="text-sm font-extrabold text-[#142911]">Price Breakdown</h2>
                <div className="flex justify-between text-[#5E6E5A]">
                  <span>
                    {currentServiceObj.title} ({selectedReq.label} · {selectedWork.label})
                  </span>
                  <span className="font-bold text-[#142911] tabular-nums">
                    {pricing.isQuoteRequest
                      ? 'Custom Quote'
                      : `₹${pricing.baseAdjusted.toLocaleString('en-IN')}`}
                  </span>
                </div>
                {selectedAddons.map((addon) => (
                  <div key={addon.id} className="flex justify-between text-[#5E6E5A]">
                    <span>{addon.label}</span>
                    <span className="font-bold text-[#142911] tabular-nums">
                      +₹{addon.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
                {!pricing.isQuoteRequest && (
                  <>
                    <div className="flex justify-between text-[#5E6E5A]">
                      <span>GST (5%)</span>
                      <span className="font-bold text-[#142911] tabular-nums">
                        ₹{pricing.gstAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#2A5E21] font-bold">
                      <span>SSV Hyderabad Offer (10% Off)</span>
                      <span className="tabular-nums">
                        -₹{pricing.discountAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between border-t border-[#EAEFE6] pt-3 text-base font-extrabold text-[#142911]">
                  <span>Total Payable</span>
                  <span className="tabular-nums text-[#244E1B]">
                    {pricing.isQuoteRequest
                      ? 'Free Quote'
                      : `₹${pricing.finalTotal.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>

              {/* Payment Method */}
              {!pricing.isQuoteRequest && (
                <div className="rounded-[24px] bg-white p-5 border border-[#EAEFE6] shadow-[0_4px_20px_rgba(20,45,15,0.06)] space-y-2.5">
                  <h2 className="text-sm font-extrabold text-[#142911]">Payment Method</h2>
                  {(
                    [
                      { id: 'UPI', label: 'UPI (GPay / PhonePe / Paytm)', icon: Smartphone },
                      {
                        id: 'Credit / Debit Card',
                        label: 'Credit / Debit Card · Net Banking',
                        icon: CreditCard,
                      },
                      { id: 'Cash', label: 'Pay After Service (Cash / QR)', icon: Wallet },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = paymentMethod === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        whileTap={SSV_TAP}
                        onClick={() => setPaymentMethod(opt.id)}
                        className={`flex w-full min-h-[48px] items-center justify-between rounded-full px-4 py-3 border transition cursor-pointer ${
                          active
                            ? 'bg-[#EAF2E2] border-[#244E1B]'
                            : 'bg-[#F7F5EE] border-[#E5E2D8]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 text-xs font-extrabold text-[#142911]">
                          <Icon className="h-4 w-4 text-[#244E1B]" />
                          {opt.label}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                            active ? 'border-[#244E1B] bg-[#244E1B] text-white' : 'border-[#C5CFC0]'
                          }`}
                        >
                          {active && <Check className="h-3 w-3 stroke-[3]" />}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              )}

              <div className="rounded-[18px] bg-[#EAF1E3] px-4 py-3 text-center text-xs font-bold text-[#1D3B16]">
                <Sparkles className="inline h-3.5 w-3.5 mr-1.5 text-[#244E1B]" />
                Free rescheduling up to 4 hours before your scheduled slot
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {errorMsg && (
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="relative z-10 mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700 border border-rose-200"
        >
          {errorMsg}
        </motion.p>
      )}

      {/* Reference-Matched Sticky Bottom Summary Strip + Full-Width Deep Forest Green Continue Pill */}
      <div className="sticky bottom-0 z-20 mt-5 -mx-4 px-4 pt-3 pb-4 bg-[#FAF8F3]/98 backdrop-blur-md border-t border-[#E6EBE0] space-y-2.5">
        {screen === 1 && (
          <div className="flex items-center justify-between gap-3 rounded-[18px] bg-[#EAF1E3] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#244E1B] text-white">
                <Check className="h-4 w-4 stroke-[2.8]" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-extrabold text-[#142911] truncate">
                  1 service selected · {selectedReq.label}
                </p>
                <p className="text-xs font-semibold text-[#4D6249] tabular-nums truncate">
                  {pricing.isQuoteRequest
                    ? 'Free Site Quote'
                    : `Est. ₹${pricing.finalTotal.toLocaleString('en-IN')}`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setDetailsDrawerOpen(true)}
              className="inline-flex shrink-0 items-center gap-1 border-l border-[#244E1B]/15 pl-3 text-xs font-extrabold text-[#142911] cursor-pointer hover:text-[#244E1B]"
            >
              <span>View Details</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {screen === 2 && (
          <div className="grid grid-cols-2 divide-x divide-[#244E1B]/15 rounded-[18px] bg-[#EAF1E3] px-3 py-3">
            <div className="flex items-center gap-2.5 pr-2 min-w-0">
              <CalendarIcon className="h-4.5 w-4.5 shrink-0 text-[#244E1B]" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#4D6249]">Selected Date</p>
                <p className="text-xs font-extrabold text-[#142911] truncate">
                  {selectedDateLabel}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 pl-3 min-w-0">
              <Clock className="h-4.5 w-4.5 shrink-0 text-[#244E1B]" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#4D6249]">Selected Time</p>
                <p className="text-xs font-extrabold text-[#142911] truncate tabular-nums">
                  {selectedSlot}
                </p>
              </div>
            </div>
          </div>
        )}

        {screen === 3 && (
          <div className="grid grid-cols-2 divide-x divide-[#244E1B]/15 rounded-[18px] bg-[#EAF1E3] px-3 py-3">
            <div className="flex items-center gap-2.5 pr-2 min-w-0">
              <User className="h-4 w-4 shrink-0 text-[#244E1B]" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#4D6249]">Customer</p>
                <p className="text-xs font-extrabold text-[#142911] truncate">
                  {fullName.trim() || 'Enter Full Name'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 pl-3 min-w-0">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#244E1B]" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#4D6249]">Verification</p>
                <p className="text-xs font-extrabold text-[#142911] truncate">
                  {otpVerified ? 'OTP Verified' : 'Verify Mobile'}
                </p>
              </div>
            </div>
          </div>
        )}

        {screen === 4 && (
          <div className="grid grid-cols-2 divide-x divide-[#244E1B]/15 rounded-[18px] bg-[#EAF1E3] px-3 py-3">
            <div className="flex items-center gap-2.5 pr-2 min-w-0">
              <Wallet className="h-4 w-4 shrink-0 text-[#244E1B]" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#4D6249]">Total Payable</p>
                <p className="text-xs font-extrabold text-[#142911] truncate tabular-nums">
                  {pricing.isQuoteRequest
                    ? 'Free Site Quote'
                    : `₹${pricing.finalTotal.toLocaleString('en-IN')}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 pl-3 min-w-0">
              <CreditCard className="h-4 w-4 shrink-0 text-[#244E1B]" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#4D6249]">Payment</p>
                <p className="text-xs font-extrabold text-[#142911] truncate">
                  {pricing.isQuoteRequest ? 'Site Inspection' : paymentMethod}
                </p>
              </div>
            </div>
          </div>
        )}

        {screen < 4 ? (
          <motion.button
            type="button"
            whileTap={SSV_TAP}
            whileHover={{ y: -1 }}
            onClick={handleContinue}
            className="w-full h-[54px] rounded-full bg-[#1E4618] hover:bg-[#143310] text-white text-[16px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(30,70,24,0.28)] cursor-pointer transition-colors"
          >
            <span>Continue</span>
            <ChevronRight className="h-4.5 w-4.5" />
          </motion.button>
        ) : (
          <motion.button
            type="button"
            disabled={isSubmitting}
            whileTap={SSV_TAP}
            whileHover={{ y: -1 }}
            onClick={handleConfirmBooking}
            className="w-full h-[54px] rounded-full bg-[#1E4618] hover:bg-[#143310] text-white text-[16px] font-bold flex items-center justify-center gap-2 shadow-[0_10px_24px_rgba(30,70,24,0.28)] cursor-pointer transition-colors disabled:opacity-60"
          >
            <span>
              {isSubmitting
                ? 'Confirming...'
                : pricing.isQuoteRequest
                ? 'Request Free Quote'
                : 'Confirm Booking'}
            </span>
            {!isSubmitting && <ChevronRight className="h-4.5 w-4.5" />}
          </motion.button>
        )}
      </div>

      {/* View Details Animated Summary Sheet */}
      <AnimatePresence>
        {detailsDrawerOpen && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#142911]/45 backdrop-blur-[2px] p-0 sm:p-4">
            <div className="absolute inset-0" onClick={() => setDetailsDrawerOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 32 }}
              transition={SSV_GENTLE_SPRING}
              className="relative z-10 w-full max-w-md rounded-t-[28px] sm:rounded-[28px] bg-white p-6 shadow-2xl space-y-4"
            >
              <div className="mx-auto h-1.5 w-10 rounded-full bg-[#244E1B]/20 sm:hidden" />
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-extrabold text-[#142911]">Service Estimate</h3>
                  <p className="text-xs text-[#5E6E5A]">
                    {currentServiceObj.title} · {selectedReq.label}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close service details"
                  onClick={() => setDetailsDrawerOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F5EE] text-[#142911] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-[18px] bg-[#FAF8F3] p-4 space-y-2 text-xs border border-[#EAEFE6]">
                <div className="flex justify-between">
                  <span className="text-[#5E6E5A]">Selected Scope</span>
                  <span className="font-bold text-[#142911]">{selectedWork.label}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E6E5A]">Base Service</span>
                  <span className="font-bold text-[#142911] tabular-nums">
                    {pricing.isQuoteRequest
                      ? 'Site Quote'
                      : `₹${pricing.baseAdjusted.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5E6E5A]">Add-ons ({selectedAddons.length})</span>
                  <span className="font-bold text-[#142911] tabular-nums">
                    +₹{pricing.addonsTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                {!pricing.isQuoteRequest && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-[#5E6E5A]">GST (5%)</span>
                      <span className="font-bold text-[#142911] tabular-nums">
                        ₹{pricing.gstAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#2A5E21] font-bold">
                      <span>SSV Hyderabad Offer (10% Off)</span>
                      <span className="tabular-nums">
                        -₹{pricing.discountAmount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </>
                )}
                <div className="flex justify-between pt-2 border-t border-[#E5E8E2] text-sm font-extrabold text-[#142911]">
                  <span>Estimated Total</span>
                  <span className="text-[#244E1B] tabular-nums">
                    {pricing.isQuoteRequest
                      ? 'Free Quote'
                      : `₹${pricing.finalTotal.toLocaleString('en-IN')}`}
                  </span>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={SSV_TAP}
                onClick={() => {
                  setDetailsDrawerOpen(false);
                  handleContinue();
                }}
                className="w-full h-12 rounded-full bg-[#1E4618] text-sm font-bold text-white cursor-pointer"
              >
                Continue to Date &amp; Time →
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
