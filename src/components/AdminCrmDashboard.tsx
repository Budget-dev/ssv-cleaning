import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  LayoutGrid,
  LayoutList,
  MapPin,
  Menu,
  MessageCircle,
  Monitor,
  Phone,
  Plus,
  Search,
  Shield,
  Smartphone,
  Trash2,
  UserPlus,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  getServiceImageForBooking,
  JOURNEY_SERVICES,
  SERVICE_REQUIREMENTS,
  TIME_SLOTS,
  TRACKING_STATUS_ORDER,
  WORK_TYPES,
  type BookingRecord,
  type BookingTrackingStatus,
  type JourneyServiceId,
  type StaffMember,
  type UserProfile,
} from '../data/bookingData';
import {
  addStaffMemberInFirestore,
  createBookingInFirestore,
  deleteBookingInFirestore,
  toggleStaffAvailabilityInFirestore,
  updateBookingInFirestore,
  updateUserRoleInFirestore,
} from '../lib/bookingStore';
import {
  bookingsToCsv,
  buildCrmCustomerDirectory,
  computeCrmMetrics,
  filterAdminBookings,
  formatRelativeTime,
  getNextBookingStatus,
  type CrmCustomerRecord,
} from '../utils/bookingLogic';
import { SSV_EASE, SSV_TAP } from '../utils/motion';

export type CrmSection = 'dashboard' | 'bookings' | 'customers' | 'crew';

interface AdminCrmDashboardProps {
  bookings: BookingRecord[];
  staffList: StaffMember[];
  usersList: UserProfile[];
  compact?: boolean;
  onBookingCreated?: (booking: BookingRecord) => void;
  onStartNewBooking?: () => void;
  onExitAdmin?: () => void;
  onSwitchViewportMode?: () => void;
  onLocalBookingUpdate: (bookingId: string, updates: Partial<BookingRecord>) => void;
  onLocalBookingDelete: (bookingId: string) => void;
  onLocalStaffToggle: (staffId: string, available: boolean) => void;
  onLocalStaffAdd: (member: StaffMember) => void;
}

const STATUS_BADGE: Record<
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
    text: 'text-[#1E4618]',
    bg: 'bg-[#EAF2E2]',
    border: 'border-[#3A5A32]/25',
  },
  Completed: {
    text: 'text-emerald-800',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
  },
};

const CRM_NOTES_STORAGE_KEY = 'ssv_crm_customer_notes_v1';

function loadSavedCrmNotes(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(CRM_NOTES_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function AdminCrmDashboard({
  bookings,
  staffList,
  usersList,
  compact = false,
  onBookingCreated,
  onStartNewBooking,
  onExitAdmin,
  onSwitchViewportMode,
  onLocalBookingUpdate,
  onLocalBookingDelete,
  onLocalStaffToggle,
  onLocalStaffAdd,
}: AdminCrmDashboardProps) {
  const [activeSection, setActiveSection] = useState<CrmSection>('dashboard');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Bookings workspace filters
  const [statusFilter, setStatusFilter] = useState<'All' | BookingTrackingStatus>('All');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingViewMode, setBookingViewMode] = useState<'table' | 'cards'>(
    compact ? 'cards' : 'table'
  );
  const [selectedStaffForBooking, setSelectedStaffForBooking] = useState<Record<string, string>>(
    {}
  );
  const [inspectedBookingId, setInspectedBookingId] = useState<string | null>(null);

  // Customers CRM workspace filters & drawer
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerSegment, setCustomerSegment] = useState<
    'all' | 'registered' | 'repeat' | 'operators'
  >('all');
  const [selectedCustomerKey, setSelectedCustomerKey] = useState<string | null>(null);
  const [customerNotes, setCustomerNotes] = useState<Record<string, string>>(loadSavedCrmNotes);
  const [noteDraft, setNoteDraft] = useState('');
  const [noteSavedFlash, setNoteSavedFlash] = useState(false);
  const [roleOverrides, setRoleOverrides] = useState<Record<string, 'customer' | 'admin'>>({});

  // Crew & Areas form
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffRole, setNewStaffRole] = useState('Deep Cleaning Specialist');
  const [newStaffSpecialty, setNewStaffSpecialty] = useState<
    'Cleaning' | 'Gardening' | 'All-Rounder'
  >('Cleaning');
  const [newStaffPhone, setNewStaffPhone] = useState('');

  // Quick Create Manual Booking Modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualServiceId, setManualServiceId] = useState<JourneyServiceId>('deep-cleaning');
  const [manualSize, setManualSize] = useState('2 BHK');
  const [manualWorkType, setManualWorkType] = useState('Deep cleaning');
  const [manualArea, setManualArea] = useState('Gachibowli');
  const [manualHouseNo, setManualHouseNo] = useState('');
  const [manualPin, setManualPin] = useState('500032');
  const [manualDate, setManualDate] = useState('Sat, Dec 5, 2026');
  const [manualSlot, setManualSlot] = useState(TIME_SLOTS[0].label);
  const [manualPrice, setManualPrice] = useState('3499');
  const [manualPayment, setManualPayment] = useState<BookingRecord['paymentMethod']>('UPI');
  const [manualStaffId, setManualStaffId] = useState('');
  const [manualError, setManualError] = useState<string | null>(null);

  const metrics = useMemo(
    () => computeCrmMetrics(bookings, staffList, usersList),
    [bookings, staffList, usersList]
  );

  const customersDirectory = useMemo(() => {
    const raw = buildCrmCustomerDirectory(usersList, bookings);
    return raw.map((c) =>
      c.uid && roleOverrides[c.uid] ? { ...c, role: roleOverrides[c.uid] } : c
    );
  }, [usersList, bookings, roleOverrides]);

  const filteredBookings = useMemo(
    () => filterAdminBookings(bookings, statusFilter, bookingSearch),
    [bookings, statusFilter, bookingSearch]
  );

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    return customersDirectory.filter((c) => {
      if (customerSegment === 'registered' && c.accountType !== 'Registered') return false;
      if (customerSegment === 'repeat' && c.totalBookings < 2 && c.totalSpend < 3000) return false;
      if (customerSegment === 'operators' && c.role !== 'admin') return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.primaryArea.toLowerCase().includes(q)
      );
    });
  }, [customersDirectory, customerSearch, customerSegment]);

  const inspectedBooking = useMemo(
    () => bookings.find((b) => b.bookingId === inspectedBookingId) || null,
    [bookings, inspectedBookingId]
  );

  const selectedCustomer = useMemo(
    () => customersDirectory.find((c) => c.customerKey === selectedCustomerKey) || null,
    [customersDirectory, selectedCustomerKey]
  );

  useEffect(() => {
    if (selectedCustomer) {
      setNoteDraft(customerNotes[selectedCustomer.customerKey] || '');
      setNoteSavedFlash(false);
    }
  }, [selectedCustomer, customerNotes]);

  const priorityQueueBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.status !== 'Completed')
        .sort((a, b) => Number(Boolean(a.assignedStaff)) - Number(Boolean(b.assignedStaff)))
        .slice(0, 5),
    [bookings]
  );

  const recentActivity = useMemo(() => {
    const items: { id: string; bookingId: string; title: string; time: string }[] = [];
    for (const b of bookings) {
      if (b.notifications && b.notifications.length > 0) {
        items.push({
          id: `${b.bookingId}-0`,
          bookingId: b.bookingId,
          title: b.notifications[0],
          time: formatRelativeTime(b.createdAt),
        });
      } else {
        items.push({
          id: `${b.bookingId}-created`,
          bookingId: b.bookingId,
          title: `${b.customer.name} booked ${b.serviceTitle} (${b.address.streetArea})`,
          time: formatRelativeTime(b.createdAt),
        });
      }
    }
    return items.slice(0, 6);
  }, [bookings]);

  const staffActiveJobCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const b of bookings) {
      if (b.assignedStaff && b.status !== 'Completed') {
        counts[b.assignedStaff.id] = (counts[b.assignedStaff.id] || 0) + 1;
      }
    }
    return counts;
  }, [bookings]);

  // Handlers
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
      // local state already updated
    }
  };

  const handleAttachVerificationPhotos = async (booking: BookingRecord) => {
    const updates: Partial<BookingRecord> = {
      verificationPhotos: {
        before: '/images/sofa-cleaning.jpg',
        after: getServiceImageForBooking(booking.serviceId),
      },
      notifications: [
        `Crew uploaded Before & After verification photos for ${booking.bookingId}.`,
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

  const handleDeleteBooking = async (bookingId: string) => {
    onLocalBookingDelete(bookingId);
    if (inspectedBookingId === bookingId) setInspectedBookingId(null);
    try {
      await deleteBookingInFirestore(bookingId);
    } catch {
      // local state updated
    }
  };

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

  const handleToggleCustomerRole = async (cust: CrmCustomerRecord) => {
    if (!cust.uid) return;
    const nextRole = cust.role === 'admin' ? 'customer' : 'admin';
    setRoleOverrides((prev) => ({ ...prev, [cust.uid!]: nextRole }));
    try {
      await updateUserRoleInFirestore(cust.uid, nextRole);
    } catch {
      // optimistic override remains active
    }
  };

  const handleSaveCustomerNote = (customerKey: string) => {
    const next = { ...customerNotes, [customerKey]: noteDraft.trim() };
    setCustomerNotes(next);
    setNoteSavedFlash(true);
    try {
      window.localStorage.setItem(CRM_NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const handleExportCsv = () => {
    const csv = bookingsToCsv(filteredBookings.length > 0 ? filteredBookings : bookings);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ssv-crm-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleManualServiceChange = (nextServiceId: JourneyServiceId) => {
    setManualServiceId(nextServiceId);
    const reqs = SERVICE_REQUIREMENTS[nextServiceId];
    if (reqs && reqs.length > 0) {
      const def = reqs[1] || reqs[0];
      setManualSize(def.label);
      if (def.basePrice > 0) setManualPrice(String(def.basePrice));
    }
    const isGard = nextServiceId === 'garden-maintenance' || nextServiceId === 'lawn-care';
    const wTypes = WORK_TYPES[isGard ? 'gardening' : 'cleaning'];
    if (wTypes && wTypes.length > 0) setManualWorkType(wTypes[0].label);
  };

  const handleCreateManualBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (manualName.trim().length < 2) {
      setManualError('Enter customer full name.');
      return;
    }
    const phoneDigits = manualPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      setManualError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (!manualArea.trim() || !/^\d{6}$/.test(manualPin.trim())) {
      setManualError('Enter area name and a 6-digit PIN code.');
      return;
    }

    setManualError(null);
    const serviceMeta = JOURNEY_SERVICES.find((s) => s.id === manualServiceId) || JOURNEY_SERVICES[0];
    const assigned = staffList.find((s) => s.id === manualStaffId);
    const parsedPrice = Math.max(0, Number(manualPrice) || 0);
    const bookingId = `SSV-HYD-${Math.floor(100000 + Math.random() * 900000)}`;

    const newBooking: BookingRecord = {
      bookingId,
      serviceId: manualServiceId,
      serviceTitle: serviceMeta.title,
      propertySize: manualSize,
      workType: manualWorkType,
      additionalServices: [],
      address: {
        tag: 'Home',
        pinCode: manualPin.trim(),
        houseNo: manualHouseNo.trim() || 'Flat / House Address Confirmed on Call',
        streetArea: manualArea.trim(),
        landmark: 'Hyderabad',
        city: 'Hyderabad',
      },
      date: manualDate.trim() || 'Sat, Dec 5, 2026',
      timeSlot: manualSlot,
      customer: {
        name: manualName.trim(),
        mobile: manualPhone.trim(),
        otpVerified: true,
        instructions: 'Created via SSV CRM Desk',
        photos: [],
      },
      pricing: {
        estimatedPrice: parsedPrice,
        isQuoteRequest: parsedPrice === 0,
      },
      paymentMethod: manualPayment,
      status: assigned ? 'Assigned' : 'Confirmed',
      assignedStaff: assigned
        ? {
            id: assigned.id,
            name: assigned.name,
            phone: assigned.phone,
            role: assigned.role,
          }
        : undefined,
      notifications: [
        `CRM Desk created ${bookingId} for ${manualName.trim()}${
          assigned ? ` (Assigned: ${assigned.name})` : ''
        }.`,
      ],
      createdAt: new Date().toISOString(),
    };

    if (onBookingCreated) {
      onBookingCreated(newBooking);
    }
    setCreateModalOpen(false);
    setManualName('');
    setManualPhone('');
    setManualHouseNo('');
    setManualStaffId('');
    setActiveSection('bookings');

    try {
      await createBookingInFirestore(newBooking);
    } catch {
      // local state already created
    }
  };

  const navItems: {
    id: CrmSection;
    label: string;
    icon: typeof BarChart3;
    countLabel: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: BarChart3,
      countLabel: `${metrics.activeJobs} active`,
    },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: Calendar,
      countLabel: String(bookings.length),
    },
    {
      id: 'customers',
      label: 'Customers & Users',
      icon: Users,
      countLabel: String(customersDirectory.length),
    },
    {
      id: 'crew',
      label: 'Crew & Areas',
      icon: Wrench,
      countLabel: `${metrics.availableStaffCount}/${metrics.totalStaffCount}`,
    },
  ];

  const sectionTitleMap: Record<CrmSection, string> = {
    dashboard: 'Executive Overview',
    bookings: 'Bookings & Dispatch',
    customers: 'Customers & User Directory',
    crew: 'Crew Roster & Service Areas',
  };

  const maxServiceRevenue = Math.max(
    1,
    ...metrics.revenueByService.map((item) => item.revenue)
  );

  return (
    <div className="min-h-screen w-full bg-[#FAF8F3] text-[#1F331B] flex">
      {/* Desktop & Tablet Fixed CRM Left Sidebar */}
      {!compact && (
        <aside
          aria-label="CRM Sidebar Navigation"
          className="hidden md:flex w-[224px] lg:w-[252px] shrink-0 flex-col justify-between bg-white border-r border-[#3A5A32]/12 sticky top-0 h-screen"
        >
          <div className="flex flex-col overflow-y-auto">
            <div className="h-16 px-5 flex items-center justify-between border-b border-[#3A5A32]/10">
              <button
                type="button"
                onClick={() => setActiveSection('dashboard')}
                className="flex items-center gap-2.5 cursor-pointer text-left"
              >
                <img
                  src="/logo.png"
                  alt="SSV Home Cleaning Services"
                  className="h-9 w-auto object-contain"
                />
                <span className="text-[11px] font-bold text-[#3A5A32]/70 border-l border-[#3A5A32]/15 pl-2.5">
                  CRM
                </span>
              </button>
            </div>

            <div className="px-3 pt-4 pb-2">
              <p className="px-2.5 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#3A5A32]/50">
                Workspace
              </p>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'bg-[#1E4618] text-white'
                          : 'text-[#1F331B] hover:bg-[#FAF8F3]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon
                          className={`h-4 w-4 ${active ? 'text-[#A3D98B]' : 'text-[#4A7031]'}`}
                        />
                        <span>{item.label}</span>
                      </span>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          active ? 'text-white/85' : 'text-[#3A5A32]/60'
                        }`}
                      >
                        {item.countLabel}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Dispatch Snapshot Summary in Sidebar */}
            <div className="mx-3 mt-3 rounded-xl bg-[#FAF8F3] border border-[#3A5A32]/12 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#3A5A32]/75">
                <span>Unassigned Queue</span>
                <span className="tabular-nums font-extrabold text-[#1F331B]">
                  {metrics.unassignedJobs}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-[#3A5A32]/75">
                <span>Completion Rate</span>
                <span className="tabular-nums font-extrabold text-[#1E4618]">
                  {metrics.completionRate}%
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-[#3A5A32]/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#3A5A32]"
                  style={{ width: `${Math.max(8, metrics.completionRate)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-3 border-t border-[#3A5A32]/10 space-y-2">
            {onSwitchViewportMode && (
              <button
                type="button"
                onClick={onSwitchViewportMode}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FAF8F3] hover:bg-[#EAF2E2] py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/12 cursor-pointer"
              >
                <Smartphone className="h-3.5 w-3.5 text-[#4A7031]" />
                <span>Mobile Preview</span>
              </button>
            )}
            {onExitAdmin && (
              <button
                type="button"
                onClick={onExitAdmin}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-white hover:bg-[#FAF8F3] py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>View Storefront</span>
              </button>
            )}
          </div>
        </aside>
      )}

      {/* Main CRM Viewport */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#3A5A32]/12 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open CRM navigation"
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#FAF8F3] text-[#1F331B] border border-[#3A5A32]/12 cursor-pointer ${
                compact ? '' : 'md:hidden'
              }`}
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#3A5A32]/65">
                <span className="shrink-0">SSV CRM</span>
                <span>/</span>
                <span className="text-[#1E4618] font-bold truncate">
                  {sectionTitleMap[activeSection]}
                </span>
              </div>
              <p className="text-xs sm:text-base font-extrabold text-[#1F331B] tracking-tight truncate tabular-nums">
                {activeSection === 'dashboard' &&
                  `${metrics.totalBookings} orders · ₹${metrics.totalRevenue.toLocaleString('en-IN')}`}
                {activeSection === 'bookings' &&
                  `${filteredBookings.length}/${bookings.length} orders · ${metrics.unassignedJobs} unassigned`}
                {activeSection === 'customers' &&
                  `${customersDirectory.length} contacts · ${metrics.registeredUsersCount} registered`}
                {activeSection === 'crew' &&
                  `${metrics.availableStaffCount}/${metrics.totalStaffCount} specialists on duty`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onExitAdmin && (
              <button
                type="button"
                onClick={onExitAdmin}
                className="hidden sm:inline-flex md:hidden min-h-[36px] items-center gap-1.5 rounded-xl bg-[#FAF8F3] px-3 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Storefront</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              className="hidden sm:inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-white hover:bg-[#FAF8F3] px-3.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#4A7031]" />
              <span>Export CSV</span>
            </button>

            <motion.button
              type="button"
              whileTap={SSV_TAP}
              onClick={() => setCreateModalOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#1E4618] hover:bg-[#142911] px-3.5 sm:px-4 text-xs font-extrabold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Booking</span>
            </motion.button>
          </div>
        </header>

        {/* Workspace Content Body */}
        <main
          className={`flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto space-y-5 ${
            compact ? 'pb-24' : 'pb-24 md:pb-6'
          }`}
        >
          <AnimatePresence mode="wait">
            {/* ======================= 1. DASHBOARD ======================= */}
            {activeSection === 'dashboard' && (
              <motion.div
                key="crm-dashboard"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SSV_EASE }}
                className="space-y-5"
              >
                {/* 4 Executive KPI Cards — Single Elevation, Tabular Numerals, Zero Accent Bars */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      Booking Volume
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#1F331B] tabular-nums">
                      ₹{metrics.totalRevenue.toLocaleString('en-IN')}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#4A7031] tabular-nums">
                      Avg ₹{metrics.avgOrderValue.toLocaleString('en-IN')} · {metrics.totalBookings}{' '}
                      orders
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      Active Jobs
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#1F331B] tabular-nums">
                      {metrics.activeJobs}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-amber-700 tabular-nums">
                      {metrics.unassignedJobs} awaiting crew · {metrics.completedJobs} completed
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      CRM Customers
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#1F331B] tabular-nums">
                      {metrics.uniqueCustomersCount}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-[#4A7031] tabular-nums">
                      {metrics.registeredUsersCount} registered accounts · Hyderabad
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      Crew Availability
                    </p>
                    <p className="mt-1.5 text-2xl font-extrabold text-[#1F331B] tabular-nums">
                      {metrics.availableStaffCount}/{metrics.totalStaffCount}
                    </p>
                    <p className="mt-1 text-[11px] font-semibold text-emerald-700 tabular-nums">
                      {metrics.completionRate}% job completion rate
                    </p>
                  </div>
                </div>

                {/* Analytics Row: Revenue Breakdown + 5-Stage Dispatch Pipeline */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Revenue by Service Chart Panel */}
                  <div className="lg:col-span-7 rounded-2xl bg-white p-5 border border-[#3A5A32]/12 flex flex-col justify-start gap-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#1F331B]">
                          Revenue by Service Category
                        </h2>
                        <p className="text-xs text-[#3A5A32]/65">
                          Booked value distribution across SSV home &amp; garden lines
                        </p>
                      </div>
                      <span className="text-sm font-extrabold text-[#1E4618] tabular-nums">
                        ₹{metrics.totalRevenue.toLocaleString('en-IN')}
                      </span>
                    </div>

                    {metrics.revenueByService.length === 0 ? (
                      <div className="py-10 text-center text-xs text-[#3A5A32]/65">
                        No booking revenue recorded yet.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {/* Executive SVG Revenue Bar Chart */}
                        <svg
                          viewBox="0 0 560 156"
                          className="w-full h-40 rounded-xl bg-[#FAF8F3] border border-[#3A5A32]/10 p-2"
                          role="img"
                          aria-label="Service revenue bar chart"
                        >
                          {[34, 72, 110].map((lineY) => (
                            <line
                              key={lineY}
                              x1="14"
                              y1={lineY}
                              x2="546"
                              y2={lineY}
                              stroke="#3A5A32"
                              strokeOpacity="0.1"
                              strokeDasharray="3 3"
                            />
                          ))}
                          {metrics.revenueByService.map((slice, idx) => {
                            const colCount = Math.max(1, metrics.revenueByService.length);
                            const slotW = 532 / colCount;
                            const barW = Math.min(82, slotW * 0.54);
                            const barH = Math.max(
                              20,
                              Math.round((slice.revenue / maxServiceRevenue) * 86)
                            );
                            const x = 14 + idx * slotW + (slotW - barW) / 2;
                            const y = 122 - barH;
                            return (
                              <g key={slice.serviceId}>
                                <text
                                  x={x + barW / 2}
                                  y={y - 7}
                                  textAnchor="middle"
                                  fontSize="11"
                                  fontWeight="800"
                                  fill="#1E4618"
                                >
                                  ₹{slice.revenue.toLocaleString('en-IN')}
                                </text>
                                <rect
                                  x={x}
                                  y={y}
                                  width={barW}
                                  height={barH}
                                  rx={7}
                                  fill={idx === 0 ? '#1E4618' : '#4A7031'}
                                  fillOpacity={idx === 0 ? 1 : Math.max(0.5, 0.88 - idx * 0.14)}
                                />
                                <text
                                  x={x + barW / 2}
                                  y={142}
                                  textAnchor="middle"
                                  fontSize="11"
                                  fontWeight="700"
                                  fill="#3A5A32"
                                >
                                  {slice.serviceTitle.split(' ')[0]}
                                </text>
                              </g>
                            );
                          })}
                        </svg>

                        {/* Tabular Breakdown Rows */}
                        <div className="divide-y divide-[#3A5A32]/10">
                          {metrics.revenueByService.map((slice) => (
                            <div
                              key={slice.serviceId}
                              className="flex items-center justify-between py-2 text-xs"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="font-bold text-[#1F331B] truncate">
                                  {slice.serviceTitle}
                                </span>
                                <span className="text-[#3A5A32]/65 tabular-nums">
                                  {slice.count} {slice.count === 1 ? 'job' : 'jobs'}
                                </span>
                              </div>
                              <div className="flex items-center gap-3 tabular-nums shrink-0">
                                <span className="text-[#3A5A32]/70 font-semibold">
                                  {slice.sharePercent}%
                                </span>
                                <span className="font-extrabold text-[#1F331B] w-20 text-right">
                                  ₹{slice.revenue.toLocaleString('en-IN')}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 5-Stage Dispatch Pipeline Funnel */}
                  <div className="lg:col-span-5 rounded-2xl bg-white p-5 border border-[#3A5A32]/12 flex flex-col justify-between gap-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#1F331B]">
                          5-Stage Dispatch Pipeline
                        </h2>
                        <p className="text-xs text-[#3A5A32]/65">
                          Click any stage to filter bookings
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('All');
                          setActiveSection('bookings');
                        }}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#1E4618] hover:underline cursor-pointer"
                      >
                        <span>Open Board</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {TRACKING_STATUS_ORDER.map((stage) => {
                        const count = metrics.statusCounts[stage] || 0;
                        const pct =
                          metrics.totalBookings > 0
                            ? Math.round((count / metrics.totalBookings) * 100)
                            : 0;
                        const st = STATUS_BADGE[stage];
                        return (
                          <button
                            key={stage}
                            type="button"
                            onClick={() => {
                              setStatusFilter(stage);
                              setActiveSection('bookings');
                            }}
                            className="w-full text-left rounded-xl bg-[#FAF8F3] hover:bg-[#EAF2E2]/70 border border-[#3A5A32]/10 p-3 transition cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${st.bg} ${st.text} ${st.border}`}
                              >
                                {stage}
                              </span>
                              <span className="font-extrabold text-[#1F331B] tabular-nums">
                                {count} · {pct}%
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full rounded-full bg-white overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#3A5A32]"
                                style={{ width: `${Math.max(count > 0 ? 10 : 0, pct)}%` }}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Priority Dispatch Queue + Activity & Neighborhoods */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <div className="lg:col-span-7 rounded-2xl bg-white p-5 border border-[#3A5A32]/12 space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-extrabold text-[#1F331B]">
                          Priority Dispatch Queue
                        </h2>
                        <p className="text-xs text-[#3A5A32]/65">
                          Assign crew or advance active jobs directly
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveSection('bookings')}
                        className="text-xs font-bold text-[#1E4618] hover:underline cursor-pointer"
                      >
                        View all ({bookings.length})
                      </button>
                    </div>

                    {priorityQueueBookings.length === 0 ? (
                      <div className="rounded-xl bg-[#FAF8F3] p-6 text-center text-xs text-[#3A5A32]/70">
                        All scheduled orders have been completed.
                      </div>
                    ) : (
                      <div className="divide-y divide-[#3A5A32]/10">
                        {priorityQueueBookings.map((b) => {
                          const nextStage = getNextBookingStatus(b.status);
                          const st = STATUS_BADGE[b.status];
                          return (
                            <div
                              key={b.bookingId}
                              className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs font-extrabold font-mono text-[#1F331B]">
                                    {b.bookingId}
                                  </span>
                                  <span
                                    className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${st.bg} ${st.text} ${st.border}`}
                                  >
                                    {b.status}
                                  </span>
                                  <span className="text-xs font-bold text-[#1F331B]">
                                    {b.customer.name}
                                  </span>
                                </div>
                                <p className="text-[11px] text-[#3A5A32]/75 truncate">
                                  {b.serviceTitle} ({b.propertySize}) · {b.address.streetArea} ·{' '}
                                  {b.date} · {b.timeSlot}
                                </p>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <select
                                  aria-label={`Assign crew for ${b.bookingId}`}
                                  value={
                                    selectedStaffForBooking[b.bookingId] ||
                                    b.assignedStaff?.id ||
                                    ''
                                  }
                                  onChange={(e) => {
                                    const staffId = e.target.value;
                                    setSelectedStaffForBooking((prev) => ({
                                      ...prev,
                                      [b.bookingId]: staffId,
                                    }));
                                    if (staffId) {
                                      handleAssignAndStatus(
                                        b,
                                        b.status === 'Confirmed' ? 'Assigned' : b.status,
                                        staffId
                                      );
                                    }
                                  }}
                                  className="h-8 rounded-lg bg-[#FAF8F3] px-2.5 text-[11px] font-bold text-[#1F331B] border border-[#3A5A32]/15 outline-none"
                                >
                                  <option value="">Assign crew...</option>
                                  {staffList.map((s) => (
                                    <option key={s.id} value={s.id}>
                                      {s.name}
                                    </option>
                                  ))}
                                </select>

                                {nextStage && (
                                  <button
                                    type="button"
                                    onClick={() => handleAssignAndStatus(b, nextStage)}
                                    className="h-8 rounded-lg bg-[#1E4618] hover:bg-[#142911] px-2.5 text-[11px] font-bold text-white whitespace-nowrap cursor-pointer"
                                  >
                                    → {nextStage}
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Panel: Recent Activity + Top Hyderabad Areas */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="rounded-2xl bg-white p-5 border border-[#3A5A32]/12 space-y-3">
                      <h2 className="text-sm font-extrabold text-[#1F331B]">
                        Recent Dispatch Log
                      </h2>
                      <div className="divide-y divide-[#3A5A32]/10">
                        {recentActivity.map((act) => (
                          <div key={act.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                            <p className="text-xs font-semibold text-[#1F331B] leading-snug">
                              {act.title}
                            </p>
                            <p className="text-[11px] font-medium text-[#3A5A32]/60 tabular-nums">
                              {act.bookingId} · {act.time}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-white p-5 border border-[#3A5A32]/12 space-y-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-extrabold text-[#1F331B]">
                          Top Hyderabad Zones
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveSection('crew')}
                          className="text-xs font-bold text-[#1E4618] hover:underline cursor-pointer"
                        >
                          Manage Crew
                        </button>
                      </div>
                      <div className="space-y-2">
                        {metrics.areaBreakdown.slice(0, 4).map((row) => (
                          <div
                            key={row.area}
                            className="flex items-center justify-between text-xs py-1"
                          >
                            <span className="font-bold text-[#1F331B]">{row.area}</span>
                            <span className="text-[#3A5A32]/75 tabular-nums">
                              {row.count} {row.count === 1 ? 'order' : 'orders'} · ₹
                              {row.revenue.toLocaleString('en-IN')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ======================= 2. BOOKINGS CRM ======================= */}
            {activeSection === 'bookings' && (
              <motion.div
                key="crm-bookings"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SSV_EASE }}
                className="space-y-4"
              >
                {/* Controls Bar */}
                <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12 space-y-3">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <label className="flex flex-1 items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2 border border-[#3A5A32]/12 focus-within:border-[#3A5A32]">
                      <Search className="h-4 w-4 text-[#3A5A32]/55 shrink-0" />
                      <input
                        type="text"
                        value={bookingSearch}
                        onChange={(e) => setBookingSearch(e.target.value)}
                        placeholder="Search by Booking ID, customer name, mobile, area, or PIN..."
                        className="w-full bg-transparent text-xs font-semibold text-[#1F331B] outline-none"
                      />
                      {bookingSearch && (
                        <button
                          type="button"
                          aria-label="Clear booking search"
                          onClick={() => setBookingSearch('')}
                          className="text-[#3A5A32]/60 hover:text-[#1F331B] cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </label>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex rounded-xl bg-[#FAF8F3] p-1 border border-[#3A5A32]/12">
                        <button
                          type="button"
                          onClick={() => setBookingViewMode('table')}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                            bookingViewMode === 'table'
                              ? 'bg-white text-[#1E4618] shadow-xs'
                              : 'text-[#3A5A32]/70'
                          }`}
                        >
                          <LayoutList className="h-3.5 w-3.5" />
                          <span>CRM Table</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setBookingViewMode('cards')}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold cursor-pointer ${
                            bookingViewMode === 'cards'
                              ? 'bg-white text-[#1E4618] shadow-xs'
                              : 'text-[#3A5A32]/70'
                          }`}
                        >
                          <LayoutGrid className="h-3.5 w-3.5" />
                          <span>Cards</span>
                        </button>
                      </div>

                      {onStartNewBooking && (
                        <button
                          type="button"
                          onClick={onStartNewBooking}
                          className="hidden xl:inline-flex items-center gap-1.5 rounded-xl bg-[#FAF8F3] hover:bg-[#EAF2E2] px-3 py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
                        >
                          <span>Customer Wizard</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Status Filter Strip */}
                  <div className="flex flex-wrap gap-1.5">
                    {(['All', ...TRACKING_STATUS_ORDER] as const).map((status) => {
                      const count =
                        status === 'All'
                          ? bookings.length
                          : metrics.statusCounts[status] || 0;
                      const active = statusFilter === status;
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setStatusFilter(status)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-bold tabular-nums transition cursor-pointer ${
                            active
                              ? 'bg-[#1E4618] text-white'
                              : 'bg-[#FAF8F3] text-[#1F331B] border border-[#3A5A32]/10 hover:bg-[#EAF2E2]/70'
                          }`}
                        >
                          {status} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Empty State */}
                {filteredBookings.length === 0 ? (
                  <div className="rounded-2xl bg-white p-10 text-center border border-[#3A5A32]/12 space-y-3">
                    <p className="text-sm font-extrabold text-[#1F331B]">
                      No bookings match the active filter
                    </p>
                    <p className="text-xs text-[#3A5A32]/70">
                      Try clearing your search query or create a new manual CRM booking.
                    </p>
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('All');
                          setBookingSearch('');
                        }}
                        className="rounded-xl bg-[#FAF8F3] px-4 py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
                      >
                        Reset Filters
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreateModalOpen(true)}
                        className="rounded-xl bg-[#1E4618] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                      >
                        + New Booking
                      </button>
                    </div>
                  </div>
                ) : bookingViewMode === 'table' ? (
                  /* High-Density CRM Bookings Table */
                  <div className="rounded-2xl bg-white border border-[#3A5A32]/12 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[920px]">
                        <thead>
                          <tr className="border-b border-[#3A5A32]/12 bg-[#FAF8F3] text-[11px] font-extrabold uppercase tracking-wider text-[#3A5A32]/70">
                            <th className="py-3 px-4">Booking ID</th>
                            <th className="py-3 px-4">Customer &amp; Area</th>
                            <th className="py-3 px-4">Service Scope</th>
                            <th className="py-3 px-4">Schedule</th>
                            <th className="py-3 px-4">Crew Dispatch</th>
                            <th className="py-3 px-4">Stage</th>
                            <th className="py-3 px-4 text-right">Amount</th>
                            <th className="py-3 px-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A5A32]/10 text-xs">
                          {filteredBookings.map((b) => {
                            const st = STATUS_BADGE[b.status];
                            const nextStatus = getNextBookingStatus(b.status);
                            return (
                              <tr
                                key={b.bookingId}
                                className="hover:bg-[#FAF8F3]/80 transition-colors"
                              >
                                <td className="py-3 px-4 align-middle whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => setInspectedBookingId(b.bookingId)}
                                    className="font-mono font-extrabold text-[#1E4618] hover:underline cursor-pointer text-left"
                                  >
                                    {b.bookingId}
                                  </button>
                                  <p className="text-[11px] text-[#3A5A32]/60 tabular-nums">
                                    {formatRelativeTime(b.createdAt)}
                                  </p>
                                </td>

                                <td className="py-3 px-4 align-middle">
                                  <p className="font-bold text-[#1F331B] whitespace-nowrap">{b.customer.name}</p>
                                  <p className="text-[11px] text-[#3A5A32]/70 tabular-nums">
                                    {b.customer.mobile} · {b.address.streetArea}
                                  </p>
                                </td>

                                <td className="py-3 px-4 align-middle">
                                  <p className="font-bold text-[#1F331B] whitespace-nowrap">{b.serviceTitle}</p>
                                  <p className="text-[11px] text-[#3A5A32]/70">
                                    {b.propertySize} · {b.workType}
                                  </p>
                                </td>

                                <td className="py-3 px-4 align-middle tabular-nums whitespace-nowrap">
                                  <p className="font-bold text-[#1F331B]">{b.date}</p>
                                  <p className="text-[11px] text-[#3A5A32]/70">{b.timeSlot}</p>
                                </td>

                                <td className="py-3 px-4 align-middle">
                                  <select
                                    aria-label={`Assign staff to ${b.bookingId}`}
                                    value={
                                      selectedStaffForBooking[b.bookingId] ||
                                      b.assignedStaff?.id ||
                                      ''
                                    }
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setSelectedStaffForBooking((prev) => ({
                                        ...prev,
                                        [b.bookingId]: val,
                                      }));
                                      if (val) {
                                        handleAssignAndStatus(
                                          b,
                                          b.status === 'Confirmed' ? 'Assigned' : b.status,
                                          val
                                        );
                                      }
                                    }}
                                    className="h-8 rounded-lg bg-[#FAF8F3] px-2 text-[11px] font-bold text-[#1F331B] border border-[#3A5A32]/15 outline-none max-w-[156px]"
                                  >
                                    <option value="">Unassigned</option>
                                    {staffList.map((s) => (
                                      <option key={s.id} value={s.id}>
                                        {s.name}
                                      </option>
                                    ))}
                                  </select>
                                </td>

                                <td className="py-3 px-4 align-middle whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${st.bg} ${st.text} ${st.border}`}
                                  >
                                    {b.status}
                                  </span>
                                </td>

                                <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                  <p className="font-extrabold text-[#1F331B]">
                                    {b.pricing.isQuoteRequest
                                      ? 'Quote'
                                      : `₹${b.pricing.estimatedPrice.toLocaleString('en-IN')}`}
                                  </p>
                                  <p className="text-[11px] text-[#3A5A32]/65">
                                    {b.paymentMethod === 'Credit / Debit Card' ? 'Card' : b.paymentMethod}
                                  </p>
                                </td>

                                <td className="py-3 px-4 align-middle text-right">
                                  <div className="inline-flex items-center justify-end gap-1.5">
                                    {nextStatus && (
                                      <button
                                        type="button"
                                        onClick={() => handleAssignAndStatus(b, nextStatus)}
                                        className="h-8 rounded-lg bg-[#1E4618] hover:bg-[#142911] px-2.5 text-[11px] font-bold text-white whitespace-nowrap cursor-pointer"
                                      >
                                        → {nextStatus}
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => setInspectedBookingId(b.bookingId)}
                                      className="h-8 rounded-lg bg-[#FAF8F3] hover:bg-[#EAF2E2] px-2.5 text-[11px] font-bold text-[#1F331B] border border-[#3A5A32]/12 cursor-pointer"
                                    >
                                      Details
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Delete booking ${b.bookingId}`}
                                      onClick={() => handleDeleteBooking(b.bookingId)}
                                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-700 cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  /* Pipeline Cards View */
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredBookings.map((b) => {
                      const st = STATUS_BADGE[b.status];
                      const nextStatus = getNextBookingStatus(b.status);
                      return (
                        <article
                          key={b.bookingId}
                          className="rounded-2xl bg-white p-4 sm:p-5 border border-[#3A5A32]/12 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-3 min-w-0">
                                <img
                                  src={getServiceImageForBooking(b.serviceId)}
                                  alt={b.serviceTitle}
                                  className="h-12 w-12 rounded-xl object-cover shrink-0 border border-[#3A5A32]/10"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="font-mono text-xs font-extrabold text-[#1F331B]">
                                      {b.bookingId}
                                    </span>
                                    <span
                                      className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${st.bg} ${st.text} ${st.border}`}
                                    >
                                      {b.status}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-sm font-extrabold text-[#1F331B] truncate">
                                    {b.serviceTitle} · {b.propertySize}
                                  </p>
                                  <p className="text-[11px] font-semibold text-[#3A5A32]/70 tabular-nums">
                                    {b.workType} · {formatRelativeTime(b.createdAt)}
                                  </p>
                                </div>
                              </div>

                              <div className="text-right shrink-0 tabular-nums">
                                <p className="text-base font-extrabold text-[#1E4618]">
                                  {b.pricing.isQuoteRequest
                                    ? 'Quote'
                                    : `₹${b.pricing.estimatedPrice.toLocaleString('en-IN')}`}
                                </p>
                                <p className="text-[11px] font-semibold text-[#3A5A32]/65">
                                  {b.paymentMethod}
                                </p>
                              </div>
                            </div>

                            <div className="rounded-xl bg-[#FAF8F3] p-3 border border-[#3A5A32]/10 text-xs space-y-1.5">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <span className="font-extrabold text-[#1F331B]">
                                  {b.customer.name}
                                </span>
                                <a
                                  href={`tel:${b.customer.mobile.replace(/\s+/g, '')}`}
                                  className="font-bold text-[#1E4618] tabular-nums hover:underline"
                                >
                                  {b.customer.mobile}
                                </a>
                              </div>
                              <p className="text-[#3A5A32]/80">
                                {b.address.houseNo}, {b.address.streetArea} · PIN{' '}
                                <span className="tabular-nums">{b.address.pinCode}</span>
                              </p>
                              <p className="text-[11px] font-bold text-[#1F331B] tabular-nums">
                                {b.date} · {b.timeSlot}
                              </p>
                              {b.address.coords && (
                                <a
                                  href={`https://maps.google.com/?q=${b.address.coords.lat},${b.address.coords.lng}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E4618] hover:underline"
                                >
                                  <MapPin className="h-3 w-3" />
                                  Open GPS Pin
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2.5 pt-2 border-t border-[#3A5A32]/10">
                            <div className="flex flex-wrap items-center gap-2">
                              <select
                                aria-label={`Select crew for ${b.bookingId}`}
                                value={
                                  selectedStaffForBooking[b.bookingId] ||
                                  b.assignedStaff?.id ||
                                  ''
                                }
                                onChange={(e) =>
                                  setSelectedStaffForBooking((prev) => ({
                                    ...prev,
                                    [b.bookingId]: e.target.value,
                                  }))
                                }
                                className="flex-1 min-w-[150px] h-9 rounded-xl bg-[#FAF8F3] px-3 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 outline-none"
                              >
                                <option value="">Assign SSV Crew...</option>
                                {staffList.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name} ({s.specialty})
                                  </option>
                                ))}
                              </select>

                              {nextStatus && (
                                <button
                                  type="button"
                                  onClick={() => handleAssignAndStatus(b, nextStatus)}
                                  className="h-9 rounded-xl bg-[#1E4618] hover:bg-[#142911] px-3.5 text-xs font-extrabold text-white cursor-pointer whitespace-nowrap"
                                >
                                  Move to {nextStatus}
                                </button>
                              )}
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleAttachVerificationPhotos(b)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F3] hover:bg-[#EAF2E2] px-2.5 py-1.5 text-[11px] font-bold text-[#1F331B] border border-[#3A5A32]/12 cursor-pointer"
                                >
                                  <Camera className="h-3.5 w-3.5 text-[#4A7031]" />
                                  {b.verificationPhotos?.after
                                    ? 'Photos Verified'
                                    : 'Attach Photos'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setInspectedBookingId(b.bookingId)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F3] hover:bg-[#EAF2E2] px-2.5 py-1.5 text-[11px] font-bold text-[#1F331B] border border-[#3A5A32]/12 cursor-pointer"
                                >
                                  <FileText className="h-3.5 w-3.5 text-[#4A7031]" />
                                  Inspect
                                </button>
                              </div>

                              <button
                                type="button"
                                aria-label={`Delete ${b.bookingId}`}
                                onClick={() => handleDeleteBooking(b.bookingId)}
                                className="inline-flex items-center gap-1 rounded-lg bg-red-50 hover:bg-red-100 px-2.5 py-1.5 text-[11px] font-bold text-red-700 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                                Delete
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            )}

            {/* ======================= 3. CUSTOMERS & USERS ======================= */}
            {activeSection === 'customers' && (
              <motion.div
                key="crm-customers"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SSV_EASE }}
                className="space-y-4"
              >
                {/* Customer Summary Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      Total Profiles
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-[#1F331B] tabular-nums">
                      {customersDirectory.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      Registered Users
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-[#1E4618] tabular-nums">
                      {customersDirectory.filter((c) => c.accountType === 'Registered').length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      High-Value / Repeat
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-[#1F331B] tabular-nums">
                      {
                        customersDirectory.filter(
                          (c) => c.totalBookings >= 2 || c.totalSpend >= 3000
                        ).length
                      }
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#3A5A32]/65">
                      Total Customer LTV
                    </p>
                    <p className="mt-1 text-2xl font-extrabold text-[#1F331B] tabular-nums">
                      ₹
                      {customersDirectory
                        .reduce((sum, c) => sum + c.totalSpend, 0)
                        .toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {/* Search & Segment Tabs */}
                <div className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <label className="flex flex-1 items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2 border border-[#3A5A32]/12 focus-within:border-[#3A5A32]">
                    <Search className="h-4 w-4 text-[#3A5A32]/55 shrink-0" />
                    <input
                      type="text"
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      placeholder="Search customers by name, phone, email, or Hyderabad area..."
                      className="w-full bg-transparent text-xs font-semibold text-[#1F331B] outline-none"
                    />
                  </label>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'all', label: 'All Contacts' },
                        { id: 'registered', label: 'Registered Accounts' },
                        { id: 'repeat', label: 'Repeat / ₹3k+' },
                        { id: 'operators', label: 'Operators' },
                      ] as const
                    ).map((seg) => (
                      <button
                        key={seg.id}
                        type="button"
                        onClick={() => setCustomerSegment(seg.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                          customerSegment === seg.id
                            ? 'bg-[#1E4618] text-white'
                            : 'bg-[#FAF8F3] text-[#1F331B] border border-[#3A5A32]/10'
                        }`}
                      >
                        {seg.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Customers Directory Table (Responsive) */}
                {filteredCustomers.length === 0 ? (
                  <div className="rounded-2xl bg-white p-10 text-center border border-[#3A5A32]/12 space-y-2">
                    <p className="text-sm font-extrabold text-[#1F331B]">
                      No customers match this filter
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setCustomerSearch('');
                        setCustomerSegment('all');
                      }}
                      className="rounded-xl bg-[#1E4618] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                      Show All Contacts
                    </button>
                  </div>
                ) : (
                  <div className="rounded-2xl bg-white border border-[#3A5A32]/12 overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[780px]">
                        <thead>
                          <tr className="border-b border-[#3A5A32]/12 bg-[#FAF8F3] text-[11px] font-extrabold uppercase tracking-wider text-[#3A5A32]/70">
                            <th className="py-3 px-4">Customer</th>
                            <th className="py-3 px-4">Contact</th>
                            <th className="py-3 px-4">Area</th>
                            <th className="py-3 px-4 text-right">Orders</th>
                            <th className="py-3 px-4 text-right">Lifetime Spend</th>
                            <th className="py-3 px-4">Last Service</th>
                            <th className="py-3 px-4 text-right">Profile</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#3A5A32]/10 text-xs">
                          {filteredCustomers.map((cust) => (
                            <tr
                              key={cust.customerKey}
                              className="hover:bg-[#FAF8F3]/80 transition-colors"
                            >
                              <td className="py-3 px-4 align-middle">
                                <div className="flex items-center gap-2.5">
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF2E2] text-xs font-extrabold text-[#1E4618]">
                                    {cust.name.slice(0, 2).toUpperCase()}
                                  </span>
                                  <div>
                                    <p className="font-extrabold text-[#1F331B]">{cust.name}</p>
                                    <p className="text-[11px] text-[#3A5A32]/65">
                                      {cust.accountType} ·{' '}
                                      {cust.role === 'admin' ? 'Operator' : 'Customer'}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 align-middle tabular-nums">
                                <p className="font-bold text-[#1F331B]">
                                  {cust.phone || 'Not provided'}
                                </p>
                                <p className="text-[11px] text-[#3A5A32]/65">
                                  {cust.email || 'Booking checkout contact'}
                                </p>
                              </td>
                              <td className="py-3 px-4 align-middle font-semibold text-[#1F331B]">
                                {cust.primaryArea}
                              </td>
                              <td className="py-3 px-4 align-middle text-right font-extrabold text-[#1F331B] tabular-nums">
                                {cust.totalBookings}
                              </td>
                              <td className="py-3 px-4 align-middle text-right font-extrabold text-[#1E4618] tabular-nums">
                                ₹{cust.totalSpend.toLocaleString('en-IN')}
                              </td>
                              <td className="py-3 px-4 align-middle">
                                <p className="font-semibold text-[#1F331B]">
                                  {cust.lastServiceTitle}
                                </p>
                                <p className="text-[11px] text-[#3A5A32]/65 tabular-nums">
                                  {cust.lastBookingDate || 'No scheduled date'}
                                </p>
                              </td>
                              <td className="py-3 px-4 align-middle text-right">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCustomerKey(cust.customerKey)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#FAF8F3] hover:bg-[#EAF2E2] px-3 py-1.5 text-xs font-bold text-[#1E4618] border border-[#3A5A32]/15 cursor-pointer"
                                >
                                  <span>Open 360°</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* ======================= 4. CREW & AREAS ======================= */}
            {activeSection === 'crew' && (
              <motion.div
                key="crm-crew"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: SSV_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5"
              >
                {/* Left 7 Cols: Crew Roster */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {staffList.map((member) => {
                      const activeCount = staffActiveJobCounts[member.id] || 0;
                      return (
                        <div
                          key={member.id}
                          className="rounded-2xl bg-white p-4 border border-[#3A5A32]/12 flex flex-col justify-between gap-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-extrabold text-[#1F331B]">
                                {member.name}
                              </p>
                              <p className="text-xs font-semibold text-[#4A7031]">{member.role}</p>
                              <p className="mt-1 text-[11px] text-[#3A5A32]/70 tabular-nums">
                                {member.specialty} · ★ {member.rating} · {activeCount} active{' '}
                                {activeCount === 1 ? 'job' : 'jobs'}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleStaff(member)}
                              className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border cursor-pointer shrink-0 ${
                                member.available
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : 'bg-[#FAF8F3] text-[#3A5A32]/70 border-[#3A5A32]/15'
                              }`}
                            >
                              {member.available ? 'Available' : 'Busy'}
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-[#3A5A32]/10 text-xs">
                            <span className="font-semibold text-[#3A5A32]/75 tabular-nums">
                              {member.phone}
                            </span>
                            <a
                              href={`tel:${member.phone.replace(/\s+/g, '')}`}
                              className="inline-flex items-center gap-1 font-bold text-[#1E4618] hover:underline"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              Call Crew
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Neighborhood Volume Table */}
                  <div className="rounded-2xl bg-white p-5 border border-[#3A5A32]/12 space-y-3">
                    <h2 className="text-sm font-extrabold text-[#1F331B]">
                      Hyderabad Territory Demand
                    </h2>
                    <div className="divide-y divide-[#3A5A32]/10 text-xs">
                      {metrics.areaBreakdown.map((area) => (
                        <div
                          key={area.area}
                          className="flex items-center justify-between py-2.5"
                        >
                          <span className="font-bold text-[#1F331B]">{area.area}</span>
                          <div className="flex items-center gap-4 tabular-nums">
                            <span className="text-[#3A5A32]/70 font-semibold">
                              {area.count} {area.count === 1 ? 'booking' : 'bookings'}
                            </span>
                            <span className="font-extrabold text-[#1E4618] w-20 text-right">
                              ₹{area.revenue.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right 5 Cols: Add Crew Member Form */}
                <form
                  onSubmit={handleAddStaff}
                  className="lg:col-span-5 h-fit rounded-2xl bg-white p-5 border border-[#3A5A32]/12 space-y-3.5"
                >
                  <div className="flex items-center gap-2">
                    <UserPlus className="h-4.5 w-4.5 text-[#1E4618]" />
                    <h2 className="text-sm font-extrabold text-[#1F331B]">
                      Add Technician to Crew
                    </h2>
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="crm-staff-name"
                      className="text-[11px] font-bold text-[#3A5A32]"
                    >
                      Full Name
                    </label>
                    <input
                      id="crm-staff-name"
                      type="text"
                      value={newStaffName}
                      onChange={(e) => setNewStaffName(e.target.value)}
                      placeholder="e.g. Mahesh Goud"
                      required
                      className="w-full rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold text-[#1F331B] border border-[#3A5A32]/15 outline-none focus:border-[#1E4618]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="crm-staff-phone"
                      className="text-[11px] font-bold text-[#3A5A32]"
                    >
                      Mobile Number
                    </label>
                    <input
                      id="crm-staff-phone"
                      type="tel"
                      value={newStaffPhone}
                      onChange={(e) => setNewStaffPhone(e.target.value)}
                      placeholder="+91 98480 55667"
                      required
                      className="w-full rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 text-xs font-semibold text-[#1F331B] border border-[#3A5A32]/15 outline-none focus:border-[#1E4618]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label
                        htmlFor="crm-staff-role"
                        className="text-[11px] font-bold text-[#3A5A32]"
                      >
                        Role Title
                      </label>
                      <input
                        id="crm-staff-role"
                        type="text"
                        value={newStaffRole}
                        onChange={(e) => setNewStaffRole(e.target.value)}
                        className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2.5 text-xs font-semibold text-[#1F331B] border border-[#3A5A32]/15 outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label
                        htmlFor="crm-staff-specialty"
                        className="text-[11px] font-bold text-[#3A5A32]"
                      >
                        Specialty
                      </label>
                      <select
                        id="crm-staff-specialty"
                        value={newStaffSpecialty}
                        onChange={(e) =>
                          setNewStaffSpecialty(
                            e.target.value as 'Cleaning' | 'Gardening' | 'All-Rounder'
                          )
                        }
                        className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 outline-none"
                      >
                        <option value="Cleaning">Cleaning</option>
                        <option value="Gardening">Gardening</option>
                        <option value="All-Rounder">All-Rounder</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#1E4618] hover:bg-[#142911] py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Save Crew Member
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* ======================= CUSTOMER 360 SLIDE-OVER DRAWER ======================= */}
      <AnimatePresence>
        {selectedCustomer && (
          <div className="fixed inset-0 z-50 flex justify-end bg-[#1F331B]/40 backdrop-blur-[2px]">
            <div
              className="flex-1"
              onClick={() => setSelectedCustomerKey(null)}
            />
            <motion.aside
              aria-label="Customer 360 profile drawer"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 32, stiffness: 320 }}
              className="w-full max-w-md bg-white h-full overflow-y-auto border-l border-[#3A5A32]/15 p-5 flex flex-col justify-between gap-5 shadow-2xl"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#3A5A32]/10">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF2E2] text-sm font-extrabold text-[#1E4618]">
                      {selectedCustomer.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <h3 className="text-base font-extrabold text-[#1F331B]">
                        {selectedCustomer.name}
                      </h3>
                      <p className="text-xs font-semibold text-[#3A5A32]/70">
                        {selectedCustomer.accountType} · {selectedCustomer.primaryArea}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Close customer drawer"
                    onClick={() => setSelectedCustomerKey(null)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF8F3] text-[#1F331B] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Quick Metrics */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl bg-[#FAF8F3] p-3 border border-[#3A5A32]/10">
                    <p className="text-[10px] font-bold uppercase text-[#3A5A32]/65">Orders</p>
                    <p className="mt-0.5 text-lg font-extrabold text-[#1F331B] tabular-nums">
                      {selectedCustomer.totalBookings}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF8F3] p-3 border border-[#3A5A32]/10">
                    <p className="text-[10px] font-bold uppercase text-[#3A5A32]/65">LTV Spend</p>
                    <p className="mt-0.5 text-lg font-extrabold text-[#1E4618] tabular-nums">
                      ₹{selectedCustomer.totalSpend.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF8F3] p-3 border border-[#3A5A32]/10">
                    <p className="text-[10px] font-bold uppercase text-[#3A5A32]/65">Role</p>
                    <p className="mt-0.5 text-xs font-extrabold text-[#1F331B] uppercase pt-1">
                      {selectedCustomer.role === 'admin' ? 'Operator' : 'Customer'}
                    </p>
                  </div>
                </div>

                {/* Contact & Role Actions */}
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={
                        selectedCustomer.phone
                          ? `tel:${selectedCustomer.phone.replace(/\s+/g, '')}`
                          : '#'
                      }
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#1E4618] py-2.5 text-xs font-extrabold text-white"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call Customer
                    </a>
                    <a
                      href={`https://wa.me/${selectedCustomer.phone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-xl bg-[#EAF2E2] py-2.5 text-xs font-extrabold text-[#1E4618]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp
                    </a>
                  </div>

                  {selectedCustomer.uid && (
                    <button
                      type="button"
                      onClick={() => handleToggleCustomerRole(selectedCustomer)}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF8F3] hover:bg-[#EAF2E2] py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
                    >
                      <Shield className="h-3.5 w-3.5 text-[#4A7031]" />
                      <span>
                        {selectedCustomer.role === 'admin'
                          ? 'Switch Role to Customer'
                          : 'Promote to CRM Operator'}
                      </span>
                    </button>
                  )}
                </div>

                {/* CRM Notes */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="crm-customer-note"
                      className="text-xs font-extrabold text-[#1F331B]"
                    >
                      Internal CRM Notes
                    </label>
                    {noteSavedFlash && (
                      <span className="text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1">
                        <Check className="h-3 w-3" /> Saved
                      </span>
                    )}
                  </div>
                  <textarea
                    id="crm-customer-note"
                    rows={3}
                    value={noteDraft}
                    onChange={(e) => {
                      setNoteDraft(e.target.value);
                      setNoteSavedFlash(false);
                    }}
                    placeholder="Gate instructions, preferred technician, recurring schedule notes..."
                    className="w-full rounded-xl bg-[#FAF8F3] p-3 text-xs font-medium text-[#1F331B] border border-[#3A5A32]/15 outline-none focus:border-[#1E4618]"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveCustomerNote(selectedCustomer.customerKey)}
                    className="rounded-lg bg-[#3A5A32] hover:bg-[#1E4618] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                  >
                    Save CRM Note
                  </button>
                </div>

                {/* Booking History */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#3A5A32]/65">
                    Service History ({selectedCustomer.bookings.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedCustomer.bookings.map((b) => {
                      const st = STATUS_BADGE[b.status];
                      return (
                        <div
                          key={b.bookingId}
                          className="rounded-xl bg-[#FAF8F3] p-3 border border-[#3A5A32]/10 space-y-1"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-extrabold text-[#1E4618]">
                              {b.bookingId}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${st.bg} ${st.text} ${st.border}`}
                            >
                              {b.status}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-[#1F331B]">
                            {b.serviceTitle} · {b.propertySize}
                          </p>
                          <div className="flex items-center justify-between text-[11px] text-[#3A5A32]/75 tabular-nums">
                            <span>
                              {b.date} · {b.address.streetArea}
                            </span>
                            <span className="font-extrabold text-[#1F331B]">
                              ₹{b.pricing.estimatedPrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* ======================= BOOKING INSPECTOR MODAL ======================= */}
      <AnimatePresence>
        {inspectedBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F331B]/45 p-4 backdrop-blur-[2px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-lg rounded-2xl bg-white border border-[#3A5A32]/15 p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[#3A5A32]/10">
                <div>
                  <p className="font-mono text-xs font-extrabold text-[#4A7031]">
                    {inspectedBooking.bookingId}
                  </p>
                  <h3 className="text-base font-extrabold text-[#1F331B]">
                    {inspectedBooking.serviceTitle} · {inspectedBooking.propertySize}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close booking inspector"
                  onClick={() => setInspectedBookingId(null)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F3] text-[#1F331B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="rounded-xl bg-[#FAF8F3] p-3.5 border border-[#3A5A32]/10 text-xs space-y-1.5">
                <p className="font-extrabold text-[#1F331B]">
                  {inspectedBooking.customer.name} ·{' '}
                  <span className="tabular-nums">{inspectedBooking.customer.mobile}</span>
                </p>
                <p className="text-[#3A5A32]/80">
                  {inspectedBooking.address.houseNo}, {inspectedBooking.address.streetArea}, PIN{' '}
                  <span className="tabular-nums">{inspectedBooking.address.pinCode}</span>
                </p>
                <p className="font-bold text-[#1E4618] tabular-nums">
                  {inspectedBooking.date} · {inspectedBooking.timeSlot}
                </p>
                {inspectedBooking.customer.instructions && (
                  <p className="pt-1 text-[#3A5A32]/80 italic">
                    &ldquo;{inspectedBooking.customer.instructions}&rdquo;
                  </p>
                )}
              </div>

              {inspectedBooking.additionalServices.length > 0 && (
                <div className="text-xs">
                  <p className="font-bold text-[#3A5A32]/70 mb-1">Add-on Services</p>
                  <p className="font-semibold text-[#1F331B]">
                    {inspectedBooking.additionalServices.join(' · ')}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3A5A32]/10">
                <button
                  type="button"
                  onClick={() => handleAttachVerificationPhotos(inspectedBooking)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5 text-[#4A7031]" />
                  <span>
                    {inspectedBooking.verificationPhotos?.after
                      ? 'Photos Attached'
                      : 'Attach Before/After'}
                  </span>
                </button>
                {getNextBookingStatus(inspectedBooking.status) && (
                  <button
                    type="button"
                    onClick={() =>
                      handleAssignAndStatus(
                        inspectedBooking,
                        getNextBookingStatus(inspectedBooking.status)!
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E4618] px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Move to {getNextBookingStatus(inspectedBooking.status)}</span>
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======================= QUICK CREATE MANUAL BOOKING MODAL ======================= */}
      <AnimatePresence>
        {createModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F331B]/45 p-4 backdrop-blur-[2px]">
            <motion.form
              onSubmit={handleCreateManualBooking}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="w-full max-w-lg rounded-2xl bg-white border border-[#3A5A32]/15 p-5 shadow-2xl space-y-3.5 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#3A5A32]/10">
                <div>
                  <h3 className="text-base font-extrabold text-[#1F331B]">
                    New CRM Manual Booking
                  </h3>
                  <p className="text-xs text-[#3A5A32]/70">
                    Log phone or WhatsApp orders directly into dispatch
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close new booking modal"
                  onClick={() => setCreateModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F3] text-[#1F331B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {manualError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                  {manualError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="crm-new-name" className="text-[11px] font-bold text-[#3A5A32]">
                    Customer Name
                  </label>
                  <input
                    id="crm-new-name"
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="e.g. Karthik Sharma"
                    required
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/15 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="crm-new-phone" className="text-[11px] font-bold text-[#3A5A32]">
                    Mobile Number
                  </label>
                  <input
                    id="crm-new-phone"
                    type="tel"
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    placeholder="+91 98480 12345"
                    required
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/15 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label
                    htmlFor="crm-new-service"
                    className="text-[11px] font-bold text-[#3A5A32]"
                  >
                    Service Line
                  </label>
                  <select
                    id="crm-new-service"
                    value={manualServiceId}
                    onChange={(e) =>
                      handleManualServiceChange(e.target.value as JourneyServiceId)
                    }
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-bold border border-[#3A5A32]/15 outline-none"
                  >
                    {JOURNEY_SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="crm-new-size" className="text-[11px] font-bold text-[#3A5A32]">
                    Property Size
                  </label>
                  <select
                    id="crm-new-size"
                    value={manualSize}
                    onChange={(e) => setManualSize(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-bold border border-[#3A5A32]/15 outline-none"
                  >
                    {(SERVICE_REQUIREMENTS[manualServiceId] || []).map((req) => (
                      <option key={req.id} value={req.label}>
                        {req.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label htmlFor="crm-new-area" className="text-[11px] font-bold text-[#3A5A32]">
                    Hyderabad Area
                  </label>
                  <input
                    id="crm-new-area"
                    type="text"
                    value={manualArea}
                    onChange={(e) => setManualArea(e.target.value)}
                    placeholder="Gachibowli, Madhapur..."
                    required
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/15 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="crm-new-pin" className="text-[11px] font-bold text-[#3A5A32]">
                    PIN Code
                  </label>
                  <input
                    id="crm-new-pin"
                    type="text"
                    maxLength={6}
                    value={manualPin}
                    onChange={(e) => setManualPin(e.target.value.replace(/\D/g, ''))}
                    required
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/15 outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="crm-new-house" className="text-[11px] font-bold text-[#3A5A32]">
                  Flat / Villa &amp; Landmark
                </label>
                <input
                  id="crm-new-house"
                  type="text"
                  value={manualHouseNo}
                  onChange={(e) => setManualHouseNo(e.target.value)}
                  placeholder="e.g. Flat 304, Aparna Sarovar"
                  className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/15 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label htmlFor="crm-new-date" className="text-[11px] font-bold text-[#3A5A32]">
                    Date
                  </label>
                  <input
                    id="crm-new-date"
                    type="text"
                    value={manualDate}
                    onChange={(e) => setManualDate(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-semibold border border-[#3A5A32]/15 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="crm-new-slot" className="text-[11px] font-bold text-[#3A5A32]">
                    Time Slot
                  </label>
                  <select
                    id="crm-new-slot"
                    value={manualSlot}
                    onChange={(e) => setManualSlot(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-bold border border-[#3A5A32]/15 outline-none"
                  >
                    {TIME_SLOTS.map((ts) => (
                      <option key={ts.id} value={ts.label}>
                        {ts.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 sm:col-span-1 space-y-1">
                  <label htmlFor="crm-new-price" className="text-[11px] font-bold text-[#3A5A32]">
                    Price (₹)
                  </label>
                  <input
                    id="crm-new-price"
                    type="number"
                    min={0}
                    value={manualPrice}
                    onChange={(e) => setManualPrice(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-extrabold border border-[#3A5A32]/15 outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="crm-new-pay" className="text-[11px] font-bold text-[#3A5A32]">
                    Payment
                  </label>
                  <select
                    id="crm-new-pay"
                    value={manualPayment}
                    onChange={(e) =>
                      setManualPayment(e.target.value as BookingRecord['paymentMethod'])
                    }
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-bold border border-[#3A5A32]/15 outline-none"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Credit / Debit Card">Credit / Debit Card</option>
                    <option value="Free Quote">Free Quote</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="crm-new-crew" className="text-[11px] font-bold text-[#3A5A32]">
                    Assign Crew (Optional)
                  </label>
                  <select
                    id="crm-new-crew"
                    value={manualStaffId}
                    onChange={(e) => setManualStaffId(e.target.value)}
                    className="w-full rounded-xl bg-[#FAF8F3] px-3 py-2 text-xs font-bold border border-[#3A5A32]/15 outline-none"
                  >
                    <option value="">Assign later</option>
                    {staffList.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#3A5A32]/10">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="rounded-xl bg-[#FAF8F3] px-4 py-2 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#1E4618] hover:bg-[#142911] px-5 py-2 text-xs font-extrabold text-white cursor-pointer"
                >
                  Create Booking
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* ======================= MOBILE CRM LEFT DRAWER ======================= */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 flex">
            <motion.aside
              aria-label="Mobile CRM Drawer"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="w-[270px] bg-white h-full border-r border-[#3A5A32]/15 p-4 flex flex-col justify-between shadow-2xl"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-[#3A5A32]/10">
                  <div className="flex items-center gap-2">
                    <img src="/logo.png" alt="SSV Home Cleaning" className="h-8 w-auto" />
                    <span className="text-[11px] font-bold text-[#4A7031]">CRM</span>
                  </div>
                  <button
                    type="button"
                    aria-label="Close CRM drawer"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F3] text-[#1F331B] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveSection(item.id);
                          setMobileDrawerOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-bold cursor-pointer ${
                          active ? 'bg-[#1E4618] text-white' : 'text-[#1F331B] hover:bg-[#FAF8F3]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </span>
                        <span className="tabular-nums opacity-75">{item.countLabel}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="space-y-2 pt-3 border-t border-[#3A5A32]/10">
                <button
                  type="button"
                  onClick={() => {
                    setMobileDrawerOpen(false);
                    handleExportCsv();
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FAF8F3] py-2.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#4A7031]" />
                  <span>Export Bookings CSV</span>
                </button>
                {onSwitchViewportMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onSwitchViewportMode();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FAF8F3] py-2.5 text-xs font-bold text-[#1F331B] border border-[#3A5A32]/15 cursor-pointer"
                  >
                    <Monitor className="h-3.5 w-3.5" />
                    <span>Switch Desktop / Mobile</span>
                  </button>
                )}
                {onExitAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      onExitAdmin();
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E4618] py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Return to Storefront</span>
                  </button>
                )}
              </div>
            </motion.aside>

            <div
              className="flex-1 bg-[#1F331B]/40 backdrop-blur-[2px]"
              onClick={() => setMobileDrawerOpen(false)}
            />
          </div>
        )}
      </AnimatePresence>

      {/* Pinned Non-Moving Mobile CRM Bottom Navigation */}
      <nav
        aria-label="Mobile CRM bottom navigation"
        className={`${
          compact ? 'grid' : 'grid md:hidden'
        } fixed bottom-0 left-0 right-0 z-40 grid-cols-4 bg-white border-t border-[#3A5A32]/12 px-2 py-1.5 pb-[calc(env(safe-area-inset-bottom)+6px)]`}
      >
        {(
          [
            { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
            { id: 'bookings', label: 'Bookings', icon: Calendar },
            { id: 'customers', label: 'Customers', icon: Users },
            { id: 'crew', label: 'Crew', icon: Wrench },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveSection(item.id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[48px] rounded-xl cursor-pointer transition-colors ${
                active
                  ? 'bg-[#1E4618] text-white'
                  : 'text-[#3A5A32]/75 hover:text-[#1F331B]'
              }`}
            >
              <Icon className="h-4.5 w-4.5" />
              <span className="text-[10.5px] font-extrabold leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
