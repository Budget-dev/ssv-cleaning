import { motion } from 'framer-motion';
import { Calendar, Clock, ExternalLink, History, LogIn, MapPin, Truck } from 'lucide-react';
import type { BookingRecord, UserProfile } from '../data/bookingData';
import { SSV_EASE, SSV_TAP } from '../utils/motion';

interface UserHistoryPageProps {
  currentUser: UserProfile | null;
  bookings: BookingRecord[];
  compact?: boolean;
  onGoToAuth: () => void;
  onGoToTrack: (bookingId: string) => void;
  onStartBooking: () => void;
}

export function UserHistoryPage({
  currentUser,
  bookings,
  compact = false,
  onGoToAuth,
  onGoToTrack,
  onStartBooking,
}: UserHistoryPageProps) {
  if (!currentUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`mx-auto max-w-lg ${compact ? 'pb-24 pt-1' : 'py-8'}`}
      >
        <div className="rounded-[28px] bg-white p-7 text-center border border-[#3A5A32]/12 shadow-sm space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF2E7] text-[#3A5A32]">
            <History className="h-7 w-7" />
          </div>
          <h1 className="text-xl font-extrabold text-[#1F331B]">Sign In to View Your History</h1>
          <p className="text-xs text-[#3A5A32]/75">
            Log in or create an account to view all your past SSV bookings, invoices, and saved exact map locations stored in Firebase.
          </p>
          <button
            type="button"
            onClick={onGoToAuth}
            className="inline-flex items-center gap-2 rounded-full bg-[#3A5A32] hover:bg-[#1F331B] px-6 py-3 text-xs font-extrabold text-white cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            Login / Sign Up
          </button>
        </div>
      </motion.div>
    );
  }

  const userBookings = bookings.filter(
    (b) =>
      b.userId === currentUser.uid ||
      (b.userEmail && b.userEmail.toLowerCase() === currentUser.email.toLowerCase())
  );

  const savedLocations = currentUser.savedLocations || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mx-auto max-w-4xl space-y-6 ${compact ? 'pb-24 pt-1' : 'pb-10'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#4A7031]">
            Firebase Account History
          </span>
          <h1 className={`font-extrabold text-[#1F331B] ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
            {currentUser.name}&apos;s Bookings &amp; Locations
          </h1>
        </div>
        <button
          type="button"
          onClick={onStartBooking}
          className="rounded-full bg-[#3A5A32] hover:bg-[#1F331B] px-5 py-2.5 text-xs font-extrabold text-white cursor-pointer"
        >
          + Book New Clean
        </button>
      </div>

      {/* Saved Locations History */}
      <section className="rounded-[24px] bg-white p-5 border border-[#3A5A32]/10 shadow-sm space-y-3">
        <h2 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#4A7031]" />
          Saved Exact Map Locations ({savedLocations.length})
        </h2>
        {savedLocations.length === 0 ? (
          <p className="text-xs text-[#3A5A32]/70">
            Locations you pin on the Leaflet map during checkout will automatically save here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {savedLocations.map((loc, idx) => (
              <div
                key={`${loc.lat}-${loc.lng}-${idx}`}
                className="rounded-2xl bg-[#FAF8F3] p-3.5 border border-[#3A5A32]/10 flex items-start justify-between gap-2"
              >
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-[#EDF2E7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#3A5A32]">
                    {loc.tag}
                  </span>
                  <p className="mt-1 text-xs font-bold text-[#1F331B] truncate">{loc.streetArea}</p>
                  <p className="text-[11px] text-[#3A5A32]/70">
                    {loc.city} • {loc.pinCode}
                  </p>
                  <p className="text-[10px] font-mono text-[#4A7031] mt-0.5">
                    {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                  </p>
                </div>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${loc.lat}&mlon=${loc.lng}#map=17/${loc.lat}/${loc.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-[#3A5A32] border border-[#3A5A32]/15"
                >
                  Map <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Booking History */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold text-[#1F331B] flex items-center gap-2">
          <History className="h-4 w-4 text-[#4A7031]" />
          Booking History ({userBookings.length})
        </h2>

        {userBookings.length === 0 ? (
          <div className="rounded-[24px] bg-white p-7 text-center border border-[#3A5A32]/10 text-xs text-[#3A5A32]/75">
            No bookings linked to {currentUser.email} yet. Book your first cleaning service now!
          </div>
        ) : (
          <div className="space-y-3">
            {userBookings.map((b, idx) => (
              <motion.div
                key={b.bookingId}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, delay: idx * 0.04, ease: SSV_EASE }}
                whileHover={{ y: -2 }}
                className="rounded-[24px] bg-white p-4 sm:p-5 border border-[#3A5A32]/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[#4A7031]">{b.bookingId}</span>
                    <span className="rounded-full bg-[#EDF2E7] px-2.5 py-0.5 text-[10px] font-extrabold text-[#3A5A32]">
                      {b.status}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#1F331B]">
                    {b.serviceTitle} • {b.propertySize} ({b.workType})
                  </h3>
                  <p className="text-xs text-[#3A5A32]/75 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#4A7031]" />
                      {b.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#4A7031]" />
                      {b.timeSlot}
                    </span>
                  </p>
                  <p className="text-[11px] text-[#3A5A32]/70 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-[#4A7031] shrink-0" />
                    {b.address.houseNo}, {b.address.streetArea}, {b.address.city}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                  <p className="text-sm font-extrabold text-[#1F331B]">
                    {b.pricing.isQuoteRequest
                      ? 'Free Quote'
                      : `₹${b.pricing.estimatedPrice.toLocaleString('en-IN')}`}
                  </p>
                  <motion.button
                    type="button"
                    whileTap={SSV_TAP}
                    onClick={() => onGoToTrack(b.bookingId)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3A5A32] hover:bg-[#1F331B] px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    <Truck className="h-3.5 w-3.5" />
                    Track
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}
