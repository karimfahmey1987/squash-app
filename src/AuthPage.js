import React, { useState, useRef, useEffect } from 'react';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPhoneNumber,
  RecaptchaVerifier
} from 'firebase/auth';
import { Zap, Mail, Phone, ArrowLeft } from 'lucide-react';

const AUTH_DICT = {
  en: {
    welcome: "Welcome to",
    eliteOS: "Elite OS",
    subtitle: "Professional Racket Sports Academy",
    login: "Log In",
    signup: "Sign Up",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    phone: "Phone Number",
    sendCode: "Send Verification Code",
    verifyCode: "Verify Code",
    enterOtp: "Enter 6-digit code",
    continueWith: "or continue with",
    google: "Continue with Google",
    facebook: "Continue with Facebook",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    emailTab: "Email",
    phoneTab: "Phone",
    back: "Back",
    passwordMismatch: "Passwords do not match",
    weakPassword: "Password must be at least 6 characters",
    invalidEmail: "Please enter a valid email",
    invalidPhone: "Please enter a valid phone number (e.g. +1234567890)",
    invalidOtp: "Please enter a valid 6-digit code",
  },
  ar: {
    welcome: "مرحبًا بك في",
    eliteOS: "إليت أو إس",
    subtitle: "أكاديمية رياضات المضرب الاحترافية",
    login: "تسجيل الدخول",
    signup: "إنشاء حساب",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    phone: "رقم الهاتف",
    sendCode: "إرسال رمز التحقق",
    verifyCode: "تحقق من الرمز",
    enterOtp: "أدخل الرمز المكون من 6 أرقام",
    continueWith: "أو تابع عبر",
    google: "المتابعة عبر جوجل",
    facebook: "المتابعة عبر فيسبوك",
    noAccount: "ليس لديك حساب؟",
    hasAccount: "لديك حساب بالفعل؟",
    emailTab: "البريد",
    phoneTab: "الهاتف",
    back: "رجوع",
    passwordMismatch: "كلمات المرور غير متطابقة",
    weakPassword: "يجب أن تكون كلمة المرور 6 أحرف على الأقل",
    invalidEmail: "يرجى إدخال بريد إلكتروني صالح",
    invalidPhone: "يرجى إدخال رقم هاتف صالح (مثال: +1234567890)",
    invalidOtp: "يرجى إدخال رمز صالح مكون من 6 أرقام",
  }
};

export default function AuthPage({ lang = 'en' }) {
  const auth = getAuth();
  const isRTL = lang === 'ar';
  const t = (key) => (AUTH_DICT[lang] && AUTH_DICT[lang][key]) ? AUTH_DICT[lang][key] : key;

  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [method, setMethod] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [phoneStep, setPhoneStep] = useState('input'); // 'input' | 'otp'

  const recaptchaContainerRef = useRef(null);
  const recaptchaVerifierRef = useRef(null);

  useEffect(() => {
    return () => {
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
        recaptchaVerifierRef.current = null;
      }
    };
  }, []);

  const getFirebaseErrorMessage = (errorCode) => {
    const messages = {
      'auth/email-already-in-use': 'This email is already registered. Try logging in.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/user-not-found': 'No account found with this email.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/invalid-credential': 'Invalid credentials. Please check and try again.',
      'auth/too-many-requests': 'Too many attempts. Please try again later.',
      'auth/popup-closed-by-user': 'Sign-in popup was closed. Please try again.',
      'auth/invalid-phone-number': 'Invalid phone number format.',
      'auth/invalid-verification-code': 'Invalid verification code.',
      'auth/code-expired': 'Verification code has expired. Please request a new one.',
      'auth/account-exists-with-different-credential': 'An account already exists with a different sign-in method.',
      'auth/popup-blocked': 'Sign-in popup was blocked. Please allow popups for this site.',
      'auth/operation-not-allowed': 'This sign-in method is not enabled. Please contact support.',
    };
    return messages[errorCode] || 'An error occurred. Please try again.';
  };

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError(t('invalidEmail'));
      return;
    }

    if (password.length < 6) {
      setError(t('weakPassword'));
      return;
    }

    if (mode === 'signup' && password !== confirmPassword) {
      setError(t('passwordMismatch'));
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err) {
      setError(getFirebaseErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError(getFirebaseErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookAuth = async () => {
    setError('');
    setLoading(true);
    try {
      const provider = new FacebookAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err) {
      setError(getFirebaseErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    setError('');
    const phoneRegex = /^\+[1-9]\d{6,14}$/;
    if (!phoneRegex.test(phoneNumber)) {
      setError(t('invalidPhone'));
      return;
    }

    setLoading(true);
    try {
      if (recaptchaVerifierRef.current) {
        recaptchaVerifierRef.current.clear();
      }
      recaptchaVerifierRef.current = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
        size: 'invisible',
        callback: () => {},
      });

      const result = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifierRef.current);
      setConfirmationResult(result);
      setPhoneStep('otp');
    } catch (err) {
      setError(getFirebaseErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    setError('');
    if (!otp || otp.length !== 6) {
      setError(t('invalidOtp'));
      return;
    }

    setLoading(true);
    try {
      await confirmationResult.confirm(otp);
    } catch (err) {
      setError(getFirebaseErrorMessage(err.code));
    } finally {
      setLoading(false);
    }
  };

  const resetPhoneFlow = () => {
    setPhoneStep('input');
    setOtp('');
    setConfirmationResult(null);
    setError('');
  };

  return (
    <div className={`min-h-screen bg-[#050508] text-white flex flex-col justify-center max-w-md mx-auto relative overflow-hidden ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <Zap size={200} className="absolute -top-10 -right-10 text-blue-600/10 -rotate-12" />

      <div className="relative z-10 p-6 space-y-6">
        {/* Header */}
        <div className="text-center mb-2">
          <p className="text-xs font-bold text-blue-500 uppercase tracking-widest mb-2">{t('welcome')}</p>
          <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none">{t('eliteOS')}</h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2">{t('subtitle')}</p>
        </div>

        {/* Mode Toggle (Login / Signup) */}
        <div className="flex bg-slate-900 rounded-2xl p-1 border border-white/5">
          <button
            onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'login' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}
          >
            {t('login')}
          </button>
          <button
            onClick={() => { setMode('signup'); setError(''); }}
            className={`flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'signup' ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500'}`}
          >
            {t('signup')}
          </button>
        </div>

        {/* Method Toggle (Email / Phone) */}
        <div className="flex gap-3">
          <button
            onClick={() => { setMethod('email'); setError(''); resetPhoneFlow(); }}
            className={`flex-1 py-3 rounded-xl border text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${method === 'email' ? 'bg-slate-900 border-blue-500 text-blue-500' : 'bg-slate-950 border-white/5 text-slate-500'}`}
          >
            <Mail size={14} /> {t('emailTab')}
          </button>
          <button
            onClick={() => { setMethod('phone'); setError(''); }}
            className={`flex-1 py-3 rounded-xl border text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${method === 'phone' ? 'bg-slate-900 border-blue-500 text-blue-500' : 'bg-slate-950 border-white/5 text-slate-500'}`}
          >
            <Phone size={14} /> {t('phoneTab')}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-xs text-red-400 font-bold text-center">
            {error}
          </div>
        )}

        {/* Email/Password Form */}
        {method === 'email' && (
          <form onSubmit={handleEmailAuth} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('email')}</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl font-bold text-sm outline-none focus:border-blue-500 transition-colors"
                autoComplete="email"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('password')}</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl font-bold text-sm outline-none focus:border-blue-500 transition-colors"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
            </div>
            {mode === 'signup' && (
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('confirmPassword')}</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl font-bold text-sm outline-none focus:border-blue-500 transition-colors"
                  autoComplete="new-password"
                />
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-5 bg-white text-black rounded-[2.5rem] font-black uppercase text-sm tracking-widest shadow-2xl disabled:opacity-50 transition-all active:scale-95"
            >
              {loading ? '...' : (mode === 'login' ? t('login') : t('signup'))}
            </button>
          </form>
        )}

        {/* Phone Auth Form */}
        {method === 'phone' && (
          <div className="space-y-4">
            {phoneStep === 'input' && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('phone')}</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={e => setPhoneNumber(e.target.value)}
                    placeholder="+1234567890"
                    className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl font-bold text-sm outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
                <button
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="w-full py-5 bg-white text-black rounded-[2.5rem] font-black uppercase text-sm tracking-widest shadow-2xl disabled:opacity-50 transition-all active:scale-95"
                >
                  {loading ? '...' : t('sendCode')}
                </button>
              </>
            )}
            {phoneStep === 'otp' && (
              <>
                <button onClick={resetPhoneFlow} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black">
                  <ArrowLeft size={16} /> {t('back')}
                </button>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('enterOtp')}</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="000000"
                    maxLength={6}
                    className="w-full bg-slate-900 border border-white/10 p-4 rounded-2xl font-bold text-sm outline-none focus:border-blue-500 transition-colors text-center tracking-[0.5em] text-xl"
                  />
                </div>
                <button
                  onClick={handleVerifyOtp}
                  disabled={loading}
                  className="w-full py-5 bg-white text-black rounded-[2.5rem] font-black uppercase text-sm tracking-widest shadow-2xl disabled:opacity-50 transition-all active:scale-95"
                >
                  {loading ? '...' : t('verifyCode')}
                </button>
              </>
            )}
          </div>
        )}

        {/* Divider */}
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-white/10"></div>
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{t('continueWith')}</span>
          <div className="flex-1 h-px bg-white/10"></div>
        </div>

        {/* Social Auth Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full py-4 bg-slate-900 border border-white/10 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            {t('google')}
          </button>

          <button
            onClick={handleFacebookAuth}
            disabled={loading}
            className="w-full py-4 bg-slate-900 border border-white/10 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-95 disabled:opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            {t('facebook')}
          </button>
        </div>

        {/* Toggle Mode */}
        <p className="text-center text-xs text-slate-500 font-bold">
          {mode === 'login' ? t('noAccount') : t('hasAccount')}{' '}
          <button
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
            className="text-blue-500 font-black uppercase"
          >
            {mode === 'login' ? t('signup') : t('login')}
          </button>
        </p>
      </div>

      {/* Recaptcha container for phone auth */}
      <div ref={recaptchaContainerRef} id="recaptcha-container"></div>
    </div>
  );
}
