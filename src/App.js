/* eslint-disable no-undef */
import React, { useState, useEffect, useRef } from 'react';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore, doc, setDoc, collection, onSnapshot, query, addDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { 
  Camera, Zap, ChevronRight, Play, Square, 
  Users, User, Layout, ChevronLeft, CheckCircle2, 
  Calendar, Utensils, Trophy, BatteryMedium, CameraIcon, 
  PlusCircle, Trash2, ChevronDown, Shield, Briefcase, 
  Heart, LogOut, Activity, Database
} from 'lucide-react';
// --- CONFIGURATION ---
const firebaseConfig = typeof __firebase_config !== 'undefined' 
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

// Use exact App ID without string manipulation to satisfy security rules perfectly
const appId = typeof __app_id !== 'undefined' ? __app_id : 'squash-ultimate-os'; 

// --- DEFAULT MASTER DATA (Fallback) ---
const DEFAULT_MASTER_DATA = {
  categories: ["U9", "U11", "U13", "U15", "U17", "U19", "PSA", "Masters", "Amateur"],
  rackets: ["Tecnifibre Carboflex 125", "Dunlop Sonic Core", "Harrow Vapor", "Head Speed 120", "Prince Venom"],
  strings: ["Tecnifibre 305 Green", "Ashaway PowerNick", "Dunlop Iconic", "Head Reflex"],
  shoes: ["Asics Gel-Fastball 3", "Salming Hawk", "Eye S-Line", "Mizuno Wave Mirage", "Kempa Wing"],
  drills: ["Ghosting (4-Corners)", "Boast & Drive", "Conditioning Games", "Match Play", "Volley-to-Volley", "Lunge Recovery"],
  phases: ["Pre-Season", "Strength & Power", "Technical Focus", "Tapering", "Active Recovery"],
  balls: ["Double Yellow Dot", "Single Yellow Dot", "Red Dot", "Blue Dot"],
  styles: ["Aggressive Volleyer", "Defensive Retriever", "Shot Maker", "Power Player"],
  tournamentTypes: ["Official (PSA/WSF)", "National Ranking", "Local Club Event", "Friendly Match"]
};

const APP_ROLES = [
  { id: 'admin', title: 'System Admin', icon: Shield, desc: 'Global platform control', color: 'text-purple-500', bg: 'bg-purple-500' },
  { id: 'manager', title: 'Academy Manager', icon: Briefcase, desc: 'Academy-level operations', color: 'text-emerald-500', bg: 'bg-emerald-500' },
  { id: 'coach', title: 'Coach', icon: Activity, desc: 'Manage athletes & schedules', color: 'text-orange-500', bg: 'bg-orange-500' },
  { id: 'player', title: 'Player (Athlete)', icon: Zap, desc: 'Track training & biometrics', color: 'text-blue-500', bg: 'bg-blue-500' },
  { id: 'parent', title: 'Parent', icon: Heart, desc: 'Monitor child progress', color: 'text-pink-500', bg: 'bg-pink-500' }
];

export default function App() {
  const [user, setUser] = useState(null);
  const [isProfileLoaded, setIsProfileLoaded] = useState(false);
  const [profile, setProfile] = useState(null);
  const [lang, setLang] = useState('en');
  const isRTL = lang === 'ar';
  const [activeTab, setActiveTab] = useState('hub');
  const [subView, setSubView] = useState('menu');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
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
    roster: "Roster",
    database: "Database",
    diet: "Diet",
    scanMeal: "Scan Your Meal",
    takePhoto: "Take Photo"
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
    takePhoto: "التقط صورة"
  }
};
  // App States
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [authError, setAuthError] = useState(null);

  // Dynamic Master Data State (Synced from Firebase)
  const [masterData, setMasterData] = useState(DEFAULT_MASTER_DATA);
  
  // Data States
  const [equipment, setEquipment] = useState({ racket: masterData.rackets[0], tension: 26, string: masterData.strings[0], shoes: masterData.shoes[0], ball: masterData.balls[0], temp: 21 });
  const [schedule, setSchedule] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  
  // Onboarding States
  const [onboardName, setOnboardName] = useState('');
  const [onboardRole, setOnboardRole] = useState('player');

  const [newSession, setNewSession] = useState({ drill: masterData.drills[0], time: "18:00", duration: "60" });
  
  // Admin DB Editing States
  const [editingDbCategory, setEditingDbCategory] = useState('rackets');
  const [newDbItem, setNewDbItem] = useState('');
// Add this right under your state variables
  const t = (key) => DICT[lang][key] |

| key;
  const videoRef = useRef(null);
  // Add these two lines:
  const animationRef = useRef(null);
  const [landmarker, setLandmarker] = useState(null);
  const isRTL = lang === 'ar';

// --- AUTH & FIREBASE INITIALIZATION ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        // 1. Force Firebase to remember the user across reloads
        await setPersistence(auth, browserLocalPersistence);
        
        // 2. Listen for the user state BEFORE trying to sign in
        onAuthStateChanged(auth, async (u) => {
          if (u) {
            setUser(u);
            setAuthError(null);
          } else {
            // 3. Only create a new anonymous account if they are truly logged out
            if (typeof __initial_auth_token!== 'undefined' && __initial_auth_token) {
              await signInWithCustomToken(auth, __initial_auth_token);
            } else {
              await signInAnonymously(auth);
            }
          }
        });
      } catch (err) {
        console.error("Auth failed:", err);
        setAuthError(err.message);
      }
    };
    initAuth();
  },);
    




  useEffect(() => {
    if (!user) return;
    const uid = user.uid;
    const errFn = (err) => console.error("Firebase Sync Error", err);

    // 0. Listen to Global Master Data (Collection aggregation avoids strict ID write rules)
    const masterRef = collection(db, 'artifacts', appId, 'public', 'data', 'master_settings');
    const unsubMaster = onSnapshot(masterRef, (snapshot) => {
      let combinedData = JSON.parse(JSON.stringify(DEFAULT_MASTER_DATA)); // Deep copy defaults
      snapshot.forEach(doc => {
         const data = doc.data();
         Object.keys(data).forEach(key => {
             if (combinedData[key] && Array.isArray(data[key])) {
                 combinedData[key] = [...new Set([...combinedData[key], ...data[key]])];
             }
         });
      });
      setMasterData(combinedData);
    }, errFn);

    // 1. Check Profile / Role (Perfect 6-segment Document Path)
    const profileRef = doc(db, 'artifacts', appId, 'users', uid, 'profile', 'data');
    const unsubProfile = onSnapshot(profileRef, (s) => {
      if (s.exists() && s.data().role) {
        setProfile(s.data());
      } else {
        setProfile(null); 
      }
      setIsProfileLoaded(true);
    }, errFn);
    
    // 2. Load User Content (Perfect 6-segment Document Path)
    const equipRef = doc(db, 'artifacts', appId, 'users', uid, 'equipment', 'data');
    const unsubEquip = onSnapshot(equipRef, (s) => s.exists() && setEquipment(s.data()), errFn);
    
    // Perfect 5-segment Collection Paths
    const schedRef = collection(db, 'artifacts', appId, 'users', uid, 'schedule');
    const unsubSched = onSnapshot(query(schedRef), (s) => setSchedule(s.docs.map(d => ({ id: d.id, ...d.data() }))), errFn);
    
    const boardRef = collection(db, 'artifacts', appId, 'public', 'data', 'leaderboard');
    const unsubBoard = onSnapshot(query(boardRef), (s) => setLeaderboard(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => b.sp - a.sp)), errFn);

    return () => { unsubMaster(); unsubProfile(); unsubEquip(); unsubSched(); unsubBoard(); };
  }, [user]);

  // --- TIMERS ---
  useEffect(() => {
    let int;
    if (isRecording) int = setInterval(() => setTimer(p => p + 1), 1000);
    else { clearInterval(int); setTimer(0); }
    return () => clearInterval(int);
  }, [isRecording]);
  //--poseLandmarker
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
  },);

  // --- ACTIONS ---
  const saveProfileSetup = async () => {
    if (!user || !onboardName.trim()) return;
    const initialProfile = { 
        name: onboardName, 
        role: onboardRole, 
        academy: "Elite Academy",
        sp: onboardRole === 'player' ? 1200 : 0,
        category: masterData.categories?.[0] || 'PSA', dob: '2000-01-01', height: 180, weight: 75, hand: 'Right', phase: 'Pre-Season'
    };
    
    await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data'), initialProfile);
    
    if (onboardRole === 'player') {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'leaderboard', user.uid), { name: onboardName, sp: 1200, rank: masterData.categories?.[0] || 'PSA' });
    }
  };

  const resetRole = async () => {
      if(!user) return;
      await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'data'));
      setProfile(null);
      setActiveTab('hub');
  };

  const savePrivateData = async (col, data) => {
    if (!user) return;
    await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, col, 'data'), data);
    setSubView('menu');
  };

  const addScheduleToCloud = async () => {
    if (!user) return;
    await addDoc(collection(db, 'artifacts', appId, 'users', user.uid, 'schedule'), {
        ...newSession, date: selectedDate, createdAt: Date.now()
    });
    setSubView('menu');
  };

  // --- ADMIN DATABASE ACTIONS ---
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
                            // 12 = Right Shoulder, 14 = Right Elbow, 16 = Right Wrist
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
      // Gamification logic removed temporarily to protect leaderboard
    }
  };

  const getMonthDays = () => Array.from({length: 14}).map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() + i - 3);
      return { full: d.toISOString().split('T')[0], dayName: d.toLocaleDateString(lang, { weekday: 'short' }), dateNum: d.getDate() };
  });

  // --- UI COMPONENTS ---
  const NavBtn = ({ icon: Icon, tab, label }) => (
    <button onClick={() => { setActiveTab(tab); setSubView('menu'); }} className={`flex flex-col items-center gap-1 transition-all ${activeTab === tab ? 'text-blue-500 scale-110 font-black' : 'text-slate-500'}`}>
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

  // --- LOADING / ERROR STATES ---
  if (authError) {
      return (
          <div className="min-h-screen bg-[#050508] text-white p-6 flex flex-col justify-center items-center text-center">
              <Shield size={64} className="text-red-500 mb-6" />
              <h2 className="text-2xl font-black uppercase tracking-tighter mb-2">Authentication Blocked</h2>
              <p className="text-sm text-slate-400">Firebase is rejecting the anonymous login. Enable it in your Firebase Console.</p>
          </div>
      );
  }

  if (!isProfileLoaded || !masterData) {
      return <div className="min-h-screen bg-[#050508] flex items-center justify-center"><div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  // --- ONBOARDING SCREEN (RBAC Role Selection) ---
  if (!profile) {
      return (
          <div className="min-h-screen bg-[#050508] text-white p-6 flex flex-col justify-center max-w-md mx-auto relative overflow-hidden">
              <Zap size={200} className="absolute -top-10 -right-10 text-blue-600/10 -rotate-12" />
              <div className="relative z-10 space-y-8 animate-in slide-in-from-bottom-8">
                  <div>
                      <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none mb-2">Elite OS</h1>
                      <p className="text-xs font-bold text-blue-500 uppercase tracking-widest">System Initialization</p>
                  </div>

                  <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Identity Registration</label>
                      <input type="text" placeholder="Enter Full Name" value={onboardName} onChange={e => setOnboardName(e.target.value)} className="w-full bg-slate-900 border border-white/10 p-5 rounded-2xl font-bold text-lg outline-none focus:border-blue-500 transition-colors" />
                  </div>

                  <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Select Authority Role</label>
                      {APP_ROLES.map(r => {
                          const IconComponent = r.icon;
                          return (
                              <button key={r.id} onClick={() => setOnboardRole(r.id)} className={`w-full p-4 rounded-2xl border transition-all flex items-center gap-4 ${onboardRole === r.id ? `bg-slate-900 border-${r.bg.split('-')[1]}-500 shadow-xl shadow-${r.bg.split('-')[1]}-500/20` : 'bg-slate-950 border-white/5 text-slate-500 hover:bg-slate-900'}`}>
                                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${onboardRole === r.id ? r.bg + ' text-white' : 'bg-slate-800'}`}>
                                      <IconComponent size={20} />
                                  </div>
                                  <div className="text-left flex-1">
                                      <h3 className={`font-black uppercase tracking-wide ${onboardRole === r.id ? r.color : 'text-slate-300'}`}>{r.title}</h3>
                                      <p className="text-[9px] uppercase tracking-widest font-bold mt-1 opacity-70">{r.desc}</p>
                                  </div>
                                  {onboardRole === r.id && <CheckCircle2 className={r.color} />}
                              </button>
                          );
                      })}
                  </div>

                  <button onClick={saveProfileSetup} disabled={!onboardName.trim()} className="w-full py-5 bg-white text-black rounded-[2.5rem] font-black uppercase text-sm tracking-widest shadow-2xl disabled:opacity-50 transition-all active:scale-95 mt-4">
                      Initialize System
                  </button>
              </div>
          </div>
      );
  }

  const isPlayer = profile.role === 'player';
  const isCoach = profile.role === 'coach';
  const isManager = profile.role === 'manager' || profile.role === 'admin';
  const currentRole = APP_ROLES.find(r => r.id === profile.role) || APP_ROLES[3];
  const HeaderIcon = currentRole.icon;

  // --- MAIN APP (ROLE-BASED UI) ---
  return (
    <div className={`flex flex-col min-h-screen bg-[#050508] text-slate-100 font-sans ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* HEADER */}

<header className="p-6 bg-slate-900/40 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${currentRole.bg}`}>
              <HeaderIcon size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-black italic tracking-tighter uppercase leading-none">{t('academy')}</h1>
            <p className="text-[9px] font-bold text-slate-400 tracking-widest uppercase mt-1">{currentRole.title}</p>
          </div>
        </div>
        <div className="flex gap-2">
            {/* Language Toggle Button */}
            <button onClick={() => setLang(lang === 'en'? 'ar' : 'en')} className="px-3 py-2 bg-slate-800 text-white border border-white/10 rounded-lg text-[10px] font-black uppercase tracking-widest transition-colors active:scale-95">
                {lang === 'en'? 'عربي' : 'EN'}
            </button>
            <button onClick={resetRole} className="px-3 py-2 bg-red-500/10 text-red-500 border border-red-500/30 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <LogOut size={12}/> {t('switchRole')}
            </button>
        </div>
      </header>
      <main className="flex-1 overflow-y-auto pb-32">
        
        {/* TAB 1: DASHBOARD */}
        {activeTab === 'hub' && (
          <div className="p-6 space-y-6 animate-in fade-in">
            {isPlayer && (
              <div className="p-8 bg-gradient-to-br from-blue-600 to-indigo-900 rounded-[3rem] shadow-2xl relative overflow-hidden">
                 <div className="absolute -right-4 -bottom-4 opacity-10"><BatteryMedium size={140} /></div>
                 <div className="flex justify-between items-start">
                    <div><p className="text-[10px] font-black uppercase text-white/50 mb-1">Readiness</p><h2 className="text-5xl font-black italic mb-2 tracking-tighter">91%</h2></div>
                    <div className="text-right"><p className="text-[10px] font-black uppercase text-white/50 mb-1">Strength Pts</p><h2 className="text-2xl font-black italic text-blue-300">{profile.sp || 0}</h2></div>
                 </div>
              </div>
            )}

            {isCoach && (
              <div className="p-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-[3rem] shadow-2xl relative overflow-hidden">
                 <div className="absolute -right-4 -bottom-4 opacity-10"><Activity size={140} /></div>
                 <div><p className="text-[10px] font-black uppercase text-white/50 mb-1">Active Athletes</p><h2 className="text-5xl font-black italic mb-2 tracking-tighter">14</h2></div>
                 <p className="text-xs font-bold text-white mt-4">3 athletes need schedule updates.</p>
              </div>
            )}

            {isManager && (
              <div className="p-8 bg-gradient-to-br from-emerald-500 to-teal-700 rounded-[3rem] shadow-2xl relative overflow-hidden">
                 <div className="absolute -right-4 -bottom-4 opacity-10"><Briefcase size={140} /></div>
                 <div><p className="text-[10px] font-black uppercase text-white/50 mb-1">Academy MRR</p><h2 className="text-5xl font-black italic mb-2 tracking-tighter">$14,200</h2></div>
                 <div className="flex gap-4 mt-6">
                    <div><p className="text-[10px] font-bold text-emerald-200 uppercase">Players</p><p className="text-xl font-black">142</p></div>
                    <div><p className="text-[10px] font-bold text-emerald-200 uppercase">Coaches</p><p className="text-xl font-black">8</p></div>
                 </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => { setActiveTab('schedule'); }} className="p-6 bg-slate-900 border border-white/5 rounded-[2.5rem] flex flex-col items-center gap-3 active:scale-95 transition-all">
                <Calendar className="text-slate-400" /><span className="text-[10px] font-black uppercase tracking-widest">Schedule</span>
              </button>
              <button onClick={() => { setActiveTab('stats'); }} className="p-6 bg-slate-900 border border-white/5 rounded-[2.5rem] flex flex-col items-center gap-3 active:scale-95 transition-all">
                <Trophy className="text-yellow-500" /><span className="text-[10px] font-black uppercase tracking-widest">Rankings</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: PROFILE / ENTITY DETAILS */}
        {activeTab === 'profile' && (
          <div className="p-6 space-y-6">
            {subView === 'menu' && (
              <div className="space-y-4 animate-in fade-in">
                 <div className="flex items-center gap-4 mb-8">
                    <div className={`w-20 h-20 rounded-[2.5rem] flex items-center justify-center text-3xl font-black italic shadow-2xl ${currentRole.bg}`}>{profile.name[0]}</div>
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
                      {/* NOW USING DYNAMIC DB CATEGORIES */}
                      <Select label="Category" value={profile.category} options={masterData.categories} onChange={(v) => setProfile({...profile, category: v})} />
                   </div>
                   <button onClick={() => savePrivateData('profile', profile)} className="w-full py-5 bg-blue-600 rounded-[2.5rem] font-black uppercase text-xs tracking-widest mt-4 shadow-xl shadow-blue-500/20">Save to Cloud</button>
                </div>
              </div>
            )}

            {subView === 'gear' && isPlayer && (
              <div className="space-y-4 animate-in slide-in-from-bottom-4">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black mb-2"><ChevronLeft size={16} /> Back</button>
                <div className="space-y-4 p-2">
                  {/* NOW USING DYNAMIC DB EQUIPMENT */}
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
{/* TAB: AI NUTRITION SCANNER */}
        {activeTab === 'nutrition' && isPlayer && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-4 flex items-center gap-3">
              <Utensils className="text-green-500" /> AI Nutrition
            </h2>
            <div className="bg-slate-900 p-8 rounded-[3rem] border border-white/5 shadow-2xl text-center">
               <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <CameraIcon size={32} className="text-slate-400" />
               </div>
               <h3 className="text-lg font-black uppercase mb-2">Scan Your Meal</h3>
               <p className="text-xs text-slate-400 font-bold mb-8">Upload a photo of your meal. The AI will analyze the macros and award you Strength Points.</p>
               
               {/* 
                 In the next step, we will wire this button up to compress the image 
                 and send it to your free Vercel API backend! 
               */}
               <label className="w-full block py-5 bg-green-600 text-white rounded-[2.5rem] font-black uppercase text-sm tracking-widest cursor-pointer active:scale-95 transition-all shadow-xl shadow-green-500/20">
                 Take Photo
                 <input type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => {
                    console.log("Image selected for AI processing:", e.target.files);
                    alert("Ready for Backend Integration!");
                 }} />
               </label>
            </div>
          </div>
        )}
        {/* TAB 3: SCHEDULE */}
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
                    <button key={d.full} onClick={() => setSelectedDate(d.full)} className={`flex-shrink-0 w-14 py-4 rounded-2xl flex flex-col items-center gap-1 border transition-all ${selectedDate === d.full ? 'bg-blue-600 border-blue-400 shadow-lg' : 'bg-slate-900 border-white/5 text-slate-500'}`}>
                      <span className="text-[8px] font-black uppercase">{d.dayName}</span>
                      <span className="text-lg font-black italic">{d.dateNum}</span>
                    </button>
                  ))}
                </div>

                <div className="space-y-4">
                   {schedule.filter(s => s.date === selectedDate).length === 0 && <p className="text-xs text-center text-slate-600 py-6 uppercase font-bold tracking-widest border border-dashed border-white/10 rounded-3xl">No sessions found</p>}
                   {schedule.filter(s => s.date === selectedDate).map(item => (
                     <div key={item.id} className="p-5 bg-slate-900 rounded-[2rem] border border-white/5 flex items-center justify-between">
                        <div className="flex gap-4 items-center">
                          <div className="text-center w-12 border-r border-white/5 pr-4">
                            <p className="text-xs font-black text-blue-500 italic">{item.time}</p>
                          </div>
                          <div>
                            <p className="text-sm font-black uppercase tracking-tight flex items-center gap-2">{item.drill}</p>
                            <p className="text-[9px] text-slate-500 uppercase font-bold">{item.duration} Mins</p>
                          </div>
                        </div>
                        {(isPlayer || isCoach || isManager) && (
                            <button onClick={() => deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'schedule', item.id))} className="p-2 text-slate-700 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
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
                   {/* NOW USING DYNAMIC DB DRILLS */}
                   <Select label="Select Drill" value={newSession.drill} options={masterData.drills} onChange={(v) => setNewSession({...newSession, drill: v})} />
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 uppercase block px-1">Time</label><input type="time" value={newSession.time} onChange={(e) => setNewSession({...newSession, time: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 uppercase block px-1">Duration</label><input type="number" value={newSession.duration} onChange={(e) => setNewSession({...newSession, duration: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                   </div>
                   <button onClick={addScheduleToCloud} className="w-full py-5 bg-blue-600 rounded-[2.5rem] font-black uppercase text-xs tracking-widest mt-4 shadow-xl shadow-blue-500/20">Save Event</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SMART COURT */}
        {activeTab === 'court' && (
          <div className="p-4 h-[calc(100vh-220px)] flex flex-col">
            <div className="flex-1 relative bg-slate-900 rounded-[4rem] overflow-hidden border border-white/5 shadow-2xl">
			   <video ref={videoRef} autoPlay playsInline muted className={`absolute inset-0 w-full h-full object-cover transition-all ${isRecording? 'opacity-100' : 'opacity-20 grayscale'}`} />
               <div className="absolute inset-0 p-10 flex flex-col justify-between z-20 pointer-events-none">
                  <div className="flex justify-between items-start">
                    <div className="p-5 bg-black/60 backdrop-blur-md rounded-3xl border border-white/10">
                      <p className="text-[10px] font-black text-blue-500 uppercase mb-1 tracking-widest">{isRecording ? 'Capturing Session' : 'Ready'}</p>
                      <p className="text-3xl font-mono font-black italic tracking-tighter leading-none">{Math.floor(timer/60).toString().padStart(2,'0')}:{(timer%60).toString().padStart(2,'0')}</p>
                    </div>
                  </div>
                  <div className="flex justify-center pointer-events-auto">
                    <button onClick={toggleCamera} className={`w-24 h-24 rounded-full border-[10px] border-black shadow-2xl transition-all active:scale-95 ${isRecording ? 'bg-white' : 'bg-red-600 animate-pulse'}`}>
                      {isRecording ? <Square fill="black" size={28} /> : <Play fill="white" size={28} className={isRTL ? 'mr-1' : 'ml-1'} />}
                    </button>
                  </div>
               </div>
            </div>
          </div>
        )}

        {/* TAB 5: LEADERBOARD / STATS */}
        {activeTab === 'stats' && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
             <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-4">Academy Ranking</h2>
             <div className="bg-slate-900 rounded-[3rem] border border-white/5 overflow-hidden">
                {leaderboard.map((p, i) => (
                  <div key={p.id} className={`p-6 flex items-center justify-between border-b border-white/5 ${p.id === user?.uid ? 'bg-blue-600/10' : ''}`}>
                    <div className="flex items-center gap-4">
                      <span className={`text-sm font-black italic w-6 ${i < 3 ? 'text-yellow-500' : 'text-slate-700'}`}>#{i+1}</span>
                      <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-black text-xs uppercase border border-white/10">{p.name[0]}</div>
                      <div>
                        <p className="text-sm font-bold uppercase">{p.name}</p>
                        <p className="text-[8px] font-black text-blue-500 tracking-[0.2em] uppercase">{p.rank}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-sm font-black italic text-white">{p.sp}</p>
                       <p className="text-[8px] font-bold text-slate-600 uppercase">Points</p>
                    </div>
                  </div>
                ))}
                {leaderboard.length === 0 && <p className="text-center p-6 text-xs font-bold text-slate-500 uppercase tracking-widest">No players ranked</p>}
             </div>
          </div>
        )}

        {/* ADMIN TAB: DATABASE SETTINGS (Only visible to Academy Managers) */}
        {activeTab === 'admin' && (isManager) && (
          <div className="p-6 space-y-6 animate-in slide-in-from-right-4">
            <h2 className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3"><Database size={24} className="text-blue-500" /> Database Config</h2>
            
            <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-white/5 space-y-6">
               <Select label="Select Table (Collection)" value={editingDbCategory} options={Object.keys(masterData)} onChange={setEditingDbCategory} />
               
               <div className="space-y-2">
                 {masterData[editingDbCategory]?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-4 bg-slate-950 rounded-xl border border-white/5">
                        <span className="font-bold text-sm uppercase">{item}</span>
                        <button onClick={() => removeMasterItem(item)} className="text-slate-600 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
                    </div>
                 ))}
                 {masterData[editingDbCategory]?.length === 0 && <p className="text-xs text-center text-slate-600 py-4 uppercase font-bold tracking-widest">List is empty</p>}
               </div>

               <div className="pt-4 border-t border-white/10 space-y-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">Add New Item</label>
                  <div className="flex gap-2">
                    <input type="text" value={newDbItem} onChange={e => setNewDbItem(e.target.value)} placeholder={`E.g., New ${editingDbCategory.replace(/s$/, '')}`} className="flex-1 bg-slate-950 border border-white/10 p-4 rounded-xl font-bold outline-none focus:border-blue-500 transition-colors" />
                    <button onClick={addMasterItem} disabled={!newDbItem.trim()} className="px-6 bg-blue-600 text-white rounded-xl font-black disabled:opacity-50"><PlusCircle size={20}/></button>
                  </div>
               </div>
            </div>
          </div>
        )}

      </main>

      {/* DOCK NAV (Adapts based on Role) */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-sm h-20 bg-slate-950/95 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] flex items-center justify-around px-8 shadow-2xl z-[100]">
        <NavBtn icon={Layout} tab="hub" label="Hub" />
        <NavBtn icon={isPlayer ? User : Users} tab="profile" label={isPlayer ? "Profile" : "Roster"} />
        
        {/* Only Players and Coaches see the Smart Court button. Managers see Database Settings */}
        {(isPlayer || isCoach) ? (
            <button onClick={() => { setActiveTab('court'); if(!isRecording) toggleCamera(); }} className="relative -mt-16 group">
              <div className={`w-16 h-16 rounded-[1.8rem] rotate-45 flex items-center justify-center shadow-2xl border-4 border-black transition-all ${activeTab === 'court' ? 'bg-blue-600 scale-110 shadow-blue-500/40' : 'bg-slate-800'}`}>
                <Camera size={24} className="-rotate-45 text-white" />
              </div>
            </button>
        ) : (
            <NavBtn icon={Database} tab="admin" label="Database" />
        )}
        <NavBtn icon={Utensils} tab="nutrition" label="Diet" />
        <NavBtn icon={Calendar} tab="schedule" label="Schedule" />
        <NavBtn icon={Trophy} tab="stats" label="Rankings" />

      </nav>
    </div>
  );
}