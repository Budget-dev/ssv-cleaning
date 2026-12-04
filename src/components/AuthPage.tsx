import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import type { UserProfile } from '../data/bookingData';
import { loginUser, logoutUser, signUpUser } from '../lib/bookingStore';

interface AuthPageProps {
  currentUser: UserProfile | null;
  compact?: boolean;
  onAuthSuccess: (profile: UserProfile) => void;
  onGoToHistory: () => void;
  onGoToAdmin: () => void;
}

export function AuthPage({
  currentUser,
  compact = false,
  onAuthSuccess,
  onGoToHistory,
  onGoToAdmin,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      if (mode === 'signup') {
        if (!name.trim() || !email.trim() || password.length < 6) {
          setErrorMsg('Please enter your name, valid email, and password (min 6 chars).');
          setLoading(false);
          return;
        }
        const profile = await signUpUser(name, email, password, phone);
        onAuthSuccess(profile);
      } else {
        if (!email.trim() || !password) {
          setErrorMsg('Please enter your email and password.');
          setLoading(false);
          return;
        }
        const profile = await loginUser(email, password);
        if (profile) onAuthSuccess(profile);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
        setErrorMsg('Invalid email or password. Please check and try again.');
      } else if (msg.includes('auth/email-already-in-use')) {
        setErrorMsg('This email is already registered. Try logging in instead.');
      } else if (msg.includes('auth/operation-not-allowed')) {
        setErrorMsg('Enable Email/Password sign-in in Firebase Console Authentication.');
      } else {
        setErrorMsg(msg.replace('Firebase: ', ''));
      }
    } finally {
      setLoading(false);
    }
  };

  if (currentUser) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className={`mx-auto max-w-md ${compact ? 'pb-24 pt-1' : 'py-6'}`}
      >
        <div className="rounded-[28px] bg-white p-6 sm:p-8 border border-[#3A5A32]/12 shadow-sm text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#EDF2E7] text-[#3A5A32]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-[#EDF2E7] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#3A5A32]">
              {currentUser.role === 'admin' ? 'Admin Account' : 'Verified Member'}
            </span>
            <h1 className="mt-2 text-2xl font-extrabold text-[#1F331B]">{currentUser.name}</h1>
            <p className="text-xs font-semibold text-[#3A5A32]/75">{currentUser.email}</p>
            {currentUser.phone && (
              <p className="text-xs font-semibold text-[#4A7031] mt-0.5">{currentUser.phone}</p>
            )}
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={onGoToHistory}
              className="w-full rounded-full bg-[#3A5A32] hover:bg-[#1F331B] py-3 text-xs font-extrabold text-white transition cursor-pointer"
            >
              View My Booking &amp; Location History
            </button>
            {currentUser.role === 'admin' && (
              <button
                type="button"
                onClick={onGoToAdmin}
                className="w-full rounded-full bg-[#4A7031] hover:bg-[#3A5A32] py-3 text-xs font-extrabold text-white transition cursor-pointer"
              >
                Open Admin Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => logoutUser()}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F4F1EA] hover:bg-rose-50 hover:text-rose-700 py-3 text-xs font-bold text-[#1F331B] transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`mx-auto max-w-md ${compact ? 'pb-24 pt-1' : 'py-6'}`}
    >
      <div className="rounded-[28px] bg-white p-6 sm:p-8 border border-[#3A5A32]/12 shadow-sm space-y-5">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#4A7031]">
            <ShieldCheck className="h-3.5 w-3.5" />
            SSV Customer Account
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-[#1F331B]">
            {mode === 'login' ? 'Welcome Back' : 'Create Your Account'}
          </h1>
          <p className="mt-1 text-xs text-[#3A5A32]/75">
            Save exact service locations and track all your booking history in Firebase.
          </p>
        </div>

        <div className="grid grid-cols-2 rounded-full bg-[#F4F1EA] p-1 border border-[#3A5A32]/10">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-extrabold transition cursor-pointer ${
              mode === 'login' ? 'bg-[#3A5A32] text-white shadow-sm' : 'text-[#1F331B]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setErrorMsg(null);
            }}
            className={`inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-extrabold transition cursor-pointer ${
              mode === 'signup' ? 'bg-[#3A5A32] text-white shadow-sm' : 'text-[#1F331B]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'signup' && (
            <>
              <div>
                <label className="text-[11px] font-bold text-[#1F331B]">Full Name *</label>
                <div className="mt-1 flex items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 border border-[#3A5A32]/15">
                  <User className="h-4 w-4 text-[#4A7031]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Anitha Reddy"
                    className="w-full bg-transparent text-xs font-semibold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-[#1F331B]">Mobile Number *</label>
                <div className="mt-1 flex items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 border border-[#3A5A32]/15">
                  <Phone className="h-4 w-4 text-[#4A7031]" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98480 12345"
                    className="w-full bg-transparent text-xs font-semibold outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="text-[11px] font-bold text-[#1F331B]">Email Address *</label>
            <div className="mt-1 flex items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 border border-[#3A5A32]/15">
              <Mail className="h-4 w-4 text-[#4A7031]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent text-xs font-semibold outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[#1F331B]">Password *</label>
            <div className="mt-1 flex items-center gap-2 rounded-xl bg-[#FAF8F3] px-3.5 py-2.5 border border-[#3A5A32]/15">
              <Lock className="h-4 w-4 text-[#4A7031]" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full bg-transparent text-xs font-semibold outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 border border-rose-200">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#3A5A32] hover:bg-[#1F331B] py-3.5 text-xs font-extrabold text-white shadow-md transition cursor-pointer disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In to SSV'
              : 'Create Account'}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
