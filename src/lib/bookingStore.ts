import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import {
  DEFAULT_STAFF,
  type BookingRecord,
  type SavedLocationEntry,
  type StaffMember,
  type UserProfile,
} from '../data/bookingData';

const BOOKINGS_COL = 'ssv_bookings';
const STAFF_COL = 'ssv_staff';
const USERS_COL = 'ssv_users';

export async function signUpUser(
  name: string,
  email: string,
  password: string,
  phone: string
): Promise<UserProfile> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(cred.user, { displayName: name.trim() });

  const profile: UserProfile = {
    uid: cred.user.uid,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    phone: phone.trim(),
    role: email.trim().toLowerCase().includes('admin') ? 'admin' : 'customer',
    savedLocations: [],
    createdAt: new Date().toISOString(),
  };

  await setDoc(doc(db, USERS_COL, cred.user.uid), profile);
  return profile;
}

export async function loginUser(email: string, password: string): Promise<UserProfile | null> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const existing = await getUserProfile(cred.user.uid);
  if (existing) return existing;

  const fallback: UserProfile = {
    uid: cred.user.uid,
    name: cred.user.displayName || email.split('@')[0],
    email: cred.user.email || email.trim().toLowerCase(),
    phone: '',
    role: email.trim().toLowerCase().includes('admin') ? 'admin' : 'customer',
    savedLocations: [],
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, USERS_COL, cred.user.uid), fallback);
  return fallback;
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, USERS_COL, uid));
    if (snap.exists()) return snap.data() as UserProfile;
  } catch {
    // ignore
  }
  return null;
}

export function subscribeToAuth(onUser: (user: User | null, profile: UserProfile | null) => void) {
  return onAuthStateChanged(auth, async (fbUser) => {
    if (!fbUser) {
      onUser(null, null);
      return;
    }
    const profile = await getUserProfile(fbUser.uid);
    onUser(
      fbUser,
      profile || {
        uid: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'SSV User',
        email: fbUser.email || '',
        phone: '',
        role: 'customer',
        savedLocations: [],
        createdAt: new Date().toISOString(),
      }
    );
  });
}

export function subscribeToUsers(
  onData: (users: UserProfile[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, USERS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => d.data() as UserProfile));
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function updateUserRoleInFirestore(
  uid: string,
  role: 'customer' | 'admin'
): Promise<void> {
  await updateDoc(doc(db, USERS_COL, uid), { role });
}

export async function saveUserLocationHistory(
  uid: string,
  location: SavedLocationEntry
): Promise<void> {
  await updateDoc(doc(db, USERS_COL, uid), {
    savedLocations: arrayUnion(location),
  });
}

export async function createBookingInFirestore(booking: BookingRecord): Promise<void> {
  await setDoc(doc(db, BOOKINGS_COL, booking.bookingId), booking);
}

export async function updateBookingInFirestore(
  bookingId: string,
  updates: Partial<BookingRecord>
): Promise<void> {
  await updateDoc(doc(db, BOOKINGS_COL, bookingId), updates);
}

export async function deleteBookingInFirestore(bookingId: string): Promise<void> {
  await deleteDoc(doc(db, BOOKINGS_COL, bookingId));
}

export async function fetchBookingByIdFromFirestore(
  bookingId: string
): Promise<BookingRecord | null> {
  const normalized = bookingId.trim().toUpperCase();
  if (!normalized) return null;
  try {
    const snap = await getDoc(doc(db, BOOKINGS_COL, normalized));
    if (snap.exists()) return snap.data() as BookingRecord;
  } catch {
    // ignore
  }
  return null;
}

export function subscribeToBookings(
  onData: (bookings: BookingRecord[]) => void,
  onError?: (err: Error) => void
) {
  const q = query(collection(db, BOOKINGS_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => d.data() as BookingRecord);
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function seedStaffIfNeeded(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, STAFF_COL));
    if (snap.empty) {
      await Promise.all(
        DEFAULT_STAFF.map((member) => setDoc(doc(db, STAFF_COL, member.id), member))
      );
    }
  } catch {
    // Fallback to DEFAULT_STAFF in UI
  }
}

export function subscribeToStaff(
  onData: (staff: StaffMember[]) => void,
  onError?: (err: Error) => void
) {
  return onSnapshot(
    collection(db, STAFF_COL),
    (snapshot) => {
      if (snapshot.empty) {
        onData(DEFAULT_STAFF);
      } else {
        onData(snapshot.docs.map((d) => d.data() as StaffMember));
      }
    },
    (error) => {
      onData(DEFAULT_STAFF);
      if (onError) onError(error);
    }
  );
}

export async function toggleStaffAvailabilityInFirestore(
  staffId: string,
  available: boolean
): Promise<void> {
  await updateDoc(doc(db, STAFF_COL, staffId), { available });
}

export async function addStaffMemberInFirestore(member: StaffMember): Promise<void> {
  await setDoc(doc(db, STAFF_COL, member.id), member);
}
