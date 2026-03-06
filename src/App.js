/* eslint-disable no-undef */
import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithCustomToken, setPersistence, browserLocalPersistence, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, onSnapshot, query, addDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { 
  Camera, Zap, ChevronRight, Play, Square, 
  Users, User, Layout, ChevronLeft, CheckCircle2, 
  Calendar, Utensils, Trophy, BatteryMedium, CameraIcon, 
  PlusCircle, Trash2, ChevronDown, Shield, Briefcase, 
  LogOut, Activity, Database, DollarSign, Clock, MapPin, 
  Target, BarChart3, Award, UserPlus
} from 'lucide-react';
import AuthPage from './AuthPage';

// --- CONFIGURATION ---
const firebaseConfig = typeof __firebase_config!== 'undefined' 
 ? JSON.parse(__firebase_config) 
  : {
      apiKey: "AIzaSyC2g4k1_KzmZO2Ux9TFcABnhwj2q5Lp3J0",
      authDomain: "squash-elite-os.firebaseapp.com",
      projectId: "squash-elite-os",
      storageBucket: "squash-elite-os.firebasestorage.app",
      messagingSenderId: "720662599818",
      appId: "1:720662599818:web:394a313aba3648f6df7573",
      measurementId: "G-053F6Z1QZK"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const rawAppId = typeof __app_id!== 'undefined'? __app_id : 'squash-ultimate-os'; 
const appId = rawAppId.replace(/\//g, '_');

// --- DICTIONARY ---
const DICT = {
  en: {
    academy: "Elite Academy",
    switchRole: "Switch",
    readiness: "Readiness",
    strengthPts: "Strength Pts",
    schedule: "Schedule",
    rankings: "Rankings",
    hub: "Hub",
    profile: "Profile",
    roster: "Players",
    database: "Database",
    diet: "Diet",
    scanMeal: "Scan Your Meal",
    takePhoto: "Take Photo",
    courts: "Courts",
    matches: "Matches",
    fees: "Fees",
    compare: "Compare",
    bookCourt: "Book Court",
    courtBookings: "Court Bookings",
    availableSlots: "Available Slots",
    noSlots: "No available slots",
    recordMatch: "Record Match",
    subscriptions: "Subscriptions",
    addSubscription: "Add Subscription",
    groupTraining: "Group Training",
    sport: "Sport",
    categories: "Categories",
    settings: "Settings",
    academyName: "Academy Name",
    theme: "Theme",
    primarySport: "Primary Sport",
    academySports: "Academy Sports",
    saveSettings: "Save Settings",
    addPlayer: "Add Player",
    addCoach: "Add Coach",
    members: "Members",
    coaches: "Coaches",
    players: "Players",
    addNew: "Add New"
  },
  ar: {
    academy: "أكاديمية النخبة",
    switchRole: "تبديل",
    readiness: "الجاهزية",
    strengthPts: "نقاط القوة",
    schedule: "الجدول",
    rankings: "التصنيفات",
    hub: "المركز",
    profile: "حسابي",
    roster: "اللاعبين",
    database: "البيانات",
    diet: "التغذية",
    scanMeal: "امسح وجبتك",
    takePhoto: "التقط صورة",
    courts: "الملاعب",
    matches: "المباريات",
    fees: "الرسوم",
    compare: "مقارنة",
    bookCourt: "احجز ملعب",
    courtBookings: "حجوزات الملاعب",
    availableSlots: "المواعيد المتاحة",
    noSlots: "لا توجد مواعيد متاحة",
    recordMatch: "تسجيل مباراة",
    subscriptions: "الاشتراكات",
    addSubscription: "إضافة اشتراك",
    groupTraining: "تدريب جماعي",
    sport: "الرياضة",
    categories: "الفئات",
    settings: "الإعدادات",
    academyName: "اسم الأكاديمية",
    theme: "المظهر",
    primarySport: "الرياضة الأساسية",
    academySports: "رياضات الأكاديمية",
    saveSettings: "حفظ الإعدادات",
    addPlayer: "إضافة لاعب",
    addCoach: "إضافة مدرب",
    members: "الأعضاء",
    coaches: "المدربين",
    players: "اللاعبين",
    addNew: "إضافة جديد"
  }
};

// --- THEME DEFINITIONS ---
const THEMES = {
  dark: { id: 'dark', name: 'Dark', bg: '#050508', card: 'bg-slate-900', text: 'text-slate-100', border: 'border-white/5', accent: '#3b82f6' },
  midnight: { id: 'midnight', name: 'Midnight Blue', bg: '#0a0a1a', card: 'bg-indigo-950', text: 'text-slate-100', border: 'border-indigo-500/10', accent: '#6366f1' },
  emerald: { id: 'emerald', name: 'Emerald', bg: '#050a08', card: 'bg-emerald-950', text: 'text-slate-100', border: 'border-emerald-500/10', accent: '#10b981' },
  crimson: { id: 'crimson', name: 'Crimson', bg: '#0a0505', card: 'bg-red-950', text: 'text-slate-100', border: 'border-red-500/10', accent: '#ef4444' },
  sunset: { id: 'sunset', name: 'Sunset', bg: '#0a0805', card: 'bg-orange-950', text: 'text-slate-100', border: 'border-orange-500/10', accent: '#f97316' }
};

// --- DEFAULT ACADEMY SETTINGS ---
const DEFAULT_ACADEMY_SETTINGS = {
  academyName: 'Elite Academy',
  theme: 'dark',
  primarySport: 'Squash',
  academySports: ['Squash']
};

// --- DEFAULT MASTER DATA ---
const DEFAULT_MASTER_DATA = {
  categories: ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Senior'],
  rackets: ['Head', 'Dunlop', 'Wilson', 'Prince'],
  strings: ['Solinco', 'Luxilon', 'Babolat'],
  shoes: ['ASICS', 'Adidas', 'Nike'],
  drills: ['Warm-up', 'Drills', 'Match Play', 'Conditioning'],
  phases: ['Pre-Season', 'In-Season', 'Off-Season'],
  balls: ['Single Yellow', 'Double Yellow'],
  styles: ['Attacking', 'Retrieving', 'All-round'],
  tournamentTypes: ['Local', 'Regional', 'National'],
  sports: ['Squash', 'Tennis', 'Padel'],
  courts: ['Court 1', 'Court 2', 'Court 3', 'Court 4'],
  subscriptionPlans: ['Monthly Basic', 'Monthly Premium', 'Quarterly', 'Annual']
};

// --- COURT SESSION DURATION (minutes) & DEFAULT FEES PER SPORT ---
const SPORT_CONFIG = {
  'Squash': { sessionMinutes: 45, defaultFee: 100 },
  'Tennis': { sessionMinutes: 60, defaultFee: 120 },
  'Padel': { sessionMinutes: 60, defaultFee: 150 }
};

// --- AGE GROUP HELPERS ---
const AGE_GROUP_ORDER = ['U9', 'U11', 'U13', 'U15', 'U17', 'U19', 'Senior'];

const calculateAge = (dob) => {
  if (!dob) return null;
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
};

const getAgeGroup = (age) => {
  if (age == null) return 'Senior';
  if (age < 9) return 'U9';
  if (age < 11) return 'U11';
  if (age < 13) return 'U13';
  if (age < 15) return 'U15';
  if (age < 17) return 'U17';
  if (age < 19) return 'U19';
  return 'Senior';
};

const getNextAgeGroup = (currentGroup) => {
  const idx = AGE_GROUP_ORDER.indexOf(currentGroup);
  if (idx < 0 || idx >= AGE_GROUP_ORDER.length - 1) return null;
  return AGE_GROUP_ORDER[idx + 1];
};

// --- TIMESLOT GENERATION ---
const generateTimeSlots = (sport, startHour = 8, endHour = 22) => {
  const duration = SPORT_CONFIG[sport]?.sessionMinutes || 45;
  const slots = [];
  let current = startHour * 60;
  const end = endHour * 60;
  while (current + duration <= end) {
    const h = Math.floor(current / 60);
    const m = current % 60;
    slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    current += duration;
  }
  return slots;
};

const APP_ROLES = [
  { id: 'player', title: 'Player', desc: 'Track sessions & rankings', icon: User, color: 'text-blue-500', bg: 'bg-blue-600' },
  { id: 'coach', title: 'Coach', desc: 'Manage athletes & schedules', icon: Users, color: 'text-orange-500', bg: 'bg-orange-600' },
  { id: 'manager', title: 'Manager', desc: 'Academy oversight & config', icon: Briefcase, color: 'text-emerald-500', bg: 'bg-emerald-600' },
  { id: 'admin', title: 'Admin', desc: 'Full system access', icon: Shield, color: 'text-red-500', bg: 'bg-red-600' }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isProfileLoaded, setIsProfileLoaded] = useState(false);
  const [profile, setProfile] = useState(null);
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('hub');
  const [subView, setSubView] = useState('menu');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  const isRTL = lang === 'ar';
  
  // Safe translation helper to prevent syntax crashes
  const t = (key) => (DICT[lang] && DICT[lang][key])? DICT[lang][key] : key;

  // App States
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [authError, setAuthError] = useState(null);

  // Dynamic Master Data State (Synced from Firebase)
  const [masterData, setMasterData] = useState(DEFAULT_MASTER_DATA);
  
  // Data States
  const [equipment, setEquipment] = useState({ racket: '', tension: 26, string: '', shoes: '', ball: '', temp: 21 });
  const [schedule, setSchedule] = useState([]);
  const [leaderboard, setLeaderboard] = useState();
  
  // Onboarding States
  const [onboardName, setOnboardName] = useState('');
  const [onboardRoles, setOnboardRoles] = useState(['player']);

  const [newSession, setNewSession] = useState({ drill: '', time: "18:00", duration: "60", isGroup: false, sport: 'Squash', coachName: '', playerName: '' });
  
  // Admin DB Editing States
  const [editingDbCategory, setEditingDbCategory] = useState('rackets');
  const [newDbItem, setNewDbItem] = useState('');

  // Court Booking States
  const [courtBookings, setCourtBookings] = useState([]);
  const [selectedCourt, setSelectedCourt] = useState('');
  const [selectedSport, setSelectedSport] = useState('Squash');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);

  // Match States
  const [matches, setMatches] = useState([]);
  const [newMatch, setNewMatch] = useState({ player1Name: '', player2Name: '', sport: 'Squash', games: [{ p1: '', p2: '', comment: '' }], comments: '' });
  const [addingNewPlayer1, setAddingNewPlayer1] = useState(false);
  const [addingNewPlayer2, setAddingNewPlayer2] = useState(false);

  // Subscription/Fee States
  const [subscriptions, setSubscriptions] = useState([]);
  const [newSubscription, setNewSubscription] = useState({ playerName: '', plan: 'Monthly Basic', amount: '', sport: 'Squash' });
  const [addingNewSubPlayer, setAddingNewSubPlayer] = useState(false);

  // Court Fee Settings
  const [courtFees, setCourtFees] = useState({ 'Squash': 100, 'Tennis': 120, 'Padel': 150 });

  // Compare States
  const [comparePlayer1, setComparePlayer1] = useState('');
  const [comparePlayer2, setComparePlayer2] = useState('');

  // Academy Settings (Admin configurable)
  const [academySettings, setAcademySettings] = useState(DEFAULT_ACADEMY_SETTINGS);

  // Active role (for multi-role users)
  const [activeRole, setActiveRole] = useState(null);

  // Members/Roster management (for manager/admin)
  const [members, setMembers] = useState([]);
  const [newMember, setNewMember] = useState({ name: '', memberRole: 'player', sport: 'Squash', category: 'Senior' });

  // Shared schedule (for manager/admin sessions)
  const [sharedSchedule, setSharedSchedule] = useState([]);

  // Derived theme
  const currentTheme = THEMES[academySettings.theme] || THEMES.dark;

  // AI & Video References
  const videoRef = useRef(null);
  const animationRef = useRef(null);
  const [landmarker, setLandmarker] = useState(null);

  // --- INITIALIZE MEDIAPIPE AI MODEL ---
  useEffect(() => {
    const initializeAI = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        });
        setLandmarker(poseLandmarker);
        console.log("Edge AI Model Loaded Successfully");
      } catch (err) {
        console.error("AI Model failed to load", err);
      }
    };
    initializeAI();
  }, []);

  // --- AUTH & FIREBASE INITIALIZATION ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        await setPersistence(auth, browserLocalPersistence);
        onAuthStateChanged(auth, async (u) => {
          if (u) {
            setUser(u);
            setAuthError(null);
          } else {
            if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
              try {
                await signInWithCustomToken(auth, __initial_auth_token);
              } catch (tokenErr) {
                console.error("Custom token sign-in failed:", tokenErr);
                setUser(null);
              }
            } else {
              setUser(null);
            }
          }
          setAuthLoading(false);
        });
      } catch (err) {
        console.error("Auth failed:", err);
        setAuthError(err.message);
        setAuthLoading(false);
      }
    };
    initAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    const errFn = (err) => console.error("Firebase Sync Error", err);

    const masterRef = collection(db, 'artifacts', appId, 'public', 'data', 'master_settings');
    const unsubMaster = onSnapshot(masterRef, (snapshot) => {
      let combinedData = JSON.parse(JSON.stringify(DEFAULT_MASTER_DATA)); 
      snapshot.forEach(docSnap => {
         const data = docSnap.data();
         Object.keys(data).forEach(key => {
             if (combinedData[key] !== undefined && Array.isArray(data[key])) {
                 combinedData[key] = [...(combinedData[key] || []), ...data[key]];
             }
         });
      });
      setMasterData(combinedData);
    }, errFn);

    const profileRef = doc(db, 'artifacts', appId, 'users', uid, 'profile', 'data');
    const unsubProfile = onSnapshot(profileRef, (s) => {
      if (s.exists() && s.data().role) {
        setProfile(s.data());
      } else {
        setProfile(null); 
      }
      setIsProfileLoaded(true);
    }, errFn);
    
    const equipRef = doc(db, 'artifacts', appId, 'users', uid, 'equipment', 'data');
    const unsubEquip = onSnapshot(equipRef, (s) => s.exists() && setEquipment(s.data()), errFn);
    
    const schedRef = collection(db, 'artifacts', appId, 'users', uid, 'schedule');
    const unsubSched = onSnapshot(query(schedRef), (s) => setSchedule(s.docs.map(d => ({ id: d.id, ...d.data() }))), errFn);
    
    const boardRef = collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard');
    const unsubBoard = onSnapshot(query(boardRef), (s) => setLeaderboard(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => (b.sp || 0) - (a.sp || 0))), errFn);

    const bookingsRef = collection(db, 'artifacts', appId, 'public', 'data', 'court_bookings');
    const unsubBookings = onSnapshot(query(bookingsRef), (s) => setCourtBookings(s.docs.map(d => ({ id: d.id, ...d.data() }))), errFn);

    const matchesRef = collection(db, 'artifacts', appId, 'public', 'data', 'matches');
    const unsubMatches = onSnapshot(query(matchesRef), (s) => setMatches(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => (b.createdAt || 0) - (a.createdAt || 0))), errFn);

    const subsRef = collection(db, 'artifacts', appId, 'public', 'data', 'subscriptions');
    const unsubSubs = onSnapshot(query(subsRef), (s) => setSubscriptions(s.docs.map(d => ({ id: d.id, ...d.data() }))), errFn);

    const feesRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'court_fees');
    const unsubFees = onSnapshot(feesRef, (s) => { if (s.exists()) setCourtFees(s.data()); }, errFn);

    const academyRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'academy');
    const unsubAcademy = onSnapshot(academyRef, (s) => { if (s.exists()) setAcademySettings({ ...DEFAULT_ACADEMY_SETTINGS, ...s.data() }); }, errFn);

    const membersRef = collection(db, 'artifacts', appId, 'public', 'data', 'members');
    const unsubMembers = onSnapshot(query(membersRef), (s) => setMembers(s.docs.map(d => ({ id: d.id, ...d.data() }))), errFn);

    const sharedSchedRef = collection(db, 'artifacts', appId, 'public', 'data', 'shared_schedule');
    const unsubSharedSched = onSnapshot(query(sharedSchedRef), (s) => setSharedSchedule(s.docs.map(d => ({ id: d.id, ...d.data() }))), errFn);

    return () => { unsubMaster(); unsubProfile(); unsubEquip(); unsubSched(); unsubBoard(); unsubBookings(); unsubMatches(); unsubSubs(); unsubFees(); unsubAcademy(); unsubMembers(); unsubSharedSched(); };
  }, [user]);

  // --- TIMERS ---
  useEffect(() => {
    let int;
    if (isRecording) int = setInterval(() => setTimer(p => p + 1), 1000);
    else { clearInterval(int); setTimer(0); }
    return () => clearInterval(int);
  }, [isRecording]);

  // --- ACTIONS ---
  const saveProfileSetup = async () => {
    if (!user ||!onboardName.trim() || onboardRoles.length === 0) return;
    const primaryRole = onboardRoles[0];
    const initialProfile = { 
        name: onboardName, 
        role: primaryRole,
        roles: onboardRoles,
        academy: academySettings.academyName || "Elite Academy",
        sp: onboardRoles.includes('player') ? 1200 : 0,
        category: getAgeGroup(calculateAge('2000-01-01')),
        sport: academySettings.primarySport || masterData.sports?.[0] || 'Squash',
        dob: '2000-01-01', height: 180, weight: 75, hand: 'Right', phase: 'Pre-Season',
        skills: { forehand: 50, backhand: 50, serve: 50, volley: 50, fitness: 50, tactics: 50 }
    };
    
    await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data'), initialProfile);
    
    if (onboardRoles.includes('player')) {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaderboard', user.uid), { name: onboardName, sp: 1200, rank: getAgeGroup(calculateAge('2000-01-01')) });
    }
  };

  const toggleOnboardRole = (roleId) => {
    setOnboardRoles(prev => 
      prev.includes(roleId) 
        ? prev.filter(r => r !== roleId) 
        : [...prev, roleId]
    );
  };

  const resetRole = async () => {
      if(!user) return;
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data'));
      setProfile(null);
      setActiveTab('hub');
  };

  const handleSignOut = async () => {
      try {
        await signOut(auth);
        setUser(null);
        setProfile(null);
        setIsProfileLoaded(false);
        setActiveTab('hub');
      } catch (err) {
        console.error("Sign out error:", err);
      }
  };

  const savePrivateData = async (col, data) => {
    if (!user) return;
    await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, col, 'data'), data);
    setSubView('menu');
  };

  const addScheduleToCloud = async () => {
    if (!user) return;
    if (isManager || isAdmin) {
      // Manager/admin create shared sessions between coaches and players
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'shared_schedule'), {
        ...newSession, date: selectedDate, createdAt: Date.now(), createdBy: user.uid
      });
    } else {
      await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'schedule'), {
        ...newSession, date: selectedDate, createdAt: Date.now()
      });
    }
    setNewSession({ drill: '', time: "18:00", duration: "60", isGroup: false, sport: 'Squash', coachName: '', playerName: '' });
    setSubView('menu');
  };

  // --- MEMBER MANAGEMENT (Manager/Admin) ---
  const addMember = async () => {
    if (!user || !newMember.name.trim()) return;
    const memberDoc = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'members'), {
      ...newMember,
      createdBy: user.uid,
      createdAt: Date.now()
    });
    // If adding a player, also add to leaderboard
    if (newMember.memberRole === 'player') {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaderboard', memberDoc.id), {
        name: newMember.name,
        sp: 0,
        rank: newMember.category || 'Senior',
        sport: newMember.sport || 'Squash'
      });
    }
    setNewMember({ name: '', memberRole: 'player', sport: 'Squash', category: 'Senior' });
  };

  const deleteMember = async (memberId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'members', memberId));
      // Also remove from leaderboard if exists
      try { await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaderboard', memberId)); } catch (e) { console.warn("Leaderboard entry not found for member:", memberId); }
    } catch (err) {
      console.error("Delete member error:", err);
    }
  };

  const deleteSharedSession = async (sessionId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'shared_schedule', sessionId));
    } catch (err) {
      console.error("Delete shared session error:", err);
    }
  };

  const addMasterItem = async () => {
      if (!newDbItem.trim()) return;
      const userMasterRef = doc(db, 'artifacts', appId, 'public', 'data', 'master_settings', user.uid);
      await setDoc(userMasterRef, {
        [editingDbCategory]: arrayUnion(newDbItem.trim())
      }, { merge: true });
      setNewDbItem('');
  };

  const removeMasterItem = async (item) => {
      const userMasterRef = doc(db, 'artifacts', appId, 'public', 'data', 'master_settings', user.uid);
      await setDoc(userMasterRef, {
        [editingDbCategory]: arrayRemove(item)
      }, { merge: true });
  };

  // --- COURT BOOKING ACTIONS ---
  const bookCourtSlot = async (court, time) => {
    if (!user) return;
    const sport = selectedSport;
    const fee = courtFees[sport] || SPORT_CONFIG[sport]?.defaultFee || 100;
    const duration = SPORT_CONFIG[sport]?.sessionMinutes || 45;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'court_bookings'), {
      court, date: bookingDate, time, duration, sport, fee,
      bookedBy: user.uid, playerName: profile?.name || 'Unknown',
      createdAt: Date.now()
    });
  };

  const cancelBooking = async (bookingId) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'court_bookings', bookingId));
    } catch (err) {
      console.error("Cancel booking error:", err);
    }
  };

  const getBookedSlots = (court, date) => {
    return courtBookings.filter(b => b.court === court && b.date === date);
  };

  const getAvailableSlots = (court, date, sport) => {
    const allSlots = generateTimeSlots(sport);
    const booked = getBookedSlots(court, date).map(b => b.time);
    return allSlots.filter(s => !booked.includes(s));
  };

  // --- MATCH RECORDING ACTIONS ---
  const addMatchGame = () => {
    setNewMatch({ ...newMatch, games: [...newMatch.games, { p1: '', p2: '', comment: '' }] });
  };

  const updateMatchGame = (index, field, value) => {
    const updatedGames = [...newMatch.games];
    updatedGames[index] = { ...updatedGames[index], [field]: value };
    setNewMatch({ ...newMatch, games: updatedGames });
  };

  const removeMatchGame = (index) => {
    const updatedGames = newMatch.games.filter((_, i) => i !== index);
    setNewMatch({ ...newMatch, games: updatedGames.length ? updatedGames : [{ p1: '', p2: '', comment: '' }] });
  };

  const saveMatch = async () => {
    if (!user || !newMatch.player1Name.trim() || !newMatch.player2Name.trim()) return;
    const games = newMatch.games.map(g => ({ p1: parseInt(g.p1) || 0, p2: parseInt(g.p2) || 0, comment: g.comment }));
    const p1Wins = games.filter(g => g.p1 > g.p2).length;
    const p2Wins = games.filter(g => g.p2 > g.p1).length;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'matches'), {
      ...newMatch, games, date: selectedDate,
      winner: p1Wins > p2Wins ? newMatch.player1Name : (p2Wins > p1Wins ? newMatch.player2Name : 'Draw'),
      recordedBy: user.uid, createdAt: Date.now()
    });
    setNewMatch({ player1Name: '', player2Name: '', sport: 'Squash', games: [{ p1: '', p2: '', comment: '' }], comments: '' });
    setAddingNewPlayer1(false);
    setAddingNewPlayer2(false);
    setSubView('menu');
  };

  const deleteMatch = async (matchId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'matches', matchId));
    } catch (err) {
      console.error("Delete match error:", err);
    }
  };

  // --- SUBSCRIPTION ACTIONS ---
  const addSubscription = async () => {
    if (!user || !newSubscription.playerName.trim() || !newSubscription.amount) return;
    await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'subscriptions'), {
      ...newSubscription, amount: parseFloat(newSubscription.amount),
      startDate: new Date().toISOString().split('T')[0],
      status: 'active', createdBy: user.uid, createdAt: Date.now()
    });
    setNewSubscription({ playerName: '', plan: 'Monthly Basic', amount: '', sport: 'Squash' });
    setAddingNewSubPlayer(false);
    setSubView('menu');
  };

  const deleteSubscription = async (subId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'subscriptions', subId));
    } catch (err) {
      console.error("Delete subscription error:", err);
    }
  };

  // --- DELETE SCHEDULE HELPER ---
  const deleteScheduleItem = async (itemId) => {
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'schedule', itemId));
    } catch (err) {
      console.error("Delete schedule error:", err);
    }
  };
  const saveCourtFees = async () => {
    if (!user) return;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'court_fees'), courtFees);
  };

  // --- ACADEMY SETTINGS (Admin) ---
  const saveAcademySettings = async () => {
    if (!user) return;
    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'academy'), academySettings);
  };

  // --- PLAYER COMPARISON HELPERS ---
  const getPlayersNearNextGroup = () => {
    if (!leaderboard) return [];
    return leaderboard.filter(p => {
      const age = calculateAge(p.dob);
      if (age == null) return false;
      const currentGroup = getAgeGroup(age);
      const nextGroup = getNextAgeGroup(currentGroup);
      if (!nextGroup || nextGroup === 'Senior') return false;
      // Player is within 1 year of next age group boundary
      const groupAge = parseInt(nextGroup.replace('U', ''));
      return !isNaN(groupAge) && (groupAge - age) <= 1;
    });
  };

  // --- SMART CAMERA & AI TRACKING ---
  const toggleCamera = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        videoRef.current.srcObject = stream;
        
        videoRef.current.onloadedmetadata = () => {
            videoRef.current.play();
            setIsRecording(true);
            
            if (landmarker) {
                let lastVideoTime = -1;
                const analyzeFrame = () => {
                    if (videoRef.current && videoRef.current.currentTime!== lastVideoTime) {
                        lastVideoTime = videoRef.current.currentTime;
                        
                        const result = landmarker.detectForVideo(videoRef.current, performance.now());
                        
                        if (result.landmarks && result.landmarks.length > 0) {
                            const body = result.landmarks; 
                            console.log("AI Edge Tracking -> Right Arm (X,Y,Z):", body[1], body[2], body[3]);
                        }
                    }
                    animationRef.current = requestAnimationFrame(analyzeFrame);
                };
                analyzeFrame();
            }
        };
      } catch (e) { console.error(e); }
    } else {
      videoRef.current.srcObject?.getTracks().forEach(t => t.stop());
      setIsRecording(false);
      
      if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
      }
    }
  };

  const getMonthDays = () => Array.from({length: 14}).map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() + i - 3);
      return { full: d.toISOString().split('T')[0], dayName: d.toLocaleDateString(lang, { weekday: 'short' }), dateNum: d.getDate() };
  });

  // --- UI COMPONENTS ---

  // Helper: get all player names from leaderboard and members
  const getPlayerNames = () => {
    const fromLeaderboard = (leaderboard || []).map(p => p.name).filter(Boolean);
    const fromMembers = members.filter(m => m.memberRole === 'player').map(m => m.name).filter(Boolean);
    return [...new Set([...fromLeaderboard, ...fromMembers])];
  };

  // Helper: get all coach names from members
  const getCoachNames = () => {
    return members.filter(m => m.memberRole === 'coach').map(m => m.name).filter(Boolean);
  };

  // Helper: get academy sports (for filtering)
  const getAcademySports = () => {
    return academySettings.academySports && academySettings.academySports.length > 0
      ? academySettings.academySports
      : [academySettings.primarySport || 'Squash'];
  };

  // Helper: filter matches by academy sports
  const getFilteredMatches = () => {
    const sports = getAcademySports();
    return matches.filter(m => sports.includes(m.sport));
  };

  const NavBtn = ({ icon: Icon, tab, label }) => (
    <button onClick={() => { setActiveTab(tab); setSubView('menu'); }} className={`flex flex-col items-center gap-1 transition-all ${activeTab === tab? 'text-blue-500 scale-110 font-black' : 'text-slate-500'}`}>
      <Icon size={22} />
      <span className="text-[8px] uppercase tracking-widest">{label}</span>
    </button>
  );

  const Select = ({ label, value, options, onChange }) => (
    <div className="space-y-1">
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none appearance-none focus:border-blue-500 transition-all">
          {options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
        <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
      </div>
    </div>
  );

  if (authError) {
      return (
          <div className="min-h-screen bg-[#050508] text-white p-6 flex flex-col justify-center items-center text-center">
              <Shield size={64} className="text-red-500 mb-6" />
              <h2 className="text-2xl font-black uppercase tracking-tighter mb-2">Authentication Blocked</h2>
              <p className="text-sm text-slate-400">Firebase is rejecting the login. Please check your Firebase Console settings.</p>
          </div>
      );
  }

  // --- SHOW LOADING WHILE AUTH STATE IS BEING DETERMINED ---
  if (authLoading) {
      return <div className="min-h-screen bg-[#050508] flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  // --- SHOW LOGIN / SIGNUP PAGE WHEN NOT AUTHENTICATED ---
  if (!user) {
      return <AuthPage lang={lang} />;
  }

  if (!isProfileLoaded ||!masterData) {
      return <div className="min-h-screen bg-[#050508] flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  // --- ONBOARDING SCREEN (RBAC Role Selection) ---
  if (!profile) {
      return (
          <div className="min-h-screen text-white p-6 flex flex-col justify-center max-w-md mx-auto relative overflow-hidden" style={{ backgroundColor: currentTheme.bg }}>
              <Zap size={200} className="absolute -top-10 -right-10 text-blue-600/10 -rotate-12" />
              <div className="relative z-10 space-y-8 animate-in slide-in-from-bottom-8">
                  <div className="text-center">
                      {academySettings.logoUrl && <img src={academySettings.logoUrl} alt="Logo" className="w-16 h-16 rounded-2xl mx-auto mb-4 object-cover" />}
                      <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none mb-2">{academySettings.academyName || 'Elite OS'}</h1>
                      <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">Racket Sports Academy</p>
                  </div>
                  <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Identity Registration</label>
                      <input type="text" placeholder="Enter Full Name" value={onboardName} onChange={e => setOnboardName(e.target.value)} className="w-full bg-slate-900 border border-white/10 p-5 rounded-2xl font-bold text-lg outline-none focus:border-blue-500 transition-colors" />
                  </div>
                  <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Select Roles (one or more)</label>
                      {APP_ROLES.map(r => {
                          const IconComponent = r.icon;
                          const isSelected = onboardRoles.includes(r.id);
                          return (
                              <button key={r.id} onClick={() => toggleOnboardRole(r.id)} className={`w-full p-4 rounded-2xl border transition-all flex items-center gap-4 ${isSelected ? `bg-slate-900 border-${r.bg.split('-')[4]}-500 shadow-xl shadow-${r.bg.split('-')[4]}-500/20` : 'bg-slate-950 border-white/5 text-slate-500 hover:bg-slate-900'}`}>
                                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isSelected ? r.bg + ' text-white' : 'bg-slate-800'}`}>
                                      <IconComponent size={20} />
                                  </div>
                                  <div className="text-left flex-1">
                                      <h3 className={`font-black uppercase tracking-wide ${isSelected ? r.color : 'text-slate-300'}`}>{r.title}</h3>
                                      <p className="text-[9px] uppercase tracking-widest font-bold mt-1 opacity-70">{r.desc}</p>
                                  </div>
                                  {isSelected && <CheckCircle2 className={r.color} />}
                              </button>
                          );
                      })}
                  </div>
                  <button onClick={saveProfileSetup} disabled={!onboardName.trim() || onboardRoles.length === 0} className="w-full py-5 bg-white text-black rounded-[2.5rem] font-black uppercase text-sm tracking-widest shadow-2xl disabled:opacity-50 transition-all active:scale-95 mt-4">
                      Initialize System
                  </button>
              </div>
          </div>
      );
  }

  // Multi-role support: determine active role from profile
  const userRoles = profile.roles || [profile.role];
  const effectiveRole = activeRole && userRoles.includes(activeRole) ? activeRole : userRoles[0];
  const isPlayer = effectiveRole === 'player';
  const isCoach = effectiveRole === 'coach';
  const isManager = effectiveRole === 'manager' || effectiveRole === 'admin';
  const isAdmin = effectiveRole === 'admin' || userRoles.includes('admin');
  const currentRole = APP_ROLES.find(r => r.id === effectiveRole) || APP_ROLES[0];
  const HeaderIcon = currentRole.icon;

  return (
    <div className={`flex flex-col min-h-screen ${currentTheme.text} font-sans ${isRTL? 'text-right' : 'text-left'}`} dir={isRTL? 'rtl' : 'ltr'} style={{ backgroundColor: currentTheme.bg }}>
      
      <header className={`p-6 ${currentTheme.card}/40 backdrop-blur-xl border-b ${currentTheme.border} sticky top-0 z-50 flex justify-between items-center`}>
        <div className="flex items-center gap-3">
          {academySettings.logoUrl ? (
            <img src={academySettings.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover shadow-lg" />
          ) : (
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${currentRole.bg}`}>
                <HeaderIcon size={20} className="text-white" />
            </div>
          )}
          <div>
            <h1 className="text-lg font-black italic tracking-tighter uppercase leading-none">{academySettings.academyName || t('academy')}</h1>
            <p className="text-[9px] font-bold text-slate-400 tracking-widest uppercase mt-1">{currentRole.title}{userRoles.length > 1 ? ` +${userRoles.length - 1}` : ''}</p>
          </div>
        </div>
        <div className="flex gap-2">
            <button onClick={() => setLang(lang === 'en'? 'ar' : 'en')} className="px-3 py-2 bg-slate-800 text-white border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors active:scale-95">
                {lang === 'en'? 'عربي' : 'EN'}
            </button>
            {userRoles.length > 1 && (
              <select 
                value={effectiveRole} 
                onChange={e => setActiveRole(e.target.value)} 
                className="px-2 py-2 bg-slate-800 text-white border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest outline-none"
              >
                {userRoles.map(r => <option key={r} value={r}>{APP_ROLES.find(ar => ar.id === r)?.title || r}</option>)}
              </select>
            )}
            {userRoles.length <= 1 && (
              <button onClick={resetRole} className="px-3 py-2 bg-orange-500/10 text-orange-500 border border-orange-500/30 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                  {t('switchRole')}
              </button>
            )}
            <button onClick={handleSignOut} className="px-3 py-2 bg-red-500/10 text-red-500 border border-red-500/30 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <LogOut size={12}/>
            </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-32">
        
        {activeTab === 'hub' && (
          <div className="p-6 space-y-6 animate-in fade-in">
            {isPlayer && (
              <div className="p-8 bg-gradient-to-br from-blue-600 to-indigo-900 rounded-[3rem] shadow-2xl relative overflow-hidden">
                 <div className="absolute -right-4 -bottom-4 opacity-10"><BatteryMedium size={140} /></div>
                 <div className="flex justify-between items-start">
                    <div><p className="text-[10px] font-black uppercase text-white/50 mb-1">{t('readiness')}</p><h2 className="text-5xl font-black italic mb-2 tracking-tighter">91%</h2></div>
                    <div className="text-end"><p className="text-[10px] font-black uppercase text-white/50 mb-1">{t('strengthPts')}</p><h2 className="text-2xl font-black italic text-blue-300">{profile.sp || 0}</h2></div>
                 </div>
              </div>
            )}

            {isCoach && (
              <div className="p-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-[3rem] shadow-2xl relative overflow-hidden">
                 <div className="absolute -right-4 -bottom-4 opacity-10"><Activity size={140} /></div>
                 <div><p className="text-[10px] font-black uppercase text-white/50 mb-1">Active Athletes</p><h2 className="text-5xl font-black italic mb-2 tracking-tighter">{members.filter(m => m.memberRole === 'player').length || (leaderboard || []).length}</h2></div>
                 <p className="text-xs font-bold text-white mt-4">{(schedule || []).filter(s => s.date === new Date().toISOString().split('T')[0]).length} sessions today.</p>
              </div>
            )}

            {isManager && (
              <div className="p-8 bg-gradient-to-br from-emerald-500 to-teal-700 rounded-[3rem] shadow-2xl relative overflow-hidden">
                 <div className="absolute -right-4 -bottom-4 opacity-10"><Briefcase size={140} /></div>
                 <div><p className="text-[10px] font-black uppercase text-white/50 mb-1">Academy MRR</p><h2 className="text-5xl font-black italic mb-2 tracking-tighter">{subscriptions.filter(s => s.status === 'active').reduce((sum, s) => sum + (s.amount || 0), 0)}</h2></div>
                 <div className="flex gap-4 mt-6">
                    <div><p className="text-[10px] font-bold text-emerald-200 uppercase">Players</p><p className="text-xl font-black">{members.filter(m => m.memberRole === 'player').length || (leaderboard || []).length}</p></div>
                    <div><p className="text-[10px] font-bold text-emerald-200 uppercase">Coaches</p><p className="text-xl font-black">{members.filter(m => m.memberRole === 'coach').length}</p></div>
                 </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => { setActiveTab('schedule'); }} className="p-6 bg-slate-900 border border-white/5 rounded-[2.5rem] flex flex-col items-center gap-3 active:scale-95 transition-all">
                <Calendar className="text-slate-400" /><span className="text-[10px] font-black uppercase tracking-widest">{t('schedule')}</span>
              </button>
              <button onClick={() => { setActiveTab('stats'); }} className="p-6 bg-slate-900 border border-white/5 rounded-[2.5rem] flex flex-col items-center gap-3 active:scale-95 transition-all">
                <Trophy className="text-yellow-500" /><span className="text-[10px] font-black uppercase tracking-widest">{t('rankings')}</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <div className="p-6 space-y-6">
            {subView === 'menu' && (
              <div className="space-y-4 animate-in fade-in">
                 <div className="flex items-center gap-4 mb-8">
                    <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-3xl font-black italic shadow-2xl ${currentRole.bg}`}>{profile.name}</div>
                    <div>
                      <h2 className="text-2xl font-black italic uppercase leading-none">{profile.name}</h2>
                      <p className="text-[10px] font-bold text-slate-500 uppercase mt-2 tracking-widest">{profile.academy} • {profile.role}</p>
                    </div>
                 </div>

                 {isPlayer && (
                   <>
                     <button onClick={() => setSubView('bio')} className="w-full p-6 bg-slate-900 rounded-[2rem] flex justify-between items-center border border-white/5">
                       <div className="flex items-center gap-4"><User className="text-blue-500" /><span className="text-sm font-black uppercase">Biometrics</span></div>
                       <ChevronRight size={18} className="text-slate-700" />
                     </button>
                     <button onClick={() => setSubView('gear')} className="w-full p-6 bg-slate-900 rounded-[2rem] flex justify-between items-center border border-white/5">
                       <div className="flex items-center gap-4"><Zap className="text-teal-500" /><span className="text-sm font-black uppercase">Equipment</span></div>
                       <ChevronRight size={18} className="text-slate-700" />
                     </button>
                   </>
                 )}
              </div>
            )}

            {subView === 'bio' && isPlayer && (
              <div className="space-y-4 animate-in slide-in-from-bottom-4">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black mb-2"><ChevronLeft size={16} /> Back</button>
                <div className="space-y-4 p-2">
                   <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">Name</label><input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold outline-none" /></div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">DOB</label><input type="date" value={profile.dob} onChange={e => setProfile({...profile, dob: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                      <Select label="Category" value={profile.category} options={masterData.categories} onChange={(v) => setProfile({...profile, category: v})} />
                   </div>
                   <Select label="Sport" value={profile.sport || 'Squash'} options={masterData.sports} onChange={(v) => setProfile({...profile, sport: v})} />
                   {profile.dob && (
                     <div className="p-4 bg-slate-900 rounded-2xl border border-white/5">
                       <div className="flex justify-between items-center">
                         <div>
                           <p className="text-[9px] uppercase font-black text-slate-500">Category</p>
                           <p className="text-lg font-black text-blue-500">{getAgeGroup(calculateAge(profile.dob))}</p>
                         </div>
                         <div className="text-end">
                           <p className="text-[9px] uppercase font-black text-slate-500">Age</p>
                           <p className="text-lg font-black">{calculateAge(profile.dob)} yrs</p>
                         </div>
                       </div>
                       {getNextAgeGroup(getAgeGroup(calculateAge(profile.dob))) && (
                         <p className="text-[9px] uppercase font-bold text-orange-400 mt-2">
                           Next category: {getNextAgeGroup(getAgeGroup(calculateAge(profile.dob)))}
                         </p>
                       )}
                     </div>
                   )}

                   <div className="space-y-3">
                     <label className="text-[9px] uppercase font-black text-slate-500 block">Skills Assessment</label>
                     {['forehand', 'backhand', 'serve', 'volley', 'fitness', 'tactics'].map(skill => (
                       <div key={skill} className="flex items-center gap-3">
                         <span className="text-[10px] uppercase font-black text-slate-400 w-20">{skill}</span>
                         <input type="range" min="0" max="100" value={profile.skills?.[skill] || 50} onChange={e => setProfile({...profile, skills: {...(profile.skills || {}), [skill]: parseInt(e.target.value)}})} className="flex-1 accent-blue-600" />
                         <span className="text-xs font-black text-blue-500 w-8 text-end">{profile.skills?.[skill] || 50}</span>
                       </div>
                     ))}
                   </div>

                   <button onClick={() => savePrivateData('profile', profile)} className="w-full py-5 bg-blue-600 rounded-[2.5rem] font-black uppercase text-xs tracking-widest mt-4 shadow-xl shadow-blue-500/20">Save to Cloud</button>
                </div>
              </div>
            )}

            {subView === 'gear' && isPlayer && (
              <div className="space-y-4 animate-in slide-in-from-bottom-4">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black mb-2"><ChevronLeft size={16} /> Back</button>
                <div className="space-y-4 p-2">
                  <Select label="Racket" value={equipment.racket} options={masterData.rackets} onChange={v => setEquipment({...equipment, racket: v})} />
                  <Select label="String" value={equipment.string} options={masterData.strings} onChange={v => setEquipment({...equipment, string: v})} />
                  <Select label="Shoes" value={equipment.shoes} options={masterData.shoes} onChange={v => setEquipment({...equipment, shoes: v})} />
                  <div className="grid grid-cols-2 gap-4">
                     <Select label="Ball" value={equipment.ball} options={masterData.balls} onChange={v => setEquipment({...equipment, ball: v})} />
                     <div className="space-y-1"><label className="text-[10px] uppercase font-black text-slate-500 block">Court Temp</label><input type="number" value={equipment.temp} onChange={e => setEquipment({...equipment, temp: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                  </div>
                  <button onClick={() => savePrivateData('equipment', equipment)} className="w-full py-5 bg-teal-600 rounded-[2.5rem] font-black uppercase text-xs tracking-widest mt-4 shadow-xl shadow-teal-500/20">Save to Cloud</button>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            {subView === 'menu' && (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter">Agenda</h2>
                  {(isPlayer || isCoach || isManager) && (
                    <button onClick={() => setSubView('add')} className="p-3 bg-blue-600 rounded-2xl shadow-lg"><PlusCircle size={20} /></button>
                  )}
                </div>
                
                <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
                  {getMonthDays().map(d => (
                    <button key={d.full} onClick={() => setSelectedDate(d.full)} className={`flex-shrink-0 w-14 py-4 rounded-2xl flex flex-col items-center gap-1 border transition-all ${selectedDate === d.full? 'bg-blue-600 border-blue-400 shadow-lg' : 'bg-slate-900 border-white/5 text-slate-500'}`}>
                      <span className="text-[8px] font-black uppercase">{d.dayName}</span>
                      <span className="text-lg font-black italic">{d.dateNum}</span>
                    </button>
                  ))}
                </div>

                {/* Personal schedule items */}
                <div className="space-y-4">
                   {(schedule || []).filter(s => s.date === selectedDate).length === 0 && (sharedSchedule || []).filter(s => s.date === selectedDate).length === 0 && <p className="text-xs text-center text-slate-600 py-6 uppercase font-bold tracking-widest border border-dashed border-white/10 rounded-3xl">No sessions found</p>}
                   {(schedule || []).filter(s => s.date === selectedDate).map(item => (
                     <div key={item.id} className="p-5 bg-slate-900 rounded-[2rem] border border-white/5 flex items-center justify-between">
                        <div className="flex gap-4 items-center">
                          <div className="text-center w-12 border-e border-white/5 pe-4">
                            <p className="text-xs font-black text-blue-500 italic">{item.time}</p>
                          </div>
                          <div>
                            <p className="text-sm font-black uppercase tracking-tight flex items-center gap-2">
                              {item.drill}
                              {item.isGroup && <span className="text-[8px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">GROUP</span>}
                            </p>
                            <p className="text-[9px] text-slate-500 uppercase font-bold">{item.duration} Mins • {item.sport || 'Squash'}</p>
                          </div>
                        </div>
                        {(isPlayer || isCoach || isManager) && (
                            <button onClick={() => deleteScheduleItem(item.id)} className="p-2 text-slate-700 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                        )}
                     </div>
                   ))}
                   {/* Shared schedule items (from manager/admin) */}
                   {(sharedSchedule || []).filter(s => s.date === selectedDate).map(item => (
                     <div key={item.id} className="p-5 bg-slate-900 rounded-[2rem] border border-emerald-500/20 flex items-center justify-between">
                        <div className="flex gap-4 items-center">
                          <div className="text-center w-12 border-e border-white/5 pe-4">
                            <p className="text-xs font-black text-emerald-500 italic">{item.time}</p>
                          </div>
                          <div>
                            <p className="text-sm font-black uppercase tracking-tight flex items-center gap-2">
                              {item.drill}
                              {item.isGroup && <span className="text-[8px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full font-bold">GROUP</span>}
                              <span className="text-[8px] bg-emerald-600/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold">SCHEDULED</span>
                            </p>
                            <p className="text-[9px] text-slate-500 uppercase font-bold">{item.duration} Mins • {item.sport || 'Squash'}</p>
                            {item.coachName && <p className="text-[9px] text-orange-400 font-bold">Coach: {item.coachName}</p>}
                            {item.playerName && <p className="text-[9px] text-blue-400 font-bold">Player: {item.playerName}</p>}
                          </div>
                        </div>
                        {(isManager || isAdmin) && (
                            <button onClick={() => deleteSharedSession(item.id)} className="p-2 text-slate-700 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                        )}
                     </div>
                   ))}
                </div>
              </>
            )}

            {subView === 'add' && (
              <div className="space-y-6">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black"><ChevronLeft size={16} /> Back</button>
                <h3 className="text-2xl font-black italic uppercase">Add Session</h3>
                <div className="space-y-4">
                   <Select label="Sport" value={newSession.sport || 'Squash'} options={masterData.sports} onChange={(v) => setNewSession({...newSession, sport: v, duration: String(SPORT_CONFIG[v]?.sessionMinutes || 60)})} />
                   <Select label="Select Drill" value={newSession.drill} options={masterData.drills} onChange={(v) => setNewSession({...newSession, drill: v})} />
                   {(isManager || isAdmin) && (
                     <>
                       <Select label="Coach" value={newSession.coachName} options={['', ...getCoachNames()]} onChange={(v) => setNewSession({...newSession, coachName: v})} />
                       <Select label="Player" value={newSession.playerName} options={['', ...getPlayerNames()]} onChange={(v) => setNewSession({...newSession, playerName: v})} />
                     </>
                   )}
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 uppercase block px-1">Time</label><input type="time" value={newSession.time} onChange={(e) => setNewSession({...newSession, time: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 uppercase block px-1">Duration (min)</label><input type="number" value={newSession.duration} onChange={(e) => setNewSession({...newSession, duration: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                   </div>
                   <div className="flex items-center gap-3 p-4 bg-slate-900 rounded-2xl border border-white/5">
                     <input type="checkbox" id="isGroup" checked={newSession.isGroup || false} onChange={e => setNewSession({...newSession, isGroup: e.target.checked})} className="w-5 h-5 accent-blue-600 rounded" />
                     <label htmlFor="isGroup" className="text-sm font-black uppercase flex items-center gap-2"><UserPlus size={16} className="text-blue-500" /> {t('groupTraining')}</label>
                   </div>
                   <button onClick={addScheduleToCloud} className="w-full py-5 bg-blue-600 rounded-[2.5rem] font-black uppercase text-xs tracking-widest mt-4 shadow-xl shadow-blue-500/20">Save Event</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: SMART COURT (AI Upgraded) */}
        {activeTab === 'court' && (
          <div className="p-4 h-[calc(100vh-220px)] flex flex-col">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-4 text-white text-center">AI Swing Tracker</h2>
            <div className="flex-1 relative bg-slate-900 rounded-[4rem] overflow-hidden border border-white/5 shadow-2xl">
               
               <video 
                 ref={videoRef} 
                 autoPlay
                 playsInline 
                 muted 
                 className={`absolute inset-0 w-full h-full object-cover transition-all ${isRecording? 'opacity-100' : 'opacity-20 grayscale'}`} 
               />
               
               <div className="absolute inset-0 p-10 flex flex-col justify-between z-20 pointer-events-none">
                  <div className="flex justify-between items-start">
                    <div className="p-5 bg-black/60 backdrop-blur-md rounded-3xl border border-white/10">
                      <p className="text-[10px] font-black text-blue-500 uppercase mb-1 tracking-widest">
                        {isRecording? 'Edge Tracking Active' : (landmarker? 'Model Ready' : 'Loading AI...')}
                      </p>
                      <p className="text-3xl font-mono font-black italic tracking-tighter leading-none">{Math.floor(timer/60).toString().padStart(2,'0')}:{(timer%60).toString().padStart(2,'0')}</p>
                    </div>
                  </div>
                  <div className="flex justify-center pointer-events-auto">
                    <button 
                       onClick={toggleCamera} 
                       disabled={!landmarker &&!isRecording}
                       className={`w-24 h-24 rounded-full border-[10px] border-black shadow-2xl transition-all active:scale-95 disabled:opacity-50 ${isRecording? 'bg-white' : 'bg-blue-600 animate-pulse shadow-blue-500/50'}`}>
                      {isRecording? <Square fill="black" size={28} /> : <Play fill="white" size={28} className={isRTL? 'me-1' : 'ms-1'} />}
                    </button>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* TAB: AI NUTRITION SCANNER */}
        {activeTab === 'nutrition' && isPlayer && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-4 flex items-center gap-3">
              <Utensils className="text-green-500" /> {t('diet')}
            </h2>
            <div className="bg-slate-900 p-8 rounded-[3rem] border border-white/5 shadow-2xl text-center">
               <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <CameraIcon size={32} className="text-slate-400" />
               </div>
               <h3 className="text-lg font-black uppercase mb-2">{t('scanMeal')}</h3>
               <p className="text-xs text-slate-400 font-bold mb-8">Upload a photo of your meal. The AI will analyze the macros and award you Strength Points.</p>
               
               <label className="w-full block py-5 bg-green-600 text-white rounded-[2.5rem] font-black uppercase text-sm tracking-widest cursor-pointer active:scale-95 transition-all shadow-xl shadow-green-500/20">
                 {t('takePhoto')}
                 <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => {
                    console.log("Image selected for AI processing:", e.target.files);
                    alert("Ready for Backend Integration!");
                 }} />
               </label>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
             <div className="flex gap-2 mb-4">
               <button onClick={() => setSubView('menu')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${subView === 'menu' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-500 border border-white/5'}`}>{t('rankings')}</button>
               <button onClick={() => setSubView('compare')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${subView === 'compare' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-500 border border-white/5'}`}>{t('compare')}</button>
               <button onClick={() => setSubView('categories')} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${subView === 'categories' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-500 border border-white/5'}`}>{t('categories')}</button>
             </div>

             {subView === 'menu' && (
               <>
                 <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-4">Academy Ranking</h2>
                 <div className="bg-slate-900 rounded-[3rem] border border-white/5 overflow-hidden">
                    {(leaderboard || []).map((p, i) => (
                      <div key={p.id} className={`p-6 flex items-center justify-between border-b border-white/5 ${p.id === user?.uid? 'bg-blue-600/10' : ''}`}>
                        <div className="flex items-center gap-4">
                          <span className={`text-sm font-black italic w-6 ${i < 3? 'text-yellow-500' : 'text-slate-700'}`}>#{i+1}</span>
                          <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-black text-xs uppercase border border-white/10">{(p.name || '?')[0]}</div>
                          <div>
                            <p className="text-sm font-bold uppercase">{p.name}</p>
                            <p className="text-[8px] font-black text-blue-500 tracking-[0.2em] uppercase">{p.rank}</p>
                          </div>
                        </div>
                        <div className="text-end">
                           <p className="text-sm font-black italic text-white">{p.sp}</p>
                           <p className="text-[8px] font-bold text-slate-600 uppercase">Points</p>
                        </div>
                      </div>
                    ))}
                    {(!leaderboard || leaderboard.length === 0) && <p className="text-center p-6 text-xs font-bold text-slate-500 uppercase tracking-widest">No players ranked</p>}
                 </div>
               </>
             )}

             {subView === 'compare' && (
               <div className="space-y-6">
                 <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><BarChart3 size={24} className="text-purple-500" /> {t('compare')}</h2>
                 <div className="grid grid-cols-2 gap-4">
                   <Select label="Player 1" value={comparePlayer1} options={['', ...(leaderboard || []).map(p => p.name)]} onChange={setComparePlayer1} />
                   <Select label="Player 2" value={comparePlayer2} options={['', ...(leaderboard || []).map(p => p.name)]} onChange={setComparePlayer2} />
                 </div>
                 {comparePlayer1 && comparePlayer2 && (
                   <div className="bg-slate-900 rounded-[2rem] border border-white/5 p-5 space-y-4">
                     <div className="flex justify-between text-center">
                       <div><p className="text-sm font-black uppercase">{comparePlayer1}</p></div>
                       <p className="text-[10px] font-black text-slate-500 uppercase self-center">VS</p>
                       <div><p className="text-sm font-black uppercase">{comparePlayer2}</p></div>
                     </div>
                     {(() => {
                       const p1 = (leaderboard || []).find(p => p.name === comparePlayer1);
                       const p2 = (leaderboard || []).find(p => p.name === comparePlayer2);
                       return (
                         <div className="space-y-3">
                           <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                             <span className="text-xs font-black text-blue-500">{p1?.sp || 0}</span>
                             <span className="text-[10px] font-black text-slate-500 uppercase">Strength Pts</span>
                             <span className="text-xs font-black text-orange-500">{p2?.sp || 0}</span>
                           </div>
                           {['forehand', 'backhand', 'serve', 'volley', 'fitness', 'tactics'].map(skill => (
                             <div key={skill} className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                               <span className="text-xs font-black text-blue-500">{p1?.skills?.[skill] || '-'}</span>
                               <span className="text-[10px] font-black text-slate-500 uppercase">{skill}</span>
                               <span className="text-xs font-black text-orange-500">{p2?.skills?.[skill] || '-'}</span>
                             </div>
                           ))}
                           <div className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                             <span className="text-xs font-black text-blue-500">{p1?.dob ? getAgeGroup(calculateAge(p1.dob)) : '-'}</span>
                             <span className="text-[10px] font-black text-slate-500 uppercase">Category</span>
                             <span className="text-xs font-black text-orange-500">{p2?.dob ? getAgeGroup(calculateAge(p2.dob)) : '-'}</span>
                           </div>
                         </div>
                       );
                     })()}
                   </div>
                 )}
                 {(!comparePlayer1 || !comparePlayer2) && (
                   <p className="text-xs text-center text-slate-600 py-6 uppercase font-bold tracking-widest border border-dashed border-white/10 rounded-3xl">Select two players to compare</p>
                 )}
               </div>
             )}

             {subView === 'categories' && (
               <div className="space-y-6">
                 <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><Award size={24} className="text-yellow-500" /> {t('categories')}</h2>
                 
                 {/* Players near next category */}
                 {(() => {
                   const nearNextGroup = getPlayersNearNextGroup();
                   return nearNextGroup.length > 0 && (
                     <div className="bg-orange-500/10 border border-orange-500/30 rounded-[2rem] p-5 space-y-3">
                       <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest">Players Near Next Category</p>
                       <p className="text-[9px] text-slate-400">These players should train with and match against their next category</p>
                       {nearNextGroup.map(p => (
                         <div key={p.id} className="flex justify-between items-center p-3 bg-slate-950/50 rounded-xl">
                           <div>
                             <p className="text-sm font-bold uppercase">{p.name}</p>
                             <p className="text-[9px] text-slate-500 font-bold">Age: {calculateAge(p.dob)} • Current: {getAgeGroup(calculateAge(p.dob))}</p>
                           </div>
                           <span className="text-[10px] font-black text-orange-400 bg-orange-500/20 px-3 py-1 rounded-full">→ {getNextAgeGroup(getAgeGroup(calculateAge(p.dob)))}</span>
                         </div>
                       ))}
                     </div>
                   );
                 })()}

                 {/* Group listings */}
                 {AGE_GROUP_ORDER.map(group => {
                   const playersInGroup = (leaderboard || []).filter(p => p.dob && getAgeGroup(calculateAge(p.dob)) === group);
                   if (playersInGroup.length === 0) return null;
                   return (
                     <div key={group} className="bg-slate-900 rounded-[2rem] border border-white/5 p-5 space-y-3">
                       <div className="flex justify-between items-center">
                         <h3 className="text-sm font-black uppercase tracking-wide text-yellow-500">{group}</h3>
                         <span className="text-[10px] font-black text-slate-500">{playersInGroup.length} players</span>
                       </div>
                       {playersInGroup.map(p => (
                         <div key={p.id} className="flex justify-between items-center p-3 bg-slate-950 rounded-xl">
                           <div>
                             <p className="text-sm font-bold">{p.name}</p>
                             <p className="text-[9px] text-slate-500 font-bold">Age: {calculateAge(p.dob)}</p>
                           </div>
                           <p className="text-xs font-black text-blue-500">{p.sp || 0} SP</p>
                         </div>
                       ))}
                     </div>
                   );
                 })}

                 {(!leaderboard || leaderboard.length === 0) && (
                   <p className="text-xs text-center text-slate-600 py-6 uppercase font-bold tracking-widest border border-dashed border-white/10 rounded-3xl">No player data available</p>
                 )}
               </div>
             )}
          </div>
        )}

        {activeTab === 'admin' && (isManager) && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><Database size={24} className="text-blue-500" /> Database Config</h2>
            
            <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-white/5 space-y-6">
               <Select label="Select Table (Collection)" value={editingDbCategory} options={Object.keys(masterData)} onChange={setEditingDbCategory} />
               
               <div className="space-y-2">
                 {(masterData[editingDbCategory] || []).map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-4 bg-slate-950 rounded-xl border border-white/5">
                        <span className="font-bold text-sm uppercase">{item}</span>
                        <button onClick={() => removeMasterItem(item)} className="text-slate-600 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                    </div>
                 ))}
                 {(!masterData[editingDbCategory] || masterData[editingDbCategory].length === 0) && <p className="text-xs text-center text-slate-600 py-4 uppercase font-bold tracking-widest">List is empty</p>}
               </div>

               <div className="pt-4 border-t border-white/10 space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Add New Item</label>
                  <div className="flex gap-2">
                    <input type="text" value={newDbItem} onChange={e => setNewDbItem(e.target.value)} placeholder={`E.g., New ${editingDbCategory.replace(/s$/, '')}`} className="flex-1 bg-slate-950 border border-white/10 p-4 rounded-xl font-bold outline-none focus:border-blue-500 transition-colors" />
                    <button onClick={addMasterItem} disabled={!newDbItem.trim()} className="px-6 bg-blue-600 text-white rounded-xl font-black disabled:opacity-50"><PlusCircle size={20}/></button>
                  </div>
               </div>

               {/* Court Fee Settings */}
               <div className="pt-4 border-t border-white/10 space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Court Rental Fees (per session)</label>
                  {(masterData.sports || []).map(sport => (
                    <div key={sport} className="flex items-center gap-3">
                      <span className="text-sm font-bold uppercase w-20">{sport}</span>
                      <span className="text-[9px] text-slate-500 font-bold w-16">{SPORT_CONFIG[sport]?.sessionMinutes || 45} min</span>
                      <input type="number" value={courtFees[sport] || ''} onChange={e => setCourtFees({...courtFees, [sport]: parseInt(e.target.value) || 0})} className="flex-1 bg-slate-950 border border-white/10 p-3 rounded-xl font-bold text-sm outline-none" placeholder="Fee" />
                    </div>
                  ))}
                  <button onClick={saveCourtFees} className="w-full py-3 bg-emerald-600 rounded-xl font-black uppercase text-xs tracking-widest">Save Fees</button>
               </div>
            </div>

            {/* Academy Settings (Admin Only) */}
            {isAdmin && (
            <div className={`${currentTheme.card} p-6 rounded-[2.5rem] border ${currentTheme.border} space-y-6`}>
               <h3 className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-3"><Shield size={20} className="text-red-500" /> {t('settings')}</h3>
               
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('academyName')}</label>
                 <input type="text" value={academySettings.academyName} onChange={e => setAcademySettings({...academySettings, academyName: e.target.value})} placeholder="Academy Name" className="w-full bg-slate-950 border border-white/10 p-4 rounded-xl font-bold text-sm outline-none focus:border-blue-500 transition-colors" />
               </div>

               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Academy Logo URL</label>
                 <input type="url" value={academySettings.logoUrl || ''} onChange={e => setAcademySettings({...academySettings, logoUrl: e.target.value})} placeholder="https://example.com/logo.png" className="w-full bg-slate-950 border border-white/10 p-4 rounded-xl font-bold text-sm outline-none focus:border-blue-500 transition-colors" />
                 {academySettings.logoUrl && (
                   <div className="mt-2 flex items-center gap-3">
                     <img src={academySettings.logoUrl} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-white/10" />
                     <span className="text-[9px] text-slate-500 font-bold uppercase">Logo Preview</span>
                   </div>
                 )}
               </div>

               <Select label={t('primarySport')} value={academySettings.primarySport} options={masterData.sports} onChange={v => setAcademySettings({...academySettings, primarySport: v})} />

               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('academySports')}</label>
                 <div className="flex flex-wrap gap-2">
                   {(masterData.sports || []).map(sport => {
                     const isSelected = (academySettings.academySports || []).includes(sport);
                     return (
                       <button key={sport} onClick={() => {
                         const current = academySettings.academySports || [];
                         const updated = isSelected ? current.filter(s => s !== sport) : [...current, sport];
                         setAcademySettings({...academySettings, academySports: updated.length > 0 ? updated : [sport]});
                       }} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border transition-all ${isSelected ? 'bg-blue-600 border-blue-400 text-white' : 'bg-slate-950 border-white/10 text-slate-500'}`}>
                         {sport}
                       </button>
                     );
                   })}
                 </div>
               </div>

               <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{t('theme')}</label>
                 <div className="grid grid-cols-2 gap-2">
                   {Object.values(THEMES).map(theme => (
                     <button key={theme.id} onClick={() => setAcademySettings({...academySettings, theme: theme.id})} 
                       className={`p-3 rounded-xl border text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all ${
                         academySettings.theme === theme.id 
                           ? '' 
                           : 'border-white/10 bg-slate-950 text-slate-500'
                       }`}
                       style={academySettings.theme === theme.id ? { borderColor: theme.accent, backgroundColor: theme.accent + '33', color: theme.accent } : {}}>
                       <div className="w-4 h-4 rounded-full" style={{ backgroundColor: theme.bg, border: '1px solid rgba(255,255,255,0.2)' }}></div>
                       {theme.name}
                     </button>
                   ))}
                 </div>
               </div>

               <button onClick={saveAcademySettings} className="w-full py-4 bg-red-600 rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-xl shadow-red-500/20">{t('saveSettings')}</button>
            </div>
            )}

            {/* Member Management (Manager/Admin) */}
            <div className={`${currentTheme.card} p-6 rounded-[2.5rem] border ${currentTheme.border} space-y-6`}>
               <h3 className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-3"><Users size={20} className="text-blue-500" /> {t('members')}</h3>
               
               {/* Add new member form */}
               <div className="space-y-3">
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Name</label>
                   <input type="text" value={newMember.name} onChange={e => setNewMember({...newMember, name: e.target.value})} placeholder="Full Name" className="w-full bg-slate-950 border border-white/10 p-4 rounded-xl font-bold text-sm outline-none focus:border-blue-500 transition-colors" />
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                   <Select label="Role" value={newMember.memberRole} options={['player', 'coach']} onChange={v => setNewMember({...newMember, memberRole: v})} />
                   <Select label="Sport" value={newMember.sport} options={masterData.sports} onChange={v => setNewMember({...newMember, sport: v})} />
                 </div>
                 {newMember.memberRole === 'player' && (
                   <Select label="Category" value={newMember.category} options={masterData.categories} onChange={v => setNewMember({...newMember, category: v})} />
                 )}
                 <button onClick={addMember} disabled={!newMember.name.trim()} className="w-full py-3 bg-blue-600 rounded-xl font-black uppercase text-xs tracking-widest disabled:opacity-50">{newMember.memberRole === 'player' ? t('addPlayer') : t('addCoach')}</button>
               </div>

               {/* Members list */}
               <div className="space-y-2">
                 {members.filter(m => m.memberRole === 'coach').length > 0 && (
                   <div>
                     <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-2">{t('coaches')}</p>
                     {members.filter(m => m.memberRole === 'coach').map(m => (
                       <div key={m.id} className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-white/5 mb-2">
                         <div>
                           <p className="text-sm font-bold uppercase">{m.name}</p>
                           <p className="text-[9px] text-slate-500 font-bold">{m.sport}</p>
                         </div>
                         {(isAdmin || isManager) && <button onClick={() => deleteMember(m.id)} className="text-slate-600 hover:text-red-500"><Trash2 size={14} /></button>}
                       </div>
                     ))}
                   </div>
                 )}
                 {members.filter(m => m.memberRole === 'player').length > 0 && (
                   <div>
                     <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">{t('players')}</p>
                     {members.filter(m => m.memberRole === 'player').map(m => (
                       <div key={m.id} className="flex justify-between items-center p-3 bg-slate-950 rounded-xl border border-white/5 mb-2">
                         <div>
                           <p className="text-sm font-bold uppercase">{m.name}</p>
                           <p className="text-[9px] text-slate-500 font-bold">{m.sport} • {m.category}</p>
                         </div>
                         {(isAdmin || isManager) && <button onClick={() => deleteMember(m.id)} className="text-slate-600 hover:text-red-500"><Trash2 size={14} /></button>}
                       </div>
                     ))}
                   </div>
                 )}
                 {members.length === 0 && <p className="text-xs text-center text-slate-600 py-4 uppercase font-bold tracking-widest">No members added</p>}
               </div>
            </div>
          </div>
        )}

        {/* TAB: COURTS BOOKING & TIMETABLE */}
        {activeTab === 'courts' && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            {subView === 'menu' && (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><MapPin size={24} className="text-emerald-500" /> {t('courts')}</h2>
                  <button onClick={() => setSubView('book')} className="p-3 bg-emerald-600 rounded-2xl shadow-lg"><PlusCircle size={20} /></button>
                </div>

                <Select label="Sport" value={selectedSport} options={masterData.sports} onChange={setSelectedSport} />

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Date</label>
                  <input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" />
                </div>

                <div className="space-y-1 mb-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">
                    Session: {SPORT_CONFIG[selectedSport]?.sessionMinutes || 45} min • Fee: {courtFees[selectedSport] || SPORT_CONFIG[selectedSport]?.defaultFee || 100}
                  </p>
                </div>

                {/* Court Timetable */}
                {(masterData.courts || []).map(court => {
                  const available = getAvailableSlots(court, bookingDate, selectedSport);
                  const booked = getBookedSlots(court, bookingDate);
                  return (
                    <div key={court} className="bg-slate-900 rounded-[2rem] border border-white/5 p-5 space-y-3">
                      <h3 className="text-sm font-black uppercase tracking-wide flex items-center gap-2"><MapPin size={14} className="text-emerald-500" /> {court}</h3>
                      
                      {booked.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-[9px] uppercase font-black text-red-400 tracking-widest">Booked</p>
                          {booked.map(b => (
                            <div key={b.id} className="flex justify-between items-center p-3 bg-red-500/10 rounded-xl border border-red-500/20">
                              <div>
                                <p className="text-xs font-bold">{b.time} • {b.sport} • {b.playerName}</p>
                                <p className="text-[9px] text-slate-500">{b.duration}min — Fee: {b.fee}</p>
                              </div>
                              {(isManager || isAdmin || b.bookedBy === user?.uid) && (
                                <button onClick={() => cancelBooking(b.id)} className="text-red-400 hover:text-red-300"><Trash2 size={14} /></button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      <div>
                        <p className="text-[9px] uppercase font-black text-emerald-400 tracking-widest mb-2">{t('availableSlots')} ({available.length})</p>
                        {available.length === 0 && <p className="text-[9px] text-slate-600 font-bold">{t('noSlots')}</p>}
                        <div className="flex flex-wrap gap-2">
                          {available.slice(0, 8).map(slot => (
                            <button key={slot} onClick={() => bookCourtSlot(court, slot)} className="px-3 py-2 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-[10px] font-black hover:bg-emerald-600/40 transition-all">
                              {slot}
                            </button>
                          ))}
                          {available.length > 8 && <span className="px-3 py-2 text-[10px] text-slate-500 font-bold">+{available.length - 8} more</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {subView === 'book' && (
              <div className="space-y-6">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black"><ChevronLeft size={16} /> Back</button>
                <h3 className="text-2xl font-black italic uppercase">{t('bookCourt')}</h3>
                <Select label="Sport" value={selectedSport} options={masterData.sports} onChange={setSelectedSport} />
                <Select label="Court" value={selectedCourt || (masterData.courts?.[0] || '')} options={masterData.courts} onChange={setSelectedCourt} />
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase block px-1">Date</label>
                  <input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" />
                </div>
                <p className="text-[10px] font-black text-slate-500 uppercase px-1">
                  Session: {SPORT_CONFIG[selectedSport]?.sessionMinutes || 45} min • Fee: {courtFees[selectedSport] || SPORT_CONFIG[selectedSport]?.defaultFee || 100}
                </p>
                <div className="space-y-2">
                  <p className="text-[9px] uppercase font-black text-emerald-400 tracking-widest">{t('availableSlots')}</p>
                  <div className="flex flex-wrap gap-2">
                    {getAvailableSlots(selectedCourt || (masterData.courts?.[0] || ''), bookingDate, selectedSport).map(slot => (
                      <button key={slot} onClick={() => { bookCourtSlot(selectedCourt || masterData.courts?.[0] || '', slot); setSubView('menu'); }} className="px-4 py-3 bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-black hover:bg-emerald-600/40 transition-all">
                        <Clock size={12} className="inline mr-1" /> {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: MATCHES - Record & View */}
        {activeTab === 'matches' && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            {subView === 'menu' && (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><Target size={24} className="text-orange-500" /> {t('matches')}</h2>
                  <button onClick={() => setSubView('record')} className="p-3 bg-orange-600 rounded-2xl shadow-lg"><PlusCircle size={20} /></button>
                </div>

                <div className="space-y-4">
                  {getFilteredMatches().length === 0 && <p className="text-xs text-center text-slate-600 py-6 uppercase font-bold tracking-widest border border-dashed border-white/10 rounded-3xl">No matches recorded</p>}
                  {getFilteredMatches().map(match => (
                    <div key={match.id} className="bg-slate-900 rounded-[2rem] border border-white/5 p-5 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-black uppercase">{match.player1Name} vs {match.player2Name}</p>
                          <p className="text-[9px] text-slate-500 font-bold uppercase">{match.sport} • {match.date}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black px-3 py-1 rounded-full ${match.winner === 'Draw' ? 'bg-slate-700 text-slate-300' : 'bg-orange-500/20 text-orange-400'}`}>
                            {match.winner === 'Draw' ? 'DRAW' : `W: ${match.winner}`}
                          </span>
                          {(isManager || isAdmin || match.recordedBy === user?.uid) && (
                            <button onClick={() => deleteMatch(match.id)} className="text-slate-600 hover:text-red-500"><Trash2 size={14} /></button>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(match.games || []).map((g, i) => (
                          <div key={i} className="bg-slate-950 px-3 py-2 rounded-xl border border-white/5">
                            <p className="text-[10px] font-black text-slate-400">Game {i + 1}</p>
                            <p className="text-sm font-black">{g.p1} - {g.p2}</p>
                            {g.comment && <p className="text-[8px] text-slate-500 italic mt-1">{g.comment}</p>}
                          </div>
                        ))}
                      </div>
                      {match.comments && <p className="text-[10px] text-slate-400 italic border-t border-white/5 pt-2">{match.comments}</p>}
                    </div>
                  ))}
                </div>
              </>
            )}

            {subView === 'record' && (
              <div className="space-y-6">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black"><ChevronLeft size={16} /> Back</button>
                <h3 className="text-2xl font-black italic uppercase">{t('recordMatch')}</h3>
                <Select label="Sport" value={newMatch.sport} options={getAcademySports()} onChange={v => setNewMatch({...newMatch, sport: v})} />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase block px-1">Player 1</label>
                    {!addingNewPlayer1 ? (
                      <select value={newMatch.player1Name} onChange={e => {
                        if (e.target.value === '__new__') { setAddingNewPlayer1(true); setNewMatch({...newMatch, player1Name: ''}); }
                        else setNewMatch({...newMatch, player1Name: e.target.value});
                      }} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none appearance-none">
                        <option value="">Select Player</option>
                        {getPlayerNames().map(name => <option key={name} value={name}>{name}</option>)}
                        <option value="__new__">+ Add New Player</option>
                      </select>
                    ) : (
                      <div className="flex gap-2">
                        <input type="text" value={newMatch.player1Name} onChange={e => setNewMatch({...newMatch, player1Name: e.target.value})} placeholder="New player name" className="flex-1 bg-slate-950 border border-white/10 p-4 rounded-xl font-bold text-sm outline-none" />
                        <button onClick={() => setAddingNewPlayer1(false)} className="text-[9px] text-slate-500 font-black uppercase px-2">Cancel</button>
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase block px-1">Player 2</label>
                    {!addingNewPlayer2 ? (
                      <select value={newMatch.player2Name} onChange={e => {
                        if (e.target.value === '__new__') { setAddingNewPlayer2(true); setNewMatch({...newMatch, player2Name: ''}); }
                        else setNewMatch({...newMatch, player2Name: e.target.value});
                      }} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none appearance-none">
                        <option value="">Select Player</option>
                        {getPlayerNames().map(name => <option key={name} value={name}>{name}</option>)}
                        <option value="__new__">+ Add New Player</option>
                      </select>
                    ) : (
                      <div className="flex gap-2">
                        <input type="text" value={newMatch.player2Name} onChange={e => setNewMatch({...newMatch, player2Name: e.target.value})} placeholder="New player name" className="flex-1 bg-slate-950 border border-white/10 p-4 rounded-xl font-bold text-sm outline-none" />
                        <button onClick={() => setAddingNewPlayer2(false)} className="text-[9px] text-slate-500 font-black uppercase px-2">Cancel</button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Game Scores</label>
                    <button onClick={addMatchGame} className="text-blue-500 text-xs font-black uppercase flex items-center gap-1"><PlusCircle size={14} /> Add Game</button>
                  </div>
                  {newMatch.games.map((g, i) => (
                    <div key={i} className="p-4 bg-slate-900 rounded-2xl border border-white/5 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-400">Game {i + 1}</span>
                        {newMatch.games.length > 1 && <button onClick={() => removeMatchGame(i)} className="text-slate-600 hover:text-red-500"><Trash2 size={12} /></button>}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input type="number" value={g.p1} onChange={e => updateMatchGame(i, 'p1', e.target.value)} placeholder="P1 score" className="bg-slate-950 border border-white/10 p-3 rounded-xl font-bold text-sm outline-none text-center" />
                        <input type="number" value={g.p2} onChange={e => updateMatchGame(i, 'p2', e.target.value)} placeholder="P2 score" className="bg-slate-950 border border-white/10 p-3 rounded-xl font-bold text-sm outline-none text-center" />
                      </div>
                      <input type="text" value={g.comment} onChange={e => updateMatchGame(i, 'comment', e.target.value)} placeholder="Game comment (optional)" className="w-full bg-slate-950 border border-white/10 p-3 rounded-xl font-bold text-xs outline-none" />
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase block px-1">Match Comments</label>
                  <textarea value={newMatch.comments} onChange={e => setNewMatch({...newMatch, comments: e.target.value})} placeholder="Overall match observations..." className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none h-24 resize-none" />
                </div>

                <button onClick={saveMatch} disabled={!newMatch.player1Name.trim() || !newMatch.player2Name.trim()} className="w-full py-5 bg-orange-600 rounded-[2.5rem] font-black uppercase text-xs tracking-widest shadow-xl shadow-orange-500/20 disabled:opacity-50">Save Match</button>
              </div>
            )}
          </div>
        )}

        {/* TAB: FEES - Subscription Management (Manager/Admin) */}
        {activeTab === 'fees' && isManager && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            {subView === 'menu' && (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><DollarSign size={24} className="text-emerald-500" /> {t('subscriptions')}</h2>
                  <button onClick={() => setSubView('addSub')} className="p-3 bg-emerald-600 rounded-2xl shadow-lg"><PlusCircle size={20} /></button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-slate-900 rounded-[2rem] border border-white/5">
                    <p className="text-[9px] uppercase font-black text-slate-500 mb-1">Active Subs</p>
                    <p className="text-2xl font-black italic">{subscriptions.filter(s => s.status === 'active').length}</p>
                  </div>
                  <div className="p-5 bg-slate-900 rounded-[2rem] border border-white/5">
                    <p className="text-[9px] uppercase font-black text-slate-500 mb-1">Monthly Revenue</p>
                    <p className="text-2xl font-black italic text-emerald-500">{subscriptions.filter(s => s.status === 'active').reduce((sum, s) => sum + (s.amount || 0), 0)}</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {subscriptions.length === 0 && <p className="text-xs text-center text-slate-600 py-6 uppercase font-bold tracking-widest border border-dashed border-white/10 rounded-3xl">No subscriptions</p>}
                  {subscriptions.map(sub => (
                    <div key={sub.id} className="p-5 bg-slate-900 rounded-[2rem] border border-white/5 flex justify-between items-center">
                      <div>
                        <p className="text-sm font-black uppercase">{sub.playerName}</p>
                        <p className="text-[9px] text-slate-500 font-bold uppercase">{sub.plan} • {sub.sport} • {sub.startDate}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-end">
                          <p className="text-sm font-black text-emerald-500">{sub.amount}</p>
                          <p className={`text-[8px] font-black uppercase ${sub.status === 'active' ? 'text-emerald-400' : 'text-red-400'}`}>{sub.status}</p>
                        </div>
                        <button onClick={() => deleteSubscription(sub.id)} className="text-slate-600 hover:text-red-500"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {subView === 'addSub' && (
              <div className="space-y-6">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black"><ChevronLeft size={16} /> Back</button>
                <h3 className="text-2xl font-black italic uppercase">{t('addSubscription')}</h3>
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase block px-1">Player Name</label>
                    {!addingNewSubPlayer ? (
                      <select value={newSubscription.playerName} onChange={e => {
                        if (e.target.value === '__new__') { setAddingNewSubPlayer(true); setNewSubscription({...newSubscription, playerName: ''}); }
                        else setNewSubscription({...newSubscription, playerName: e.target.value});
                      }} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none appearance-none">
                        <option value="">Select Player</option>
                        {getPlayerNames().map(name => <option key={name} value={name}>{name}</option>)}
                        <option value="__new__">+ Add New Player</option>
                      </select>
                    ) : (
                      <div className="flex gap-2">
                        <input type="text" value={newSubscription.playerName} onChange={e => setNewSubscription({...newSubscription, playerName: e.target.value})} placeholder="New player name" className="flex-1 bg-slate-950 border border-white/10 p-4 rounded-xl font-bold text-sm outline-none" />
                        <button onClick={() => setAddingNewSubPlayer(false)} className="text-[9px] text-slate-500 font-black uppercase px-2">Cancel</button>
                      </div>
                    )}
                  </div>
                  <Select label="Sport" value={newSubscription.sport} options={getAcademySports()} onChange={v => setNewSubscription({...newSubscription, sport: v})} />
                  <Select label="Plan" value={newSubscription.plan} options={masterData.subscriptionPlans} onChange={v => setNewSubscription({...newSubscription, plan: v})} />
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase block px-1">Amount</label>
                    <input type="number" value={newSubscription.amount} onChange={e => setNewSubscription({...newSubscription, amount: e.target.value})} placeholder="Monthly fee" className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" />
                  </div>
                  <button onClick={addSubscription} disabled={!newSubscription.playerName.trim() || !newSubscription.amount} className="w-full py-5 bg-emerald-600 rounded-[2.5rem] font-black uppercase text-xs tracking-widest shadow-xl shadow-emerald-500/20 disabled:opacity-50">Add Subscription</button>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[95%] max-w-md h-20 bg-slate-950/95 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] flex items-center justify-around px-2 shadow-2xl z-50">
        <NavBtn icon={Layout} tab="hub" label={t('hub')} />
        <NavBtn icon={MapPin} tab="courts" label={t('courts')} />
        <NavBtn icon={Target} tab="matches" label={t('matches')} />
        <NavBtn icon={Calendar} tab="schedule" label={t('schedule')} />
        
        {(isPlayer || isCoach) ? (
            <button onClick={() => { setActiveTab('court'); setSubView('menu'); }} className="relative -mt-16 group">
              <div className={`w-16 h-16 rounded-[1.8rem] rotate-45 flex items-center justify-center shadow-2xl border-4 border-black transition-all ${activeTab === 'court'? 'bg-blue-600 scale-110 shadow-blue-500/40' : 'bg-slate-800'}`}>
                <Camera size={24} className="-rotate-45 text-white" />
              </div>
            </button>
        ) : (
            <NavBtn icon={DollarSign} tab="fees" label={t('fees')} />
        )}
        
        <NavBtn icon={Trophy} tab="stats" label={t('rankings')} />
        
        {isManager ? (
            <NavBtn icon={Database} tab="admin" label={t('database')} />
        ) : (
            <NavBtn icon={isPlayer? User : Users} tab="profile" label={isPlayer? t('profile') : t('roster')} />
        )}
      </nav>
    </div>
  );
}