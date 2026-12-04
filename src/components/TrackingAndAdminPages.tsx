import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  Truck,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  getServiceImageForBooking,
  TRACKING_STATUS_ORDER,
  type BookingRecord,
  type BookingTrackingStatus,
  type StaffMember,
  type UserProfile,
} from '../data/bookingData';
import {
  addStaffMemberInFirestore,
  deleteBookingInFirestore,
  fetchBookingByIdFromFirestore,
  toggleStaffAvailabilityInFirestore,
  updateBookingInFirestore,
  updateUserRoleInFirestore,
} from '../lib/bookingStore';
import {
  filterAdminBookings,
  findMatchingBooking,
  formatRelativeTime,
  getNextBookingStatus,
} from '../utils/bookingLogic';
import { SSV_EASE, SSV_SPRING, SSV_TAP } from '../utils/motion';

interface TrackBookingPageProps {
  bookings: BookingRecord[];
  initialBookingId?: string | null;
  compact?: boolean;
  onStartNewBooking: () => void;
  onSelectBookingId?: (bookingId: string) => void;
  onLocalBookingUpdate?: (bookingId: string, updates: Partial<BookingRecord>) => void;
}

const STATUS_DESCRIPTIONS: Record<BookingTrackingStatus, string> = {
  Confirmed: 'Booking confirmed & scheduled in SSV Hyderabad dispatch.',
  Assigned: 'Verified cleaning specialist assigned to your visit.',
  'On the way': 'Your SSV crew is en route to your Hyderabad address.',
  Started: 'Service is actively in progress at your home.',
  Completed: 'Deep clean complete & quality checklist signed off.',
};

export function TrackBookingPage({
  bookings,
  initialBookingId,
  compact = false,
  onStartNewBooking,
  onSelectBookingId,
  onLocalBookingUpdate,
}: TrackBookingPageProps) {
  const [searchInput, setSearchInput] = useState(initialBookingId || '');
  const [activeQuery, setActiveQuery] = useState(initialBookingId || '');
  const [remoteMatch, setRemoteMatch] = useState<BookingRecord | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSaved, setReviewSaved] = useState(false);

  useEffect(() => {
    if (initialBookingId) {
      setSearchInput(initialBookingId);
      setActiveQuery(initialBookingId);
    }
  }, [initialBookingId]);

  const localMatch = useMemo(
    () => findMatchingBooking(bookings, activeQuery),
    [bookings, activeQuery]
  );

  // If user navigated to /track/SSV-HYD-... or searched an ID not in initial bookings, query Firestore directly
  useEffect(() => {
    const q = activeQuery.trim().toUpperCase();
    if (!q || localMatch) {
      setRemoteMatch(null);
      setIsLookingUp(false);
      return;
    }

    let cancelled = false;
    setIsLookingUp(true);
    fetchBookingByIdFromFirestore(q)
      .then((found) => {
        if (!cancelled) {
          setRemoteMatch(found);
          setIsLookingUp(false);
        }
      })
      .catch(() => {
        if (!cancelled) setIsLookingUp(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeQuery, localMatch]);

  const activeBooking = localMatch || (activeQuery.trim() ? remoteMatch : null);
  const currentIdx = activeBooking
    ? Math.max(0, TRACKING_STATUS_ORDER.indexOf(activeBooking.status))
    : 0;
  const progressPercent =
    TRACKING_STATUS_ORDER.length > 1
      ? Math.round((currentIdx / (TRACKING_STATUS_ORDER.length - 1)) * 100)
      : 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim();
    setActiveQuery(cleaned);
    setReviewSaved(false);
    const matched = findMatchingBooking(bookings, cleaned);
    if (matched && onSelectBookingId) {
      onSelectBookingId(matched.bookingId);
    }
  };

  const handleSelectQuickBooking = (bookingId: string) => {
    setSearchInput(bookingId);
    setActiveQuery(bookingId);
    setReviewSaved(false);
    if (onSelectBookingId) {
      onSelectBookingId(bookingId);
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveQuery('');
    setRemoteMatch(null);
    setReviewSaved(false);
  };

  const handleCopyBookingLink = async () => {
    if (!activeBooking || typeof window === 'undefined') return;
    const shareUrl = `${window.location.origin}/track/${encodeURIComponent(
      activeBooking.bookingId
    )}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking) return;
    const reviewPayload = {
      rating,
      comment: reviewComment.trim() || 'Great service!',
    };
    onLocalBookingUpdate?.(activeBooking.bookingId, { review: reviewPayload });
    setReviewSaved(true);
    try {
      await updateBookingInFirestore(activeBooking.bookingId, {
        review: reviewPayload,
      });
    } catch {
      // local state updated smoothly
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mx-auto max-w-4xl space-y-5 ${compact ? 'pb-24 pt-1' : 'pb-10'}`}
    >
      {/* Header + Working Search Form */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold text-[#4A7031]">Live Booking Tracking</p>
          <h1
            className={`font-extrabold text-[#1F331B] ${
              compact ? 'text-xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            Track Your Service Professional
          </h1>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
          <label className="flex flex-1 md:w-64 items-center gap-2 rounded-2xl bg-white px-3.5 py-2.5 border border-[#3A5A32]/15 focus-within:border-[#4A7031] shadow-xs">
            <Search className="h-4 w-4 text-[#4A7031] shrink-0" />
            <input
              type="text"
              aria-label="Search by Booking ID or mobile number"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setActiveQuery(e.target.value);
                setReviewSaved(false);
              }}
              placeholder="Booking ID or mobile..."
              className="w-full bg-transparent text-xs font-semibold text-[#1F331B] outline-none placeholder:text-[#3A5A32]/45"
            />
            {searchInput && (
              <button
                type="button"
                aria-label="Clear booking search"
                onClick={handleClearSearch}
                className="flex h-5 w-5 items-center justify-center rounded-full text-[#3A5A32]/60 hover:text-[#1F331B] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>
          <motion.button
            type="submit"
            whileTap={SSV_TAP}
            className="min-h-[40px] rounded-2xl bg-[#1E4618] hover:bg-[#142911] px-4 text-xs font-extrabold text-white shadow-xs cursor-pointer shrink-0"
          >
            Track
          </motion.button>
        </form>
      </div>

      {/* Recent Bookings Quick Tabs */}
      {bookings.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {bookings.slice(0, 6).map((b) => {
            const isSelected = activeBooking?.bookingId === b.bookingId;
            return (
              <motion.button
                key={b.bookingId}
                type="button"
                whileTap={SSV_TAP}
                onClick={() => handleSelectQuickBooking(b.bookingId)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold border transition cursor-pointer tabular-nums ${
                  isSelected
                    ? 'bg-[#1E4618] text-white border-[#1E4618] shadow-xs'
                    : 'bg-white text-[#1F331B] border-[#3A5A32]/12 hover:bg-[#F4F1EA]'
                }`}
              >
                {b.bookingId} · {b.status}
              </motion.button>
            );
          })}
        </div>
      )}

      {isLookingUp ? (
        <div className="rounded-[26px] bg-white p-8 text-center border border-[#3A5A32]/10 shadow-xs space-y-2">
          <Truck className="mx-auto h-9 w-9 text-[#4A7031] animate-pulse" />
          <p className="text-sm font-extrabold text-[#1F331B]">
            Looking up booking &ldquo;{activeQuery.trim().toUpperCase()}&rdquo;...
          </p>
        </div>
      ) : !activeBooking && activeQuery.trim() ? (
        <div className="rounded-[26px] bg-white p-8 text-center border border-[#3A5A32]/12 shadow-xs space-y-3">
          <Search className="mx-auto h-9 w-9 text-[#4A7031]/70" />
          <h2 className="text-lg font-extrabold text-[#1F331B]">
            No booking found matching &ldquo;{activeQuery.trim()}&rdquo;
          </h2>
          <p className="text-xs text-[#3A5A32]/75 max-w-md mx-auto">
            Double-check your Booking ID (for example <span className="font-mono font-bold">SSV-HYD-842190</span>) or enter the 10-digit mobile number used during booking.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            {bookings.length > 0 && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="rounded-xl bg-[#EDF2E7] px-4 py-2.5 text-xs font-extrabold text-[#1F331B] cursor-pointer"
              >
                Show Latest Booking
              </button>
            )}
            <button
              type="button"
              onClick={onStartNewBooking}
              className="rounded-xl bg-[#1E4618] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
              Book a Service Now
            </button>
          </div>
        </div>
      ) : !activeBooking ? (
        <div className="rounded-[28px] bg-white p-8 text-center border border-[#3A5A32]/10 shadow-xs">
          <Truck className="mx-auto h-10 w-10 text-[#4A7031]" />
          <h2 className="mt-3 text-lg font-extrabold text-[#1F331B]">No active bookings yet</h2>
          <p className="mt-1 text-xs text-[#3A5A32]/70">
            Complete the 4-step booking flow to generate a live Booking ID for your home service.
          </p>
          <button
            type="button"
            onClick={onStartNewBooking}
            className="mt-4 rounded-xl bg-[#1E4618] px-6 py-2.5 text-xs font-extrabold text-white cursor-pointer"
          >
            Book a Service Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Live Status & 5-Stage Progress Stepper Card */}
          <div className="rounded-[26px] bg-white p-5 sm:p-6 border border-[#3A5A32]/12 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#3A5A32]/10">
              <div className="flex items-center gap-3.5 min-w-0">
                <img
                  src={getServiceImageForBooking(activeBooking.serviceId)}
                  alt={activeBooking.serviceTitle}
                  className="h-14 w-14 rounded-2xl object-cover shrink-0 border border-[#3A5A32]/12"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold font-mono text-[#4A7031]">
                      {activeBooking.bookingId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyBookingLink}
                      aria-label="Copy tracking link"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F3] px-2 py-0.5 text-[10px] font-bold text-[#3A5A32] border border-[#3A5A32]/12 hover:bg-[#EDF2E7] cursor-pointer"
                    >
                      {copiedId ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      {copiedId ? 'Copied' : 'Share Link'}
                    </button>
                  </div>
                  <h2 className="mt-0.5 text-base sm:text-lg font-extrabold text-[#1F331B]">
                    {activeBooking.serviceTitle} ({activeBooking.propertySize})
                  </h2>
                  <p className="text-xs text-[#3A5A32]/75">
                    {activeBooking.date} · {activeBooking.timeSlot}
                  </p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E4618] bg-[#DFF0CE] px-3 py-1.5 rounded-full">
                  <span className="h-2 w-2 rounded-full bg-[#3F8D29] animate-pulse" />
                  {activeBooking.status}
                </span>
                <span className="text-xs font-extrabold text-[#1F331B] tabular-nums">
                  {activeBooking.pricing.isQuoteRequest
                    ? 'Free Inspection Quote'
                    : `₹${activeBooking.pricing.estimatedPrice.toLocaleString('en-IN')} · ${activeBooking.paymentMethod}`}
                </span>
              </div>
            </div>

            {/* Active Stage Caption */}
            <p className="mt-3 text-xs font-semibold text-[#3A5A32]">
              {STATUS_DESCRIPTIONS[activeBooking.status]}
            </p>

            {/* Animated Progress Connector + 5 Milestones */}
            <div className="relative mt-5">
              <div className="absolute left-[10%] right-[10%] top-4 h-1 rounded-full bg-[#ECE7DC]" />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.round(progressPercent * 0.8)}%` }}
                transition={{ duration: 0.45, ease: SSV_EASE }}
                className="absolute left-[10%] top-4 h-1 rounded-full bg-[#4A7031]"
              />

              <div className="relative grid grid-cols-5 gap-1 sm:gap-3">
                {TRACKING_STATUS_ORDER.map((st, idx) => {
                  const done = idx <= currentIdx;
                  const isCurrent = idx === currentIdx;
                  return (
                    <div key={st} className="flex flex-col items-center text-center">
                      <motion.div
                        animate={isCurrent ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                        transition={{ duration: 1.8, repeat: isCurrent ? Infinity : 0 }}
                        className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition ${
                          done
                            ? 'bg-[#1E4618] text-white shadow-sm ring-4 ring-[#FAF8F3]'
                            : 'bg-[#ECE7DC] text-[#3A5A32]/50 ring-4 ring-[#FAF8F3]'
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                      </motion.div>
                      <span
                        className={`mt-1.5 text-[10px] sm:text-xs font-bold leading-tight ${
                          isCurrent
                            ? 'text-[#1E4618] font-extrabold'
                            : done
                              ? 'text-[#1F331B]'
                              : 'text-[#3A5A32]/45'
                        }`}
                      >
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Assigned Professional & Service Address Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-xs space-y-3">
              <p className="text-xs font-extrabold text-[#4A7031] flex items-center gap-1.5">
                <UserCheck className="h-4 w-4" />
                Assigned SSV Professional
              </p>
              {activeBooking.assignedStaff ? (
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-[#1F331B]">
                      {activeBooking.assignedStaff.name}
                    </p>
                    <p className="text-xs text-[#3A5A32]/75">
                      {activeBooking.assignedStaff.role}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${activeBooking.assignedStaff.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E4618] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                    <a
                      href={`https://wa.me/${activeBooking.assignedStaff.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      aria-label="WhatsApp assigned crew"
                      className="inline-flex items-center justify-center rounded-xl bg-[#EDF2E7] p-2 text-[#1E4618]"
                    >
                      <MessageCircle className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-[#FAF8F3] p-3 text-xs text-[#3A5A32]/80">
                  Our Hyderabad dispatch team is assigning your specialist. You will see their direct phone number here shortly.
                </div>
              )}

              {/* Address + GPS link */}
              <div className="pt-2 border-t border-[#3A5A32]/10 text-xs space-y-1">
                <p className="font-bold text-[#1F331B] flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#4A7031] shrink-0 mt-0.5" />
                  <span>
                    {activeBooking.address.houseNo}, {activeBooking.address.streetArea},{' '}
                    {activeBooking.address.city} {activeBooking.address.pinCode}
                  </span>
                </p>
                {activeBooking.address.coords && (
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${activeBooking.address.coords.lat}&mlon=${activeBooking.address.coords.lng}#map=17/${activeBooking.address.coords.lat}/${activeBooking.address.coords.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4A7031] hover:underline pl-5"
                  >
                    View Service GPS Pin
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-xs space-y-3">
              <p className="text-xs font-extrabold text-[#4A7031] flex items-center gap-1.5">
                <Bell className="h-4 w-4" />
                Live Dispatch &amp; Scope Updates
              </p>
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {(activeBooking.notifications || ['Booking received and queued in Hyderabad dispatch.']).map(
                  (n, i) => (
                    <p
                      key={i}
                      className="text-[11px] leading-relaxed text-[#3A5A32]/90 bg-[#FAF8F3] rounded-xl px-3 py-2"
                    >
                      {n}
                    </p>
                  )
                )}
              </div>
              {activeBooking.additionalServices.length > 0 && (
                <p className="text-[11px] text-[#3A5A32]/80 pt-1 border-t border-[#3A5A32]/10">
                  <strong className="text-[#1F331B]">Included Add-ons:</strong>{' '}
                  {activeBooking.additionalServices.join(' · ')}
                </p>
              )}
            </div>
          </div>

          {/* Before / After Photos */}
          {(activeBooking.verificationPhotos?.before || activeBooking.verificationPhotos?.after) && (
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-xs">
              <p className="text-xs font-extrabold text-[#4A7031] flex items-center gap-1.5 mb-3">
                <Camera className="h-4 w-4" />
                Staff Verification Photos (Before &amp; After)
              </p>
              <div className="grid grid-cols-2 gap-3">
                {activeBooking.verificationPhotos.before && (
                  <div>
                    <span className="text-[10px] font-bold text-[#3A5A32]/65">Before</span>
                    <img
                      src={activeBooking.verificationPhotos.before}
                      alt="Before service"
                      className="mt-1 h-32 w-full rounded-2xl object-cover"
                    />
                  </div>
                )}
                {activeBooking.verificationPhotos.after && (
                  <div>
                    <span className="text-[10px] font-bold text-emerald-700">After</span>
                    <img
                      src={activeBooking.verificationPhotos.after}
                      alt="After service"
                      className="mt-1 h-32 w-full rounded-2xl object-cover"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Customer Review */}
          <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-xs">
            <h3 className="text-sm font-extrabold text-[#1F331B]">Rate Your SSV Experience</h3>
            {activeBooking.review || reviewSaved ? (
              <div className="mt-2 flex items-center gap-2 text-xs font-bold text-emerald-700">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span>
                  Thank you! Rated {activeBooking.review?.rating || rating}/5 —{' '}
                  {activeBooking.review?.comment || reviewComment}
                </span>
              </div>
            ) : (
              <form onSubmit={handleReviewSubmit} className="mt-3 flex flex-col sm:flex-row gap-2.5">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={`Rate ${n} stars`}
                      onClick={() => setRating(n)}
                      className="cursor-pointer p-1"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          n <= rating ? 'fill-amber-400 text-amber-400' : 'text-[#3A5A32]/25'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share feedback on our cleaning team..."
                  className="flex-1 rounded-xl bg-[#FAF8F3] px-3.5 py-2 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#1E4618] hover:bg-[#142911] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                >
                  Submit Review
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

interface AdminStaffPageProps {
  bookings: BookingRecord[];
  staffList: StaffMember[];
  usersList: UserProfile[];
  compact?: boolean;
  onStartNewBooking?: () => void;
  onExitAdmin?: () => void;
  onLocalBookingUpdate: (bookingId: string, updates: Partial<BookingRecord>) => void;
  onLocalBookingDelete: (bookingId: string) => void;
  onLocalStaffToggle: (staffId: string, available: boolean) => void;
  onLocalStaffAdd: (member: StaffMember) => void;
}

const STATUS_STYLE: Record<
  BookingTrackingStatus,
  { text: string; bg: string; border: string }
> = {
  Confirmed: {
    text: 'text-amber-800',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
  },
  Assigned: {
    text: 'text-sky-800',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
  },
  'On the way': {
    text: 'text-indigo-800',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
  },
  Started: {
    text: 'text-[#3A5A32]',
    bg: 'bg-[#EDF2E7]',
    border: 'border-[#4A7031]/30',
  },
  Completed: {
    text: 'text-emerald-800',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
};

export function AdminStaffPage({
  bookings,
  staffList,
  usersList,
  compact = false,
  onStartNewBooking,
  onExitAdmin,
  onLocalBookingUpdate,
  onLocalBookingDelete,
  onLocalStaffToggle,
  onLocalStaffAdd,
}: AdminStaffPageProps) {
  const [adminTab, setAdminTab] = useState<'bookings' | 'users' | 'staff'>('bookings');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingTrackingStatus>('All');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedStaffForBooking, setSelectedStaffForBooking] = useState<Record<string, string>>({});

  // Add Staff form
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Deep Cleaning Specialist');
  const [newStaffSpecialty, setNewStaffSpecialty] = useState<'Cleaning' | 'Gardening' | 'All-Rounder'>('Cleaning');
  const [newStaffPhone, setNewStaffPhone] = useState('');

  const totalRevenue = bookings.reduce(
    (sum, b) => sum + (b.pricing.isQuoteRequest ? 0 : b.pricing.estimatedPrice),
    0
  );
  const activeStaffCount = staffList.filter((s) => s.available).length;
  const activeJobsCount = bookings.filter((b) => b.status !== 'Completed').length;

  const filteredBookings = useMemo(
    () => filterAdminBookings(bookings, statusFilter, bookingSearch),
    [bookings, statusFilter, bookingSearch]
  );

  const handleToggleStaff = async (member: StaffMember) => {
    const next = !member.available;
    onLocalStaffToggle(member.id, next);
    try {
      await toggleStaffAvailabilityInFirestore(member.id, next);
    } catch {
      // local state updated
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffPhone.trim()) return;
    const member: StaffMember = {
      id: `staff-${Date.now()}`,
      name: newStaffName.trim(),
      role: newStaffRole.trim() || 'Cleaning Professional',
      specialty: newStaffSpecialty,
      phone: newStaffPhone.trim(),
      available: true,
      rating: 4.9,
    };
    onLocalStaffAdd(member);
    setNewStaffName('');
    setNewStaffPhone('');
    try {
      await addStaffMemberInFirestore(member);
    } catch {
      // local state updated
    }
  };

  const handleDeleteBooking = async (bookingId: string) => {
    onLocalBookingDelete(bookingId);
    try {
      await deleteBookingInFirestore(bookingId);
    } catch {
      // local state updated
    }
  };

  const handleToggleUserRole = async (u: UserProfile) => {
    const nextRole = u.role === 'admin' ? 'customer' : 'admin';
    try {
      await updateUserRoleInFirestore(u.uid, nextRole);
    } catch {
      // ignore
    }
  };

  const handleAssignAndStatus = async (
    booking: BookingRecord,
    nextStatus: BookingTrackingStatus,
    explicitStaffId?: string
  ) => {
    const chosenStaffId =
      explicitStaffId ||
      selectedStaffForBooking[booking.bookingId] ||
      booking.assignedStaff?.id ||
      staffList[0]?.id;
    const staffObj = staffList.find((s) => s.id === chosenStaffId) || staffList[0];

    const newNote = `WhatsApp/SMS: Booking ${booking.bookingId} updated to "${nextStatus}"${
      staffObj ? ` (Crew: ${staffObj.name})` : ''
    }.`;

    const updates: Partial<BookingRecord> = {
      status: nextStatus,
      assignedStaff: staffObj
        ? {
            id: staffObj.id,
            name: staffObj.name,
            phone: staffObj.phone,
            role: staffObj.role,
          }
        : booking.assignedStaff,
      notifications: [newNote, ...(booking.notifications || [])],
    };

    onLocalBookingUpdate(booking.bookingId, updates);
    try {
      await updateBookingInFirestore(booking.bookingId, updates);
    } catch {
      // local state updated
    }
  };

  const handleAttachVerificationPhotos = async (booking: BookingRecord) => {
    const updates: Partial<BookingRecord> = {
      verificationPhotos: {
        before: '/images/sofa-cleaning.jpg',
        after: getServiceImageForBooking(booking.serviceId),
      },
      notifications: [
        `Staff uploaded Before & After verification photos for ${booking.bookingId}.`,
        ...(booking.notifications || []),
      ],
    };
    onLocalBookingUpdate(booking.bookingId, updates);
    try {
      await updateBookingInFirestore(booking.bookingId, updates);
    } catch {
      // local state updated
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mx-auto max-w-6xl space-y-6 ${compact ? 'pb-16 pt-1' : 'pb-12'}`}
    >
      {/* Operations Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#3A5A32]/12">
        <div>
          <p className="text-xs font-semibold text-[#4A7031]">
            SSV Hyderabad · Dispatch Console (/admin)
          </p>
          <h1 className={`mt-0.5 font-extrabold text-[#1F331B] tracking-tight ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
            Booking &amp; Crew Operations
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {onExitAdmin && (
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white hover:bg-[#F4F1EA] px-3.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Storefront
            </button>
          )}
          {onStartNewBooking && (
            <button
              type="button"
              onClick={onStartNewBooking}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#3A5A32] hover:bg-[#1F331B] px-4 text-xs font-extrabold text-white shadow-xs cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              New Booking
            </button>
          )}
        </div>
      </div>

      {/* Clean Tabular KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10">
          <p className="text-xs font-semibold text-[#3A5A32]/70">Active Bookings</p>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold text-[#1F331B] tabular-nums">
              {activeJobsCount}
            </span>
            <span className="text-[11px] font-semibold text-[#3A5A32]/60 tabular-nums">
              of {bookings.length} total
            </span>
          </div>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10">
          <p className="text-xs font-semibold text-[#3A5A32]/70">Order Volume</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#3A5A32] tabular-nums">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10">
          <p className="text-xs font-semibold text-[#3A5A32]/70">Available Crew</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#1F331B] tabular-nums">
            {activeStaffCount}
            <span className="text-sm font-semibold text-[#3A5A32]/55">/{staffList.length}</span>
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10">
          <p className="text-xs font-semibold text-[#3A5A32]/70">Registered Accounts</p>
          <p className="mt-1.5 text-2xl font-extrabold text-[#1F331B] tabular-nums">
            {usersList.length}
          </p>
        </div>
      </div>

      {/* Segmented Admin Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-[#F4F1EA] p-1 border border-[#3A5A32]/10">
          {(
            [
              { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Wrench },
              { id: 'staff', label: `Staff Crew (${staffList.length})`, icon: ShieldCheck },
              { id: 'users', label: `Customers (${usersList.length})`, icon: Users },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = adminTab === tab.id;
            return (
              <motion.button
                key={tab.id}
                type="button"
                whileTap={SSV_TAP}
                onClick={() => setAdminTab(tab.id)}
                className={`relative inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  active ? 'text-[#1F331B]' : 'text-[#3A5A32]/75 hover:text-[#1F331B]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="adminTabActiveBg"
                    transition={SSV_SPRING}
                    className="absolute inset-0 rounded-lg bg-white shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{tab.label}</span>
              </motion.button>
            );
          })}
        </div>

        {adminTab === 'bookings' && (
          <label className="flex w-full sm:w-72 items-center gap-2 rounded-xl bg-white px-3.5 py-2 border border-[#3A5A32]/12 focus-within:border-[#4A7031]">
            <Search className="h-3.5 w-3.5 text-[#3A5A32]/55 shrink-0" />
            <input
              type="text"
              value={bookingSearch}
              onChange={(e) => setBookingSearch(e.target.value)}
              placeholder="Search ID, customer, area..."
              className="w-full bg-transparent text-xs font-semibold text-[#1F331B] outline-none"
            />
          </label>
        )}
      </div>

      {/* STAFF MANAGEMENT TAB */}
      {adminTab === 'staff' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-white p-5 border border-[#3A5A32]/10">
            <h2 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2 mb-4">
              <ShieldCheck className="h-4 w-4 text-[#4A7031]" />
              Live Staff Availability — Hyderabad Crew
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {staffList.map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl bg-[#FAF8F3] p-4 border border-[#3A5A32]/10 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EDF2E7] text-xs font-extrabold text-[#3A5A32]">
                        {member.name
                          .split(' ')
                          .map((p) => p[0])
                          .join('')
                          .slice(0, 2)}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#1F331B] tabular-nums">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        {member.rating}
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm font-extrabold text-[#1F331B]">{member.name}</p>
                    <p className="text-xs text-[#3A5A32]/75">{member.role}</p>
                    <p className="mt-1 text-[11px] font-medium text-[#3A5A32]/65 tabular-nums">
                      {member.phone} · {member.specialty}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStaff(member)}
                    className={`min-h-[36px] rounded-xl text-xs font-bold transition cursor-pointer ${
                      member.available
                        ? 'bg-[#3A5A32] text-white'
                        : 'bg-[#E8E4DA] text-[#1F331B]'
                    }`}
                  >
                    {member.available ? 'Available for Dispatch' : 'Currently Busy'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddStaff}
            className="rounded-2xl bg-white p-5 border border-[#3A5A32]/10 space-y-3"
          >
            <h3 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#4A7031]" />
              Add Crew Member
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                required
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl bg-[#FAF8F3] px-3 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
              />
              <input
                type="text"
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value)}
                placeholder="Role"
                className="rounded-xl bg-[#FAF8F3] px-3 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
              />
              <select
                value={newStaffSpecialty}
                onChange={(e) =>
                  setNewStaffSpecialty(e.target.value as 'Cleaning' | 'Gardening' | 'All-Rounder')
                }
                className="rounded-xl bg-[#FAF8F3] px-3 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
              >
                <option value="Cleaning">Cleaning</option>
                <option value="Gardening">Gardening</option>
                <option value="All-Rounder">All-Rounder</option>
              </select>
              <input
                type="tel"
                required
                value={newStaffPhone}
                onChange={(e) => setNewStaffPhone(e.target.value)}
                placeholder="+91 98480..."
                className="rounded-xl bg-[#FAF8F3] px-3 py-2.5 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-[#3A5A32] hover:bg-[#1F331B] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
            >
              Add Staff Member
            </button>
          </form>
        </section>
      )}

      {/* CUSTOMERS TAB */}
      {adminTab === 'users' && (
        <section className="space-y-3">
          {usersList.length === 0 ? (
            <div className="rounded-2xl bg-white p-8 text-center text-xs text-[#3A5A32]/70 border border-[#3A5A32]/10">
              No registered user accounts in Firebase yet. Customer accounts created via Sign Up appear here automatically.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {usersList.map((u) => {
                const userBookings = bookings.filter(
                  (b) =>
                    b.userId === u.uid ||
                    (b.userEmail && b.userEmail.toLowerCase() === u.email.toLowerCase())
                );
                return (
                  <div
                    key={u.uid}
                    className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-[#1F331B]">{u.name}</p>
                        <p className="text-xs text-[#3A5A32]/75">{u.email}</p>
                        {u.phone && (
                          <p className="text-[11px] font-semibold text-[#4A7031] tabular-nums">
                            {u.phone}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleUserRole(u)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                          u.role === 'admin'
                            ? 'bg-[#3A5A32] text-white'
                            : 'bg-[#F4F1EA] text-[#1F331B]'
                        }`}
                      >
                        {u.role === 'admin' ? 'Operator' : 'Customer'}
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#3A5A32]/75 pt-2 border-t border-[#3A5A32]/10 tabular-nums">
                      <span>Bookings: <strong>{userBookings.length}</strong></span>
                      <span>Saved Pins: <strong>{u.savedLocations?.length || 0}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* REALISTIC BOOKING ORDER CARDS TAB */}
      {adminTab === 'bookings' && (
        <section className="space-y-4">
          {/* Status Filter Bar with Live Counts */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {(['All', ...TRACKING_STATUS_ORDER] as const).map((st) => {
              const count =
                st === 'All' ? bookings.length : bookings.filter((b) => b.status === st).length;
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer tabular-nums border ${
                    active
                      ? 'bg-[#3A5A32] text-white border-[#3A5A32]'
                      : 'bg-white text-[#1F331B] border-[#3A5A32]/12 hover:bg-[#F4F1EA]'
                  }`}
                >
                  {st} <span className="opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl bg-white p-10 text-center border border-[#3A5A32]/10 space-y-3">
              <p className="text-sm font-extrabold text-[#1F331B]">
                No bookings match this filter
              </p>
              <p className="text-xs text-[#3A5A32]/70">
                Try clearing the search query or selecting &ldquo;All&rdquo; statuses.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All');
                  setBookingSearch('');
                }}
                className="rounded-xl bg-[#3A5A32] px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                Show All Bookings
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((b, cardIdx) => {
                const statusIdx = TRACKING_STATUS_ORDER.indexOf(b.status);
                const nextStatus = getNextBookingStatus(b.status);
                const statusTheme = STATUS_STYLE[b.status];
                const serviceImg = getServiceImageForBooking(b.serviceId);
                const assignedId =
                  selectedStaffForBooking[b.bookingId] || b.assignedStaff?.id || staffList[0]?.id;
                const customerInitials = b.customer.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <motion.article
                    key={b.bookingId}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.24, delay: cardIdx * 0.04, ease: SSV_EASE }}
                    className="overflow-hidden rounded-[22px] bg-white border border-[#3A5A32]/12 shadow-[0_4px_18px_rgba(31,51,27,0.05)]"
                  >
                    {/* Card Header: Service Photo + Order ID + Live Status + Price */}
                    <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 bg-[#FAF8F3]/75 border-b border-[#3A5A32]/10">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={serviceImg}
                          alt={b.serviceTitle}
                          className="h-14 w-14 rounded-xl object-cover shrink-0 border border-[#3A5A32]/10"
                        />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                            <span className="font-mono font-extrabold text-[#1F331B] tracking-tight">
                              {b.bookingId}
                            </span>
                            <span aria-hidden="true" className="text-[#3A5A32]/35">
                              ·
                            </span>
                            <span className="text-[11px] font-semibold text-[#3A5A32]/65 tabular-nums">
                              Booked {formatRelativeTime(b.createdAt)}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold border ${statusTheme.bg} ${statusTheme.text} ${statusTheme.border}`}
                            >
                              {b.status === 'Completed' ? (
                                <CheckCircle2 className="h-3 w-3" />
                              ) : (
                                <Clock className="h-3 w-3" />
                              )}
                              {b.status}
                            </span>
                          </div>
                          <h3 className="mt-1 text-base font-extrabold text-[#1F331B] truncate">
                            {b.serviceTitle} — {b.propertySize}
                          </h3>
                          <p className="text-xs font-medium text-[#3A5A32]/75">
                            {b.workType}
                            {b.additionalServices.length > 0 && (
                              <span> · +{b.additionalServices.length} add-ons</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-lg font-extrabold text-[#1F331B] tabular-nums">
                          {b.pricing.isQuoteRequest
                            ? 'Site Quote'
                            : `₹${b.pricing.estimatedPrice.toLocaleString('en-IN')}`}
                        </p>
                        <p className="mt-0.5 inline-flex items-center justify-end gap-1 text-[11px] font-semibold text-[#4A7031]">
                          <CreditCard className="h-3 w-3" />
                          {b.paymentMethod}
                        </p>
                      </div>
                    </div>

                    {/* Structured 3-Column Operations Details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#3A5A32]/10 px-5 py-4 text-xs">
                      {/* Column 1: Customer & Contact */}
                      <div className="pb-3.5 md:pb-0 md:pr-4 space-y-2">
                        <p className="text-[11px] font-bold text-[#3A5A32]/60">Customer</p>
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EDF2E7] text-xs font-extrabold text-[#3A5A32]">
                            {customerInitials || 'CU'}
                          </span>
                          <div className="min-w-0">
                            <p className="font-extrabold text-[#1F331B] truncate">
                              {b.customer.name}
                            </p>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <a
                                href={`tel:${b.customer.mobile}`}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A7031] hover:underline tabular-nums"
                              >
                                <Phone className="h-3 w-3" />
                                {b.customer.mobile}
                              </a>
                              {b.customer.otpVerified && (
                                <span className="text-[10px] font-semibold text-[#3A5A32]/70">
                                  · OTP Verified
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        {b.customer.instructions && (
                          <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-[#3A5A32]/85 bg-[#FAF8F3] rounded-xl p-2.5">
                            <FileText className="h-3.5 w-3.5 text-[#4A7031] shrink-0 mt-0.5" />
                            <span>{b.customer.instructions}</span>
                          </p>
                        )}
                      </div>

                      {/* Column 2: Schedule & Service Location */}
                      <div className="py-3.5 md:py-0 md:px-4 space-y-2">
                        <p className="text-[11px] font-bold text-[#3A5A32]/60">
                          Schedule &amp; Property
                        </p>
                        <p className="font-extrabold text-[#1F331B] flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#4A7031] shrink-0" />
                          <span>
                            {b.date} · {b.timeSlot}
                          </span>
                        </p>
                        <p className="text-[#3A5A32]/80 leading-relaxed flex items-start gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[#4A7031] shrink-0 mt-0.5" />
                          <span>
                            {b.address.houseNo}, {b.address.streetArea}, {b.address.city}{' '}
                            <span className="font-mono font-bold text-[#1F331B]">
                              {b.address.pinCode}
                            </span>
                            {b.address.landmark ? ` (${b.address.landmark})` : ''}
                          </span>
                        </p>
                        {b.address.coords && (
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${b.address.coords.lat}&mlon=${b.address.coords.lng}#map=17/${b.address.coords.lat}/${b.address.coords.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#4A7031] hover:underline font-mono"
                          >
                            Open GPS Pin ({b.address.coords.lat.toFixed(4)},{' '}
                            {b.address.coords.lng.toFixed(4)})
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>

                      {/* Column 3: Scope, Add-ons & Crew Assignment */}
                      <div className="pt-3.5 md:pt-0 md:pl-4 space-y-2.5">
                        <p className="text-[11px] font-bold text-[#3A5A32]/60">
                          Assigned Crew &amp; Add-ons
                        </p>

                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Assign crew for ${b.bookingId}`}
                            value={assignedId}
                            onChange={(e) => {
                              const staffId = e.target.value;
                              setSelectedStaffForBooking((prev) => ({
                                ...prev,
                                [b.bookingId]: staffId,
                              }));
                              handleAssignAndStatus(
                                b,
                                b.status === 'Confirmed' ? 'Assigned' : b.status,
                                staffId
                              );
                            }}
                            className="flex-1 min-w-0 rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 outline-none"
                          >
                            {staffList.map((st) => (
                              <option key={st.id} value={st.id}>
                                {st.name} · {st.specialty} ({st.available ? 'Free' : 'Busy'})
                              </option>
                            ))}
                          </select>
                          {b.assignedStaff && (
                            <a
                              href={`tel:${b.assignedStaff.phone}`}
                              aria-label={`Call ${b.assignedStaff.name}`}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EDF2E7] text-[#3A5A32]"
                            >
                              <Phone className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>

                        {b.additionalServices.length > 0 ? (
                          <p className="text-[11px] text-[#3A5A32]/80 leading-relaxed">
                            <span className="font-bold text-[#1F331B]">Extras: </span>
                            {b.additionalServices.join(' · ')}
                          </p>
                        ) : (
                          <p className="text-[11px] text-[#3A5A32]/60">No extra add-ons selected</p>
                        )}

                        {b.verificationPhotos?.after && (
                          <div className="flex items-center gap-2 pt-0.5">
                            <img
                              src={b.verificationPhotos.before}
                              alt="Before check"
                              className="h-9 w-12 rounded-lg object-cover border border-[#3A5A32]/15"
                            />
                            <img
                              src={b.verificationPhotos.after}
                              alt="After check"
                              className="h-9 w-12 rounded-lg object-cover border border-[#3A5A32]/15"
                            />
                            <span className="text-[10px] font-bold text-emerald-700">
                              Photos verified
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Interactive 5-Stage Dispatch Pipeline & Primary Actions */}
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 px-5 py-3.5 bg-[#FAF8F3]/50 border-t border-[#3A5A32]/10">
                      <div className="grid grid-cols-5 gap-1.5 flex-1">
                        {TRACKING_STATUS_ORDER.map((st, idx) => {
                          const completed = idx < statusIdx;
                          const current = idx === statusIdx;
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleAssignAndStatus(b, st)}
                              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-1.5 text-[11px] font-bold transition cursor-pointer whitespace-nowrap ${
                                current
                                  ? 'bg-[#3A5A32] text-white shadow-xs'
                                  : completed
                                  ? 'bg-[#EDF2E7] text-[#3A5A32]'
                                  : 'bg-white text-[#3A5A32]/60 border border-[#3A5A32]/10 hover:text-[#1F331B]'
                              }`}
                            >
                              {completed && <Check className="h-3 w-3 shrink-0" />}
                              <span className="truncate">{st}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {nextStatus && (
                          <button
                            type="button"
                            onClick={() => handleAssignAndStatus(b, nextStatus)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#4A7031] hover:bg-[#3A5A32] px-3.5 text-xs font-extrabold text-white transition cursor-pointer whitespace-nowrap"
                          >
                            <span>Mark {nextStatus}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleAttachVerificationPhotos(b)}
                          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white hover:bg-[#EDF2E7] border border-[#3A5A32]/15 px-3 text-xs font-bold text-[#1F331B] transition cursor-pointer whitespace-nowrap"
                        >
                          <Camera className="h-3.5 w-3.5 text-[#4A7031]" />
                          <span>{b.verificationPhotos ? 'Update Photos' : 'Add Photos'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(b.bookingId)}
                          aria-label={`Delete ${b.bookingId}`}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white hover:bg-rose-50 border border-[#3A5A32]/15 hover:border-rose-200 text-[#3A5A32]/60 hover:text-rose-600 transition cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </motion.div>
  );
}
