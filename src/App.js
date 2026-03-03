import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, onSnapshot, doc, setDoc, addDoc, deleteDoc } from "firebase/firestore";
import { 
  Camera, Zap, ChevronRight, Play, Square, 
  User, ChevronLeft, Calendar as CalIcon, 
  Utensils, BatteryMedium, CameraIcon, 
  PlusCircle, Trash2, Edit3, ChevronDown, 
  Trophy, Users, Layout, CheckCircle2 
} from 'lucide-react';

// --- FIREBASE SETUP ---
const firebaseConfig = {
  apiKey: "AIzaSyC2g4k1_KzmZO2Ux9TFcABnhwj2q5Lp3J0",
  authDomain: "squash-elite-os.firebaseapp.com",
  projectId: "squash-elite-os",
  storageBucket: "squash-elite-os.firebasestorage.app",
  messagingSenderId: "720662599818",
  appId: "1:720662599818:web:394a313aba3648f6df7573",
  measurementId: "G-053F6Z1QZK"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- STATIC DATA ---
const MASTER_DATA = {
  rackets: ["Tecnifibre Carboflex 125", "Dunlop Sonic Core", "Harrow Vapor", "Head Speed 120", "Prince Venom"],
  strings: ["Tecnifibre 305 Green", "Ashaway PowerNick", "Dunlop Iconic", "Head Reflex"],
  shoes: ["Asics Gel-Fastball 3", "Salming Hawk", "Eye S-Line", "Kempa Wing", "Asics Blade"],
  drills: ["Ghosting (4-Corners)", "Boast & Drive", "Conditioning Games", "Match Play", "Volley-to-Volley", "Lunge Recovery"],
  phases: ["Pre-Season", "Strength & Power", "Technical Focus", "Tapering", "Active Recovery"],
  balls: ["Double Yellow Dot", "Single Yellow Dot", "Red Dot", "Blue Dot"],
  categories: ["U9", "U11", "U13", "U15", "U17", "U19", "PSA / Senior", "Masters"],
  eventTypes: ["Official PSA", "National Tournament", "Local Club Match", "Friendly / Practice"]
};

const INITIAL_PROFILE = { name: 'Yahia', dob: '2011-05-10', category: 'U15', height: 165, weight: 55, hand: 'Right', phase: MASTER_DATA.phases[0], sp: 1250, academy: "Elite Academy" };
const INITIAL_EQUIPMENT = { racket: MASTER_DATA.rackets[0], tension: 26, string: MASTER_DATA.strings[0], shoes: MASTER_DATA.shoes[0], ball: MASTER_DATA.balls[0], temp: 21 };

export default function App() {
  const [lang, setLang] = useState('en');
  const [activeTab, setActiveTab] = useState('hub');
  const [subView, setSubView] = useState('menu');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // --- REAL-TIME DATABASE STATES ---
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [equipment, setEquipment] = useState(INITIAL_EQUIPMENT);
  const [schedule, setSchedule] = useState([]);
  const [events, setEvents] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [linkedCoachIds, setLinkedCoachIds] = useState([]);
  
  const [leaderboard] = useState([
      { id: '1', name: 'Yahia', sp: 1250, category: 'U15' },
      { id: '2', name: 'Omar', sp: 1100, category: 'U15' }
  ]);
  const [mealResult, setMealResult] = useState(null);

  const [newSession, setNewSession] = useState({ drill: MASTER_DATA.drills[0], time: "18:00", duration: "60" });
  const [newEvent, setNewEvent] = useState({ name: "National Open", type: MASTER_DATA.eventTypes[0] });
  const [editingCoach, setEditingCoach] = useState(null);

  const videoRef = useRef(null);
  const isRTL = lang === 'ar';

  // --- FIREBASE LISTENERS ---
  useEffect(() => {
    // 1. Listen to User Profile & Equipment
    const unsubUser = onSnapshot(doc(db, 'users', 'yahia'), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data.profile) setProfile(data.profile);
        if (data.equipment) setEquipment(data.equipment);
        if (data.linkedCoachIds) setLinkedCoachIds(data.linkedCoachIds);
      } else {
        // Create it the first time the app ever runs
        setDoc(doc(db, 'users', 'yahia'), { profile: INITIAL_PROFILE, equipment: INITIAL_EQUIPMENT, linkedCoachIds: [] });
      }
    });

    // 2. Listen to Schedule
    const unsubSchedule = onSnapshot(collection(db, 'schedule'), (snapshot) => {
      setSchedule(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // 3. Listen to Events
    const unsubEvents = onSnapshot(collection(db, 'events'), (snapshot) => {
      setEvents(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    // 4. Listen to Coaches
    const unsubCoaches = onSnapshot(collection(db, 'coaches'), (snapshot) => {
      setCoaches(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    return () => { unsubUser(); unsubSchedule(); unsubEvents(); unsubCoaches(); };
  }, []);

  // --- TIMER LOGIC ---
  useEffect(() => {
    let int;
    if (isRecording) int = setInterval(() => setTimer(p => p + 1), 1000);
    else { clearInterval(int); setTimer(0); }
    return () => clearInterval(int);
  }, [isRecording]);

  const calculateAge = (dob) => {
    if (!dob) return "--";
    const diff = Date.now() - new Date(dob).getTime();
    return Math.abs(new Date(diff).getUTCFullYear() - 1970);
  };

  const generateWeekStrip = (baseDateStr) => {
    const baseDate = new Date(baseDateStr);
    return Array.from({length: 7}).map((_, i) => {
      const d = new Date(baseDate);
      d.setDate(d.getDate() + i - 3); 
      return { full: d.toISOString().split('T')[0], dayName: d.toLocaleDateString(lang, { weekday: 'short' }), dateNum: d.getDate() };
    });
  };

  // --- CLOUD DATABASE ACTIONS ---
  const saveProfileToCloud = async () => {
    await setDoc(doc(db, 'users', 'yahia'), { profile }, { merge: true });
    setSubView('menu');
  };

  const saveEquipmentToCloud = async () => {
    await setDoc(doc(db, 'users', 'yahia'), { equipment }, { merge: true });
    setSubView('menu');
  };

  const manageCoach = async () => {
    const coachId = editingCoach.id || Date.now().toString();
    const newCoach = { ...editingCoach, id: coachId };
    await setDoc(doc(db, 'coaches', coachId), newCoach);
    setEditingCoach(null);
    setSubView('directory');
  };

  const toggleLink = async (id) => {
    const ids = linkedCoachIds.includes(id) ? linkedCoachIds.filter(i => i !== id) : [...linkedCoachIds, id];
    setLinkedCoachIds(ids); // update UI instantly
    await setDoc(doc(db, 'users', 'yahia'), { linkedCoachIds: ids }, { merge: true });
  };

  const addTrainingSession = async () => {
    await addDoc(collection(db, 'schedule'), { date: selectedDate, ...newSession });
    setSubView('menu');
  };

  const addTournamentEvent = async () => {
    await addDoc(collection(db, 'events'), { date: selectedDate, ...newEvent });
    setSubView('events');
  };

  const deleteItem = async (type, id) => {
    await deleteDoc(doc(db, type, id));
  };

  const toggleCamera = async () => {
    if (!isRecording) {
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if(videoRef.current) videoRef.current.srcObject = s;
        setIsRecording(true);
      } catch (e) { alert("Camera access required for Smart Court."); console.error(e); }
    } else {
      if(videoRef.current && videoRef.current.srcObject) {
          videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      }
      setIsRecording(false);
      const updatedProfile = {...profile, sp: profile.sp + 50};
      setProfile(updatedProfile);
      await setDoc(doc(db, 'users', 'yahia'), { profile: updatedProfile }, { merge: true });
    }
  };

  const analyzeMeal = () => {
    setIsAnalyzing(true);
    setTimeout(async () => {
        setMealResult({ dish: "Grilled Chicken & Quinoa", p: 45, c: 60, f: 12, advice: "Excellent pre-match fuel." });
        const updatedProfile = {...profile, sp: profile.sp + 20};
        setProfile(updatedProfile);
        await setDoc(doc(db, 'users', 'yahia'), { profile: updatedProfile }, { merge: true });
        setIsAnalyzing(false);
        setSubView('mealResult');
    }, 2000);
  };

  const Select = ({ label, value, options, onChange }) => (
    <div className="space-y-1">
      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block px-1">{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none appearance-none">
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown size={14} className={`absolute ${isRTL ? 'left-4' : 'right-4'} top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none`} />
      </div>
    </div>
  );

  return (
    <div className={`flex flex-col min-h-screen bg-[#050508] text-slate-100 font-sans ${isRTL ? 'text-right' : 'text-left'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      
      {/* HEADER */}
      <header className="p-6 bg-slate-900/40 backdrop-blur-xl border-b border-white/5 sticky top-0 z-50 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg"><Zap size={20} className="text-white" /></div>
          <div>
            <h1 className="text-lg font-black italic tracking-tighter uppercase leading-none">{profile.academy}</h1>
            <p className="text-[9px] font-bold text-blue-500 tracking-widest uppercase mt-1">ELITE OS V2.0 CLOUD</p>
          </div>
        </div>
        <button onClick={() => setLang(l => l === 'en' ? 'ar' : 'en')} className="px-3 py-1.5 bg-white/5 rounded-lg text-[10px] font-black uppercase border border-white/10">{lang === 'en' ? 'AR' : 'EN'}</button>
      </header>

      <main className="flex-1 overflow-y-auto pb-32">
        
        {/* 1. HUB DASHBOARD */}
        {activeTab === 'hub' && (
          <div className="p-6 space-y-6">
            <div className="p-8 bg-gradient-to-br from-blue-600 to-indigo-900 rounded-[3rem] shadow-2xl relative overflow-hidden group">
               <BatteryMedium size={140} className="absolute -right-4 -bottom-4 opacity-10 text-white" />
               <div className="flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-black uppercase text-white/50 mb-1">Readiness</p>
                    <h2 className="text-5xl font-black italic mb-2 tracking-tighter">94%</h2>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-white/50 mb-1">Academy SP</p>
                    <h2 className="text-2xl font-black italic text-blue-300">{profile.sp}</h2>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setActiveTab('schedule')} className="p-6 bg-slate-900 border border-white/5 rounded-[2.5rem] flex flex-col items-center gap-3">
                <CalIcon className="text-teal-500" size={24} />
                <span className="text-[10px] font-black uppercase tracking-widest">Schedule</span>
              </button>
              <button onClick={() => setActiveTab('stats')} className="p-6 bg-slate-900 border border-white/5 rounded-[2.5rem] flex flex-col items-center gap-3">
                <Trophy className="text-yellow-500" size={24} />
                <span className="text-[10px] font-black uppercase tracking-widest">Ranking</span>
              </button>
            </div>
          </div>
        )}

        {/* 2. ATHLETE BIO & GEAR */}
        {activeTab === 'athlete' && (
          <div className="p-6 space-y-6">
            {subView === 'menu' && (
              <div className="space-y-4">
                 <div className="flex items-center gap-4 mb-8">
                    <div className="w-20 h-20 bg-blue-600 rounded-[2.5rem] flex items-center justify-center text-3xl font-black italic">{profile.name[0]}</div>
                    <div>
                      <h2 className="text-3xl font-black italic uppercase leading-none">{profile.name}</h2>
                      <p className="text-[10px] font-bold text-slate-500 uppercase mt-2 tracking-widest">{profile.category} • {calculateAge(profile.dob)} Yrs</p>
                    </div>
                 </div>
                 <button onClick={() => setSubView('bio')} className="w-full p-6 bg-slate-900 rounded-[2rem] flex justify-between items-center border border-white/5">
                   <div className="flex items-center gap-4"><User className="text-blue-500" size={20}/><span className="text-sm font-black uppercase">Biometrics</span></div>
                   <ChevronRight className="text-slate-700" size={18}/>
                 </button>
                 <button onClick={() => setSubView('gear')} className="w-full p-6 bg-slate-900 rounded-[2rem] flex justify-between items-center border border-white/5">
                   <div className="flex items-center gap-4"><Zap className="text-teal-500" size={20}/><span className="text-sm font-black uppercase">Equipment</span></div>
                   <ChevronRight className="text-slate-700" size={18}/>
                 </button>
              </div>
            )}

            {subView === 'bio' && (
              <div className="space-y-4">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black mb-4"><ChevronLeft size={16}/> Back</button>
                <div className="space-y-4">
                   <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">Name</label><input type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold outline-none" /></div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">DOB</label><input type="date" value={profile.dob} onChange={e => setProfile({...profile, dob: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                      <Select label="Category" value={profile.category} options={MASTER_DATA.categories} onChange={v => setProfile({...profile, category: v})} />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">Height (cm)</label><input type="number" value={profile.height} onChange={e => setProfile({...profile, height: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                      <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">Weight (kg)</label><input type="number" value={profile.weight} onChange={e => setProfile({...profile, weight: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                   </div>
                   <button onClick={saveProfileToCloud} className="w-full py-5 bg-blue-600 rounded-[2.5rem] font-black uppercase text-xs mt-4">Save to Cloud</button>
                </div>
              </div>
            )}

            {subView === 'gear' && (
              <div className="space-y-4">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black mb-4"><ChevronLeft size={16}/> Back</button>
                <div className="space-y-4">
                  <Select label="Racket" value={equipment.racket} options={MASTER_DATA.rackets} onChange={v => setEquipment({...equipment, racket: v})} />
                  <Select label="String" value={equipment.string} options={MASTER_DATA.strings} onChange={v => setEquipment({...equipment, string: v})} />
                  <Select label="Shoes" value={equipment.shoes} options={MASTER_DATA.shoes} onChange={v => setEquipment({...equipment, shoes: v})} />
                  <div className="grid grid-cols-2 gap-4">
                     <Select label="Ball" value={equipment.ball} options={MASTER_DATA.balls} onChange={v => setEquipment({...equipment, ball: v})} />
                     <div className="space-y-1"><label className="text-[10px] uppercase font-black text-slate-500 block">Court Temp</label><input type="number" value={equipment.temp} onChange={e => setEquipment({...equipment, temp: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold text-sm outline-none" /></div>
                  </div>
                  <button onClick={saveEquipmentToCloud} className="w-full py-5 bg-teal-600 rounded-[2.5rem] font-black uppercase text-xs mt-4">Save to Cloud</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 3. SCHEDULE */}
        {activeTab === 'schedule' && (
          <div className="p-6 space-y-6">
            {(subView === 'menu' || subView === 'events') && (
              <>
                <div className="flex justify-between items-center bg-slate-900 p-2 rounded-2xl border border-white/5">
                   <button onClick={() => setSubView('menu')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase ${subView === 'menu' ? 'bg-blue-600' : 'text-slate-500'}`}>Training</button>
                   <button onClick={() => setSubView('events')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase ${subView === 'events' ? 'bg-purple-600' : 'text-slate-500'}`}>Events</button>
                </div>
                <div className="flex items-center gap-4 bg-slate-900/50 p-4 rounded-2xl border border-white/5">
                   <CalIcon className="text-slate-500" size={20} />
                   <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="bg-transparent font-black italic text-lg outline-none w-full uppercase" />
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                  {generateWeekStrip(selectedDate).map(d => (
                    <button key={d.full} onClick={() => setSelectedDate(d.full)} className={`flex-shrink-0 w-14 py-3 rounded-2xl flex flex-col items-center gap-1 border ${selectedDate === d.full ? 'bg-white text-black border-white' : 'bg-slate-900 border-white/5 text-slate-500'}`}>
                      <span className="text-[8px] font-black uppercase">{d.dayName}</span>
                      <span className="text-lg font-black italic">{d.dateNum}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {subView === 'menu' && (
              <div className="space-y-4">
                 <div className="flex justify-between items-center px-1">
                   <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Training</h3>
                   <button onClick={() => setSubView('addTraining')} className="text-[10px] font-black text-blue-500 uppercase flex items-center gap-1"><PlusCircle size={12}/> Add</button>
                 </div>
                 {schedule.filter(s => s.date === selectedDate).map(item => (
                   <div key={item.id} className="p-5 bg-slate-900 rounded-[2rem] border border-white/5 flex items-center justify-between">
                      <div className="flex gap-4 items-center">
                        <div className="text-center w-12 border-r border-white/5 pr-4">
                          <p className="text-xs font-black text-blue-500 italic">{item.time}</p>
                        </div>
                        <div>
                          <p className="text-sm font-black uppercase">{item.drill}</p>
                          <p className="text-[9px] text-slate-500 font-bold uppercase">{item.duration} Min</p>
                        </div>
                      </div>
                      <button onClick={() => deleteItem('schedule', item.id)} className="p-2 text-slate-700 hover:text-red-500"><Trash2 size={16}/></button>
                   </div>
                 ))}
                 {schedule.filter(s => s.date === selectedDate).length === 0 && (
                     <p className="text-center text-slate-600 text-xs font-bold py-10 uppercase">No sessions today</p>
                 )}
              </div>
            )}

            {subView === 'events' && (
              <div className="space-y-4">
                 <div className="flex justify-between items-center px-1">
                   <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest">Events</h3>
                   <button onClick={() => setSubView('addEvent')} className="text-[10px] font-black text-purple-500 uppercase flex items-center gap-1"><PlusCircle size={12}/> Add</button>
                 </div>
                 {events.filter(e => e.date === selectedDate).map(ev => (
                   <div key={ev.id} className="p-5 bg-purple-600/10 rounded-[2rem] border border-purple-500/20 flex items-center justify-between">
                      <div>
                        <p className="text-sm font-black uppercase text-purple-400">{ev.name}</p>
                        <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">{ev.type}</p>
                      </div>
                      <button onClick={() => deleteItem('events', ev.id)} className="p-2 text-purple-900 hover:text-red-500"><Trash2 size={16}/></button>
                   </div>
                 ))}
                 {events.filter(e => e.date === selectedDate).length === 0 && (
                     <p className="text-center text-slate-600 text-xs font-bold py-10 uppercase">No events today</p>
                 )}
              </div>
            )}

            {subView === 'addTraining' && (
              <div className="space-y-6">
                <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black"><ChevronLeft size={16}/> Back</button>
                <div className="space-y-4">
                   <Select label="Drill" value={newSession.drill} options={MASTER_DATA.drills} onChange={v => setNewSession({...newSession, drill: v})} />
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 uppercase block">Time</label><input type="time" value={newSession.time} onChange={e => setNewSession({...newSession, time: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold outline-none" /></div>
                     <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 uppercase block">Duration</label><input type="number" value={newSession.duration} onChange={e => setNewSession({...newSession, duration: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold outline-none" /></div>
                   </div>
                   <button onClick={addTrainingSession} className="w-full py-5 bg-blue-600 rounded-[2.5rem] font-black uppercase text-xs mt-4">Save to Cloud</button>
                </div>
              </div>
            )}

            {subView === 'addEvent' && (
              <div className="space-y-6">
                <button onClick={() => setSubView('events')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black"><ChevronLeft size={16}/> Back</button>
                <div className="space-y-4">
                   <div className="space-y-1"><label className="text-[10px] font-black text-slate-500 uppercase block">Name</label><input type="text" value={newEvent.name} onChange={e => setNewEvent({...newEvent, name: e.target.value})} className="w-full bg-slate-900 border border-white/5 p-4 rounded-2xl font-bold outline-none" /></div>
                   <Select label="Type" value={newEvent.type} options={MASTER_DATA.eventTypes} onChange={v => setNewEvent({...newEvent, type: v})} />
                   <button onClick={addTournamentEvent} className="w-full py-5 bg-purple-600 rounded-[2.5rem] font-black uppercase text-xs mt-4">Save to Cloud</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4. COACHES */}
        {activeTab === 'coaches' && (
          <div className="p-6 space-y-6">
             {(subView === 'menu' || subView === 'directory') && (
               <div className="flex justify-between items-center bg-slate-900 p-2 rounded-2xl border border-white/5">
                 <button onClick={() => setSubView('menu')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase ${subView === 'menu' ? 'bg-blue-600' : 'text-slate-500'}`}>My Team</button>
                 <button onClick={() => setSubView('directory')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase ${subView === 'directory' ? 'bg-blue-600' : 'text-slate-500'}`}>Directory</button>
               </div>
             )}

             {subView === 'menu' && (
               <div className="space-y-4">
                 {coaches.filter(c => linkedCoachIds.includes(c.id)).map(c => (
                   <div key={c.id} className="p-6 bg-slate-900 rounded-[2.5rem] border border-blue-500/30 flex items-center justify-between">
                     <div className="flex gap-4 items-center">
                       <div className="w-12 h-12 bg-blue-600/20 rounded-2xl flex items-center justify-center font-bold text-blue-500">{c.name ? c.name[0] : 'C'}</div>
                       <div><h4 className="font-bold">{c.name}</h4><p className="text-[10px] text-blue-500 font-bold uppercase">{c.specialty}</p></div>
                     </div>
                     <CheckCircle2 size={20} className="text-blue-500" />
                   </div>
                 ))}
                 {coaches.filter(c => linkedCoachIds.includes(c.id)).length === 0 && (
                     <p className="text-center text-slate-600 text-xs font-bold py-10 uppercase">No coaches linked</p>
                 )}
               </div>
             )}

             {subView === 'directory' && (
               <div className="space-y-4">
                 <button onClick={() => { setEditingCoach({ name: '', specialty: '', exp: '', bio: '' }); setSubView('editCoach'); }} className="w-full p-4 border border-dashed border-white/20 rounded-2xl text-[10px] font-black uppercase text-slate-400 flex justify-center items-center gap-2"><PlusCircle size={14}/> Add Coach</button>
                 {coaches.map(c => (
                   <div key={c.id} className="p-6 bg-slate-900 rounded-[2.5rem] border border-white/5 space-y-4">
                      <div className="flex justify-between items-start">
                        <div className="flex gap-4">
                           <div className="w-12 h-12 bg-slate-800 rounded-2xl flex items-center justify-center font-bold text-slate-500">{c.name ? c.name[0] : 'C'}</div>
                           <div>
                             <h4 className="font-bold flex items-center gap-2">{c.name} <button onClick={() => { setEditingCoach(c); setSubView('editCoach'); }}><Edit3 size={12} className="text-slate-600" /></button></h4>
                             <p className="text-[10px] text-slate-400 font-bold uppercase">{c.specialty}</p>
                           </div>
                        </div>
                        <button onClick={() => toggleLink(c.id)} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase border ${linkedCoachIds.includes(c.id) ? 'bg-blue-600 border-blue-400' : 'bg-transparent border-white/10 text-slate-500'}`}>
                          {linkedCoachIds.includes(c.id) ? 'Linked' : 'Link'}
                        </button>
                      </div>
                   </div>
                 ))}
               </div>
             )}

             {subView === 'editCoach' && editingCoach && (
               <div className="space-y-4">
                  <button onClick={() => { setSubView('directory'); setEditingCoach(null); }} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black mb-4"><ChevronLeft size={16}/> Back</button>
                  <div className="bg-slate-900 p-6 rounded-[2.5rem] border border-white/5 space-y-4">
                    <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">Name</label><input type="text" value={editingCoach.name} onChange={e => setEditingCoach({...editingCoach, name: e.target.value})} className="w-full bg-slate-950 border border-white/10 p-4 rounded-xl font-bold outline-none" /></div>
                    <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">Specialty</label><input type="text" value={editingCoach.specialty} onChange={e => setEditingCoach({...editingCoach, specialty: e.target.value})} className="w-full bg-slate-950 border border-white/10 p-4 rounded-xl font-bold outline-none" /></div>
                    <div className="space-y-1"><label className="text-[9px] uppercase font-black text-slate-500 block">Exp</label><input type="text" value={editingCoach.exp} onChange={e => setEditingCoach({...editingCoach, exp: e.target.value})} className="w-full bg-slate-950 border border-white/10 p-4 rounded-xl font-bold outline-none" /></div>
                    <button onClick={manageCoach} className="w-full py-5 bg-blue-600 rounded-2xl font-black uppercase text-xs mt-4">Save to Cloud</button>
                  </div>
               </div>
             )}
          </div>
        )}

        {/* 5. SMART COURT */}
        {activeTab === 'court' && (
          <div className="p-4 h-[calc(100vh-220px)] flex flex-col">
            <div className="flex-1 relative bg-slate-900 rounded-[4rem] overflow-hidden border border-white/5 shadow-2xl">
               <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 w-full h-full object-cover grayscale opacity-20" />
               <div className="absolute inset-0 p-10 flex flex-col justify-between z-20 pointer-events-none">
                  <div className="flex justify-between items-start">
                    <div className="p-5 bg-black/60 backdrop-blur-md rounded-3xl border border-white/10">
                      <p className="text-[10px] font-black text-blue-500 uppercase mb-1 tracking-widest">{isRecording ? 'Recording' : 'Ready'}</p>
                      <p className="text-3xl font-mono font-black italic tracking-tighter leading-none">{Math.floor(timer/60).toString().padStart(2,'0')}:{(timer%60).toString().padStart(2,'0')}</p>
                    </div>
                  </div>
                  <div className="flex justify-center pointer-events-auto">
                    <button onClick={toggleCamera} className={`w-24 h-24 rounded-full border-[10px] border-black shadow-2xl flex items-center justify-center transition-all ${isRecording ? 'bg-white text-red-600' : 'bg-red-600 text-white'}`}>
                      {isRecording ? <Square fill="black" size={28} /> : <Play fill="white" size={28} className={isRTL ? 'mr-1' : 'ml-1'} />}
                    </button>
                  </div>
               </div>
            </div>
          </div>
        )}
        
        {/* 6. HEALTH & NUTRITION */}
        {activeTab === 'health' && (
          <div className="p-6 space-y-6">
             {subView === 'menu' && (
               <div className="p-8 bg-orange-600 rounded-[3rem] shadow-2xl relative overflow-hidden">
                  <Utensils className="absolute -right-4 -top-4 opacity-10 text-white" size={120} />
                  <h3 className="text-xs font-black uppercase text-white/50 mb-6 tracking-widest">Nutrition</h3>
                  <label className="w-full py-5 bg-white text-orange-600 rounded-2xl flex items-center justify-center gap-3 cursor-pointer shadow-xl">
                     <CameraIcon size={20} />
                     <span className="text-xs font-black uppercase tracking-widest">Scan Meal</span>
                     <input type="file" capture="environment" className="hidden" onChange={analyzeMeal} />
                  </label>
                  {isAnalyzing && <div className="mt-4 text-[10px] font-bold text-center animate-pulse text-white uppercase">Analyzing...</div>}
               </div>
             )}

             {subView === 'mealResult' && mealResult && (
               <div className="space-y-6">
                 <button onClick={() => setSubView('menu')} className="flex items-center gap-2 text-xs text-slate-500 uppercase font-black"><ChevronLeft size={16}/> Back</button>
                 <div className="p-8 bg-slate-900 rounded-[3rem] border border-orange-500/20 text-center space-y-6">
                    <h2 className="text-2xl font-black italic uppercase text-orange-500 leading-none">{mealResult.dish}</h2>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="p-4 bg-white/5 rounded-2xl"><p className="text-sm font-black">{mealResult.p}g</p><p className="text-[8px] text-slate-500 uppercase">Prot</p></div>
                      <div className="p-4 bg-white/5 rounded-2xl"><p className="text-sm font-black">{mealResult.c}g</p><p className="text-[8px] text-slate-500 uppercase">Carb</p></div>
                      <div className="p-4 bg-white/5 rounded-2xl"><p className="text-sm font-black">{mealResult.f}g</p><p className="text-[8px] text-slate-500 uppercase">Fat</p></div>
                    </div>
                    <p className="text-sm italic text-slate-300 leading-relaxed">"{mealResult.advice}"</p>
                 </div>
               </div>
             )}
          </div>
        )}

        {/* 7. STATS / LEADERBOARD */}
        {activeTab === 'stats' && (
          <div className="p-6 space-y-6">
             <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-4">Ranking</h2>
             <div className="bg-slate-900 rounded-[3rem] border border-white/5 overflow-hidden">
                {leaderboard.map((p, i) => (
                  <div key={p.id} className="p-6 flex items-center justify-between border-b border-white/5">
                    <div className="flex items-center gap-4">
                      <span className={`text-sm font-black italic w-6 ${i === 0 ? 'text-yellow-500' : 'text-slate-700'}`}>#{i+1}</span>
                      <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center font-black text-xs uppercase border border-white/10">{p.name[0]}</div>
                      <div><p className="text-sm font-bold uppercase">{p.name}</p><p className="text-[8px] font-black text-blue-500 tracking-[0.2em] uppercase">{p.category}</p></div>
                    </div>
                    <div className="text-right">
                       <p className="text-sm font-black italic text-white">{p.sp}</p>
                       <p className="text-[8px] font-bold text-slate-600 uppercase">Points</p>
                    </div>
                  </div>
                ))}
             </div>
          </div>
        )}
      </main>

      {/* DOCK NAV */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-sm h-20 bg-slate-950/95 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] flex items-center justify-around px-8 shadow-2xl z-[100]">
        <button onClick={() => { setActiveTab('hub'); setSubView('menu'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'hub' ? 'text-blue-500' : 'text-slate-500'}`}><Layout size={22}/></button>
        <button onClick={() => { setActiveTab('athlete'); setSubView('menu'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'athlete' ? 'text-blue-500' : 'text-slate-500'}`}><User size={22}/></button>
        <button onClick={() => setActiveTab('court')} className="relative -mt-16 group"><div className={`w-16 h-16 rounded-[1.8rem] rotate-45 flex items-center justify-center shadow-2xl border-4 border-black ${activeTab === 'court' ? 'bg-blue-600' : 'bg-slate-800'}`}><Camera size={24} className="-rotate-45 text-white" /></div></button>
        <button onClick={() => { setActiveTab('schedule'); setSubView('menu'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'schedule' ? 'text-blue-500' : 'text-slate-500'}`}><CalIcon size={22}/></button>
        <button onClick={() => { setActiveTab('coaches'); setSubView('menu'); }} className={`flex flex-col items-center gap-1 ${activeTab === 'coaches' ? 'text-blue-500' : 'text-slate-500'}`}><Users size={22}/></button>
      </nav>
    </div>
  );
}