import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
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
} from 'lucide-react';
import {
  TRACKING_STATUS_ORDER,
  type BookingRecord,
  type BookingTrackingStatus,
  type StaffMember,
  type UserProfile,
} from '../data/bookingData';
import {
  addStaffMemberInFirestore,
  deleteBookingInFirestore,
  toggleStaffAvailabilityInFirestore,
  updateBookingInFirestore,
  updateUserRoleInFirestore,
} from '../lib/bookingStore';

interface TrackBookingPageProps {
  bookings: BookingRecord[];
  initialBookingId?: string | null;
  compact?: boolean;
  onStartNewBooking: () => void;
}

export function TrackBookingPage({
  bookings,
  initialBookingId,
  compact = false,
  onStartNewBooking,
}: TrackBookingPageProps) {
  const [searchId, setSearchId] = useState(initialBookingId || '');
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSaved, setReviewSaved] = useState(false);

  useEffect(() => {
    if (initialBookingId) {
      setSearchId(initialBookingId);
    }
  }, [initialBookingId]);

  const activeBooking =
    bookings.find(
      (b) => b.bookingId.toLowerCase() === (searchId || initialBookingId || '').trim().toLowerCase()
    ) || bookings[0];

  const currentIdx = activeBooking
    ? TRACKING_STATUS_ORDER.indexOf(activeBooking.status)
    : 0;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBooking) return;
    try {
      await updateBookingInFirestore(activeBooking.bookingId, {
        review: { rating, comment: reviewComment.trim() || 'Great service!' },
      });
    } catch {
      // handled gracefully
    }
    setReviewSaved(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mx-auto max-w-4xl space-y-5 ${compact ? 'pb-24 pt-1' : 'pb-10'}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#4A7031]">
            Live Booking Tracking
          </span>
          <h1 className={`font-extrabold text-[#1F331B] ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
            Track Your Service Professional
          </h1>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-2 border border-[#3A5A32]/10 shadow-sm">
          <Search className="h-4 w-4 text-[#4A7031]" />
          <input
            type="text"
            value={searchId}
            onChange={(e) => setSearchId(e.target.value)}
            placeholder="Enter Booking ID (SSV-HYD-...)"
            className="w-48 bg-transparent text-xs font-semibold outline-none"
          />
        </div>
      </div>

      {/* Recent Bookings Quick Pills */}
      {bookings.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {bookings.slice(0, 6).map((b) => (
            <button
              key={b.bookingId}
              type="button"
              onClick={() => {
                setSearchId(b.bookingId);
                setReviewSaved(false);
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold border transition cursor-pointer ${
                activeBooking?.bookingId === b.bookingId
                  ? 'bg-[#3A5A32] text-white border-[#3A5A32]'
                  : 'bg-white text-[#1F331B] border-[#3A5A32]/10'
              }`}
            >
              {b.bookingId} • {b.status}
            </button>
          ))}
        </div>
      )}

      {!activeBooking ? (
        <div className="rounded-[28px] bg-white p-8 text-center border border-[#3A5A32]/8 shadow-sm">
          <Truck className="mx-auto h-10 w-10 text-[#4A7031]" />
          <h2 className="mt-3 text-lg font-extrabold text-[#1F331B]">No active bookings yet</h2>
          <p className="mt-1 text-xs text-[#3A5A32]/70">
            Complete the 8-step booking journey to generate a live Booking ID stored in Firebase.
          </p>
          <button
            type="button"
            onClick={onStartNewBooking}
            className="mt-4 rounded-full bg-[#3A5A32] px-6 py-2.5 text-xs font-extrabold text-white cursor-pointer"
          >
            Book a Service Now
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Status Stepper Card */}
          <div className="rounded-[26px] bg-white p-5 sm:p-6 border border-[#3A5A32]/8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#3A5A32]/8">
              <div>
                <p className="text-[11px] font-bold text-[#4A7031]">{activeBooking.bookingId}</p>
                <h2 className="text-base sm:text-lg font-extrabold text-[#1F331B]">
                  {activeBooking.serviceTitle} ({activeBooking.propertySize})
                </h2>
                <p className="text-xs text-[#3A5A32]/70">
                  {activeBooking.date} • {activeBooking.timeSlot}
                </p>
              </div>
              <span className="rounded-full bg-[#4A7031]/15 px-3.5 py-1.5 text-xs font-extrabold text-[#3A5A32]">
                {activeBooking.status}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-5 gap-1.5 sm:gap-3">
              {TRACKING_STATUS_ORDER.map((st, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={st} className="flex flex-col items-center text-center">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition ${
                        done
                          ? 'bg-[#4A7031] text-white shadow'
                          : 'bg-[#ECE7DC] text-[#3A5A32]/40'
                      }`}
                    >
                      {done ? <CheckCircle2 className="h-4 w-4" /> : idx + 1}
                    </div>
                    <span
                      className={`mt-1.5 text-[10px] sm:text-xs font-bold ${
                        done ? 'text-[#1F331B]' : 'text-[#3A5A32]/45'
                      }`}
                    >
                      {st}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Assigned Professional & Notifications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/8 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#4A7031] flex items-center gap-1.5">
                <UserCheck className="h-4 w-4" />
                Assigned SSV Professional
              </p>
              {activeBooking.assignedStaff ? (
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-[#1F331B]">
                      {activeBooking.assignedStaff.name}
                    </p>
                    <p className="text-xs text-[#3A5A32]/70">
                      {activeBooking.assignedStaff.role}
                    </p>
                  </div>
                  <a
                    href={`tel:${activeBooking.assignedStaff.phone}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3A5A32] px-3.5 py-2 text-xs font-bold text-white"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call
                  </a>
                </div>
              ) : (
                <p className="mt-3 text-xs text-[#3A5A32]/70">
                  Awaiting dispatch from SSV Hyderabad Admin Portal.
                </p>
              )}
            </div>

            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/8 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#4A7031] flex items-center gap-1.5">
                <Bell className="h-4 w-4" />
                WhatsApp &amp; SMS Updates
              </p>
              <div className="mt-2.5 space-y-1.5 max-h-28 overflow-y-auto">
                {(activeBooking.notifications || ['Booking received and queued.']).map((n, i) => (
                  <p key={i} className="text-[11px] text-[#3A5A32]/80 bg-[#F4F1EA] rounded-xl px-3 py-1.5">
                    {n}
                  </p>
                ))}
              </div>
            </div>
          </div>

          {/* Before / After Photos */}
          {(activeBooking.verificationPhotos?.before || activeBooking.verificationPhotos?.after) && (
            <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/8 shadow-sm">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#4A7031] flex items-center gap-1.5 mb-3">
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
                    <span className="text-[10px] font-bold text-emerald-600">After</span>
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
          <div className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/8 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#1F331B]">Rate Your SSV Experience</h3>
            {activeBooking.review || reviewSaved ? (
              <div className="mt-2 flex items-center gap-2 text-xs font-bold text-emerald-600">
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
                      onClick={() => setRating(n)}
                      className="cursor-pointer"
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
                  className="flex-1 rounded-xl bg-[#F4F1EA] px-3.5 py-2 text-xs font-semibold border border-[#3A5A32]/10 outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#3A5A32] px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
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
  onLocalBookingUpdate: (bookingId: string, updates: Partial<BookingRecord>) => void;
  onLocalBookingDelete: (bookingId: string) => void;
  onLocalStaffToggle: (staffId: string, available: boolean) => void;
  onLocalStaffAdd: (member: StaffMember) => void;
}

export function AdminStaffPage({
  bookings,
  staffList,
  usersList,
  compact = false,
  onLocalBookingUpdate,
  onLocalBookingDelete,
  onLocalStaffToggle,
  onLocalStaffAdd,
}: AdminStaffPageProps) {
  const [adminTab, setAdminTab] = useState<'bookings' | 'users' | 'staff'>('bookings');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingTrackingStatus>('All');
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

  const filteredBookings =
    statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);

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
    nextStatus: BookingTrackingStatus
  ) => {
    const chosenStaffId = selectedStaffForBooking[booking.bookingId] || staffList[0]?.id;
    const staffObj = staffList.find((s) => s.id === chosenStaffId) || staffList[0];

    const newNote = `WhatsApp/SMS: Booking ${booking.bookingId} is now "${nextStatus}"${
      staffObj ? ` (Assigned: ${staffObj.name})` : ''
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
        after: '/images/deep-cleaning.jpg',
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
      className={`mx-auto max-w-5xl space-y-6 ${compact ? 'pb-24 pt-1' : 'pb-10'}`}
    >
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-[#4A7031]">
          Firebase Realtime Operations
        </span>
        <h1 className={`font-extrabold text-[#1F331B] ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
          Admin Management Portal
        </h1>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10 shadow-sm">
          <p className="text-[11px] font-bold text-[#3A5A32]/65">Total Bookings</p>
          <p className="mt-1 text-2xl font-extrabold text-[#1F331B]">{bookings.length}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10 shadow-sm">
          <p className="text-[11px] font-bold text-[#3A5A32]/65">Est. Revenue</p>
          <p className="mt-1 text-2xl font-extrabold text-[#4A7031]">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10 shadow-sm">
          <p className="text-[11px] font-bold text-[#3A5A32]/65">Registered Users</p>
          <p className="mt-1 text-2xl font-extrabold text-[#1F331B]">{usersList.length}</p>
        </div>
        <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/10 shadow-sm">
          <p className="text-[11px] font-bold text-[#3A5A32]/65">Available Crew</p>
          <p className="mt-1 text-2xl font-extrabold text-[#1F331B]">
            {activeStaffCount}/{staffList.length}
          </p>
        </div>
      </div>

      {/* Admin Section Switcher */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Wrench },
            { id: 'users', label: `Users & History (${usersList.length})`, icon: Users },
            { id: 'staff', label: `Staff Crew (${staffList.length})`, icon: ShieldCheck },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition cursor-pointer ${
                active
                  ? 'bg-[#3A5A32] text-white shadow-sm'
                  : 'bg-white text-[#1F331B] border border-[#3A5A32]/12'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {adminTab === 'staff' && (
        <section className="space-y-4">
          <div className="rounded-[26px] bg-white p-5 border border-[#3A5A32]/8 shadow-sm">
            <h2 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2 mb-3">
              <ShieldCheck className="h-4 w-4 text-[#4A7031]" />
              Live Staff Availability (Hyderabad Crew)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {staffList.map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl bg-[#F4F1EA] p-3.5 border border-[#3A5A32]/8 flex flex-col justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-extrabold text-[#1F331B]">{member.name}</p>
                    <p className="text-[11px] text-[#3A5A32]/70">{member.role}</p>
                    <p className="text-[10px] text-[#3A5A32]/65">{member.phone}</p>
                    <p className="mt-1 text-[10px] font-bold text-[#4A7031]">
                      {member.specialty} • ★ {member.rating}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStaff(member)}
                    className={`rounded-full py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                      member.available
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {member.available ? '● Available' : '○ Busy'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleAddStaff}
            className="rounded-[26px] bg-white p-5 border border-[#3A5A32]/10 shadow-sm space-y-3"
          >
            <h3 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#4A7031]" />
              Add New Staff Professional
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <input
                type="text"
                required
                value={newStaffName}
                onChange={(e) => setNewStaffName(e.target.value)}
                placeholder="Full Name"
                className="rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
              />
              <input
                type="text"
                value={newStaffRole}
                onChange={(e) => setNewStaffRole(e.target.value)}
                placeholder="Role"
                className="rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
              />
              <select
                value={newStaffSpecialty}
                onChange={(e) =>
                  setNewStaffSpecialty(e.target.value as 'Cleaning' | 'Gardening' | 'All-Rounder')
                }
                className="rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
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
                className="rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/12 outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-full bg-[#3A5A32] hover:bg-[#1F331B] px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
            >
              Add Staff Member
            </button>
          </form>
        </section>
      )}

      {adminTab === 'users' && (
        <section className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2">
            <Users className="h-4 w-4 text-[#4A7031]" />
            Registered Users &amp; History ({usersList.length})
          </h2>

          {usersList.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center text-xs text-[#3A5A32]/70 border border-[#3A5A32]/10">
              No registered users in Firebase yet. Users who sign up appear here in real time.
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
                    className="rounded-[22px] bg-white p-4 border border-[#3A5A32]/10 shadow-sm space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-[#1F331B]">{u.name}</p>
                        <p className="text-xs text-[#3A5A32]/75">{u.email}</p>
                        {u.phone && <p className="text-[11px] font-semibold text-[#4A7031]">{u.phone}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleUserRole(u)}
                        className={`rounded-full px-3 py-1 text-[10px] font-extrabold cursor-pointer ${
                          u.role === 'admin'
                            ? 'bg-[#3A5A32] text-white'
                            : 'bg-[#F4F1EA] text-[#1F331B]'
                        }`}
                      >
                        {u.role.toUpperCase()}
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#3A5A32]/75 pt-2 border-t border-[#3A5A32]/8">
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

      {/* Booking Management */}
      {adminTab === 'bookings' && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2">
              <Wrench className="h-4 w-4 text-[#4A7031]" />
              Booking Management &amp; Dispatch ({filteredBookings.length})
            </h2>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {(['All', ...TRACKING_STATUS_ORDER] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#3A5A32] text-white'
                      : 'bg-white text-[#1F331B] border border-[#3A5A32]/10'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-center text-xs text-[#3A5A32]/70 border border-[#3A5A32]/8">
              No bookings matching this filter in Firestore yet.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredBookings.map((b) => (
                <div
                  key={b.bookingId}
                  className="rounded-[24px] bg-white p-4 sm:p-5 border border-[#3A5A32]/8 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#4A7031]">{b.bookingId}</span>
                        <span className="rounded-full bg-[#ECE7DC] px-2.5 py-0.5 text-[10px] font-extrabold text-[#1F331B]">
                          {b.status}
                        </span>
                      </div>
                      <h3 className="mt-1 text-sm font-extrabold text-[#1F331B]">
                        {b.serviceTitle} • {b.propertySize} ({b.workType})
                      </h3>
                      <p className="mt-0.5 text-xs text-[#3A5A32]/75 flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#4A7031]" />
                        {b.date} • {b.timeSlot}
                      </p>
                      <p className="mt-0.5 text-xs text-[#3A5A32]/75 flex flex-wrap items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#4A7031]" />
                        <span>
                          {b.customer.name} ({b.customer.mobile}) — {b.address.houseNo},{' '}
                          {b.address.streetArea}, {b.address.city}
                        </span>
                        {b.address.coords && (
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${b.address.coords.lat}&mlon=${b.address.coords.lng}#map=17/${b.address.coords.lat}/${b.address.coords.lng}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-full bg-[#EDF2E7] px-2 py-0.5 text-[10px] font-extrabold text-[#3A5A32]"
                          >
                            {b.address.coords.lat.toFixed(4)}, {b.address.coords.lng.toFixed(4)}
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        )}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-extrabold text-[#1F331B]">
                        {b.pricing.isQuoteRequest
                          ? 'Quote Request'
                          : `₹${b.pricing.estimatedPrice.toLocaleString('en-IN')}`}
                      </p>
                      <p className="text-[11px] text-[#3A5A32]/60">{b.paymentMethod}</p>
                    </div>
                  </div>

                  {/* Staff Assign + Status Controls */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#3A5A32]/8">
                    <select
                      value={selectedStaffForBooking[b.bookingId] || b.assignedStaff?.id || staffList[0]?.id}
                      onChange={(e) =>
                        setSelectedStaffForBooking((prev) => ({
                          ...prev,
                          [b.bookingId]: e.target.value,
                        }))
                      }
                      className="rounded-xl bg-[#F4F1EA] px-3 py-1.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/10"
                    >
                      {staffList.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.name} ({st.specialty})
                        </option>
                      ))}
                    </select>

                    {TRACKING_STATUS_ORDER.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleAssignAndStatus(b, st)}
                        className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                          b.status === st
                            ? 'bg-[#3A5A32] text-white'
                            : 'bg-[#ECE7DC] text-[#1F331B] hover:bg-[#4A7031] hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => handleAttachVerificationPhotos(b)}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[11px] font-bold text-emerald-700 cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" />
                      Photos
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteBooking(b.bookingId)}
                      aria-label={`Delete ${b.bookingId}`}
                      className="ml-auto inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:bg-rose-600 hover:text-white transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </motion.div>
  );
}
