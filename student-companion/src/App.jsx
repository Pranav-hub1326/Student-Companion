import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, Minus, BookOpen, GraduationCap, Trash2, 
  RotateCcw, Calculator, Clock, ListTodo, 
  User, Play, Pause, CheckSquare, Square,
  Sparkles, Brain, Loader2, Edit2, Save,
  ChevronRight, School
} from 'lucide-react';

// --- Mock Data & Constants ---
const GRADE_POINTS = { 'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6, 'C': 5, 'P': 4, 'F': 0 };

const INITIAL_SUBJECTS = [
  { id: 1, name: 'Applied Mathematics', attended: 12, total: 15, credits: 4, grade: 'A' },
  { id: 2, name: 'Eng. Physics', attended: 8, total: 10, credits: 3, grade: 'B+' },
  { id: 3, name: 'Digital Logic', attended: 14, total: 14, credits: 3, grade: 'O' },
];

const INITIAL_TASKS = [
  { id: 1, text: 'Final Year Project', done: false, due: 'Month End' },
  { id: 2, text: 'Physics Assignment', done: true, due: 'Today' },
];

// --- Gemini API Helper ---
const callGemini = async (prompt) => {
  const apiKey = ""; // Provided by environment
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          contents: [{ parts: [{ text: prompt }] }] 
        })
      }
    );
    const data = await response.json();
    if (data.error) throw new Error(data.error.message);
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};

// --- Helper Components (Moved OUTSIDE App) ---

const BunkStatus = ({ attended, total, target = 75 }) => {
  const currentPct = total === 0 ? 0 : (attended / total) * 100;
  
  if (total === 0) return <span className="text-gray-400 text-xs">No classes yet</span>;

  if (currentPct >= target) {
    const bunkable = Math.floor((attended / (target / 100)) - total);
    return bunkable > 0 
      ? <span className="text-green-600 text-xs font-bold">Safe to bunk: {bunkable} classes</span> 
      : <span className="text-yellow-600 text-xs font-bold">On the edge! Don't miss next.</span>;
  } else {
    const required = Math.ceil(((target / 100) * total - attended) / (1 - (target / 100)));
    return <span className="text-red-600 text-xs font-bold">Must attend next: {required} classes</span>;
  }
};

// FIXED: Defined outside the main component to prevent re-rendering focus issues
const LoginScreen = ({ profile, setProfile, onLogin }) => (
  <div className="h-full flex flex-col bg-white relative overflow-hidden">
    {/* Decorative Background Elements */}
    <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[60%] bg-indigo-600 rounded-b-[50%] z-0"></div>
    <div className="absolute top-[10%] right-[10%] w-20 h-20 bg-white/10 rounded-full z-0"></div>
    <div className="absolute top-[20%] left-[15%] w-10 h-10 bg-white/10 rounded-full z-0"></div>

    <div className="flex-1 flex flex-col justify-center px-8 relative z-10 mt-20">
      <div className="mb-10 text-center">
        <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center mx-auto mb-6 text-indigo-600">
          <GraduationCap size={40} />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Student Companion</h1>
        <p className="text-gray-500 text-sm">Your personal academic assistant</p>
      </div>

      <form onSubmit={onLogin} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Your Name</label>
          <input 
            required
            placeholder="e.g. Alex Student"
            value={profile.name}
            onChange={(e) => setProfile({...profile, name: e.target.value})}
            className="w-full p-4 bg-gray-50 rounded-xl text-gray-800 font-medium focus:ring-2 ring-indigo-500 outline-none transition-all placeholder-gray-300"
          />
        </div>
        
        <div>
          <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">University</label>
          <div className="relative">
            <School className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/>
            <input 
              required
              placeholder="e.g. Tech University"
              value={profile.university}
              onChange={(e) => setProfile({...profile, university: e.target.value})}
              className="w-full p-4 pl-11 bg-gray-50 rounded-xl text-gray-800 font-medium focus:ring-2 ring-indigo-500 outline-none transition-all placeholder-gray-300"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Branch</label>
            <input 
              required
              placeholder="CSE"
              value={profile.branch}
              onChange={(e) => setProfile({...profile, branch: e.target.value})}
              className="w-full p-4 bg-gray-50 rounded-xl text-gray-800 font-medium focus:ring-2 ring-indigo-500 outline-none transition-all placeholder-gray-300"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Sem</label>
            <input 
              required
              placeholder="6"
              value={profile.semester}
              onChange={(e) => setProfile({...profile, semester: e.target.value})}
              className="w-full p-4 bg-gray-50 rounded-xl text-gray-800 font-medium focus:ring-2 ring-indigo-500 outline-none transition-all placeholder-gray-300"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full bg-indigo-600 text-white p-4 rounded-xl font-bold text-lg shadow-lg shadow-indigo-200 hover:bg-indigo-700 active:scale-95 transition-all flex items-center justify-center gap-2 mt-6"
        >
          Get Started <ChevronRight size={20} />
        </button>
      </form>
    </div>
    
    <div className="p-6 text-center">
      <p className="text-[10px] text-gray-300">v2.0 • Built for Students</p>
    </div>
  </div>
);

// FIXED: Defined outside
const TimerTab = () => {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('focus'); // focus, short, long
  const timerRef = useRef(null);

  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => setTimeLeft(t => t > 0 ? t - 1 : 0), 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isActive]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const setTimerMode = (m, min) => {
    setIsActive(false);
    setMode(m);
    setTimeLeft(min * 60);
  };

  return (
    <div className="pb-20 flex flex-col h-full">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center text-center space-y-8 flex-1 justify-center">
        <div className="space-y-2">
          <h3 className="text-2xl font-bold text-gray-800">
            {mode === 'focus' ? 'Focus Time' : mode === 'short' ? 'Short Break' : 'Long Break'}
          </h3>
          <p className="text-sm text-gray-400">Stay productive, stay balanced.</p>
        </div>
        
        <div className="relative">
          <div className="text-7xl font-mono font-bold text-indigo-600 tracking-widest relative z-10">
            {formatTime(timeLeft)}
          </div>
          <div className="absolute -inset-4 bg-indigo-50 rounded-full opacity-50 blur-xl -z-0"></div>
        </div>

        <div className="flex gap-4">
          <button onClick={() => setIsActive(!isActive)} className="h-16 w-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-indigo-700 active:scale-95 transition-all">
            {isActive ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          <button onClick={() => { setIsActive(false); setTimeLeft(mode === 'focus' ? 25*60 : mode === 'short' ? 5*60 : 15*60); }} className="h-16 w-16 bg-gray-100 text-gray-600 rounded-2xl flex items-center justify-center hover:bg-gray-200 active:scale-95 transition-all">
            <RotateCcw size={24} />
          </button>
        </div>

        <div className="flex bg-gray-100 p-1 rounded-xl w-full max-w-xs">
          <button onClick={() => setTimerMode('focus', 25)} className={`flex-1 py-2 text-xs font-bold rounded-lg ${mode === 'focus' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>25m</button>
          <button onClick={() => setTimerMode('short', 5)} className={`flex-1 py-2 text-xs font-bold rounded-lg ${mode === 'short' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>5m</button>
          <button onClick={() => setTimerMode('long', 15)} className={`flex-1 py-2 text-xs font-bold rounded-lg ${mode === 'long' ? 'bg-white shadow text-indigo-600' : 'text-gray-500'}`}>15m</button>
        </div>
      </div>
    </div>
  );
};

// FIXED: Defined outside
const ProfileTab = ({ profile, setProfile, subjects, tasks, onLogout }) => {
  return (
    <div className="space-y-6 pb-20">
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center">
        <div className="w-24 h-24 bg-indigo-100 rounded-full mx-auto mb-4 flex items-center justify-center text-indigo-500 text-3xl font-bold uppercase">
          {profile.name ? profile.name.charAt(0) : 'S'}
        </div>
        <h2 className="text-xl font-bold text-gray-800">{profile.name || 'Student Name'}</h2>
        <p className="text-sm text-gray-500">{profile.university || 'University Name'}</p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 space-y-4">
        <h3 className="font-bold text-gray-800 border-b pb-2">Academic Details</h3>
        
        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Full Name</label>
            <input 
              value={profile.name} 
              onChange={(e) => setProfile({...profile, name: e.target.value})}
              className="w-full bg-gray-50 p-3 rounded-xl text-sm font-medium focus:ring-2 ring-indigo-100 outline-none"
            />
          </div>
          <div>
            <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">University</label>
            <input 
              value={profile.university} 
              onChange={(e) => setProfile({...profile, university: e.target.value})}
              className="w-full bg-gray-50 p-3 rounded-xl text-sm font-medium focus:ring-2 ring-indigo-100 outline-none"
            />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Semester</label>
              <input 
                value={profile.semester} 
                onChange={(e) => setProfile({...profile, semester: e.target.value})}
                className="w-full bg-gray-50 p-3 rounded-xl text-sm font-medium focus:ring-2 ring-indigo-100 outline-none"
              />
            </div>
            <div className="flex-1">
              <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Branch</label>
              <input 
                value={profile.branch} 
                onChange={(e) => setProfile({...profile, branch: e.target.value})}
                className="w-full bg-gray-50 p-3 rounded-xl text-sm font-medium focus:ring-2 ring-indigo-100 outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-gray-800">Account Actions</h3>
        </div>
        <button 
          onClick={onLogout}
          className="w-full py-3 border border-red-100 text-red-500 font-bold rounded-xl hover:bg-red-50 transition-colors text-sm"
        >
          Log Out
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState('attendance'); 
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  
  const [profile, setProfile] = useState({
    name: '',
    university: '',
    branch: '',
    semester: ''
  });
  
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newTaskName, setNewTaskName] = useState('');

  // --- Logic: Login ---
  const handleLogin = (e) => {
    e.preventDefault();
    if (profile.name.trim() === '') return; // Simple validation
    setIsLoggedIn(true);
  };

  // --- Logic: Attendance ---
  const updateAttendance = (id, field, value) => {
    const numValue = parseInt(value) || 0;
    setSubjects(prev => prev.map(sub => {
      if (sub.id !== id) return sub;
      return { ...sub, [field]: numValue };
    }));
  };

  const incrementAttendance = (id, type) => {
    setSubjects(prev => prev.map(sub => {
      if (sub.id !== id) return sub;
      if (type === 'present') return { ...sub, attended: sub.attended + 1, total: sub.total + 1 };
      if (type === 'absent') return { ...sub, total: sub.total + 1 };
      return sub;
    }));
  };

  const getPercentage = (att, tot) => tot === 0 ? 0 : Math.round((att / tot) * 100);
  const getColor = (pct) => pct >= 75 ? 'text-green-600' : pct >= 60 ? 'text-yellow-600' : 'text-red-600';

  // --- Logic: GPA ---
  const updateGradeData = (id, field, value) => {
    setSubjects(prev => prev.map(sub => sub.id === id ? { ...sub, [field]: value } : sub));
  };

  const calculateSGPA = () => {
    let totalPoints = 0, totalCredits = 0;
    subjects.forEach(sub => {
      const points = GRADE_POINTS[sub.grade] || 0;
      const credit = parseFloat(sub.credits) || 0;
      totalPoints += (points * credit);
      totalCredits += credit;
    });
    return totalCredits === 0 ? "0.00" : (totalPoints / totalCredits).toFixed(2);
  };

  // --- Logic: Tasks ---
  const addTask = () => {
    if (!newTaskName.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTaskName, done: false, due: 'Soon' }]);
    setNewTaskName('');
  };
  const toggleTask = (id) => setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  const removeTask = (id) => setTasks(tasks.filter(t => t.id !== id));
  
  const handleBreakdown = async (task) => {
      const prompt = `Break down the student task "${task.text}" into 3 actionable, bite-sized sub-steps. Return ONLY a comma-separated list.`;
      const result = await callGemini(prompt);
      if (result) {
        const subTasks = result.split(',').map(s => s.trim()).filter(s => s.length > 0);
        const newTasks = subTasks.map(text => ({
          id: Date.now() + Math.random(),
          text: `↳ ${text}`,
          done: false,
          due: 'ASAP'
        }));
        const taskIndex = tasks.findIndex(t => t.id === task.id);
        const updatedTasks = [...tasks];
        updatedTasks.splice(taskIndex + 1, 0, ...newTasks);
        setTasks(updatedTasks);
      }
    };

  // --- Logic: Subjects ---
  const addSubject = () => {
    if (!newSubjectName.trim()) return;
    setSubjects([...subjects, { id: Date.now(), name: newSubjectName, attended: 0, total: 0, credits: 3, grade: 'B' }]);
    setNewSubjectName('');
  };
  const removeSubject = (id) => setSubjects(subjects.filter(s => s.id !== id));

  // --- Main Render ---
  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-gray-50 h-[850px] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col border-[6px] border-gray-800 relative">
        
        {/* Status Bar */}
        <div className="h-8 bg-gray-800 w-full flex justify-between items-center px-6 text-[10px] text-white select-none shrink-0 z-50">
          <span className="font-medium">9:41</span>
          <div className="flex gap-1.5"><span className="opacity-70">5G</span><span>100%</span></div>
        </div>

        {/* MAIN APP CONTENT OR LOGIN SCREEN */}
        {!isLoggedIn ? (
          <LoginScreen profile={profile} setProfile={setProfile} onLogin={handleLogin} />
        ) : (
          <>
            {/* Header */}
            <div className="bg-indigo-600 p-6 pb-12 rounded-b-[2.5rem] shadow-xl z-10 relative flex-shrink-0">
              <div className="flex justify-between items-center mb-1">
                 <h1 className="text-xl font-bold text-white">Hi, {profile.name.split(' ')[0]} 👋</h1>
                 <div className="bg-indigo-500 p-1.5 rounded-full text-white"><User size={16}/></div>
              </div>
              
              <p className="text-indigo-200 text-xs mb-4">
                {activeTab === 'attendance' ? 'Track your attendance' : 
                 activeTab === 'gpa' ? 'Calculate your SGPA' : 
                 activeTab === 'tasks' ? 'Manage your tasks' :
                 activeTab === 'timer' ? 'Focus Timer' : 'Student Profile'}
              </p>
              
              {/* Quick Stats Overlay */}
              <div className="absolute -bottom-10 left-5 right-5 bg-white rounded-2xl shadow-lg p-4 flex justify-between items-center border border-indigo-50">
                <div className="text-center w-1/3 border-r border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Attend.</p>
                  <p className="text-lg font-black text-gray-800">
                    {Math.round(subjects.reduce((acc, curr) => acc + getPercentage(curr.attended, curr.total), 0) / (subjects.length || 1))}%
                  </p>
                </div>
                <div className="text-center w-1/3 border-r border-gray-100">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">SGPA</p>
                  <p className="text-lg font-black text-indigo-600">{calculateSGPA()}</p>
                </div>
                <div className="text-center w-1/3">
                  <p className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Tasks</p>
                  <p className="text-lg font-black text-rose-500">{tasks.filter(t => !t.done).length}</p>
                </div>
              </div>
            </div>

            <div className="h-14 flex-shrink-0"></div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-5 scrollbar-hide">
              
              {/* Add Subject Input (Only for Attendance/GPA) */}
              {(activeTab === 'attendance' || activeTab === 'gpa') && (
                <div className="flex gap-2 mb-6">
                  <input 
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="Add New Subject..."
                    className="flex-1 px-5 py-3 rounded-xl border-none bg-white shadow-sm text-sm focus:ring-2 ring-indigo-100 focus:outline-none font-medium placeholder-gray-300"
                    onKeyDown={(e) => e.key === 'Enter' && addSubject()}
                  />
                  <button onClick={addSubject} className="bg-gray-800 text-white px-4 rounded-xl shadow-sm active:scale-95 transition-transform flex items-center justify-center">
                    <Plus size={20} />
                  </button>
                </div>
              )}

              {activeTab === 'attendance' && (
                <div className="space-y-4 pb-20">
                  {subjects.map(sub => {
                    const pct = getPercentage(sub.attended, sub.total);
                    return (
                      <div key={sub.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 transition-all hover:shadow-md">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="font-bold text-gray-800 text-lg">{sub.name}</h3>
                          <div className={`text-xl font-black ${getColor(pct)}`}>{pct}%</div>
                        </div>
                        
                        <div className="mb-4">
                          <BunkStatus attended={sub.attended} total={sub.total} />
                        </div>

                        {/* Progress Bar */}
                        <div className="w-full h-2.5 bg-gray-100 rounded-full mb-5 overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-500 ${pct >= 75 ? 'bg-green-500' : pct >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }}></div>
                        </div>

                        {/* Input Controls */}
                        <div className="bg-gray-50 rounded-xl p-3 mb-3 grid grid-cols-2 gap-4">
                          <div>
                             <label className="text-[10px] uppercase text-gray-400 font-bold mb-1 block">Attended</label>
                             <input 
                               type="number" 
                               value={sub.attended} 
                               onChange={(e) => updateAttendance(sub.id, 'attended', e.target.value)}
                               className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1 text-sm font-bold text-gray-700 focus:border-indigo-500 outline-none"
                             />
                          </div>
                          <div>
                             <label className="text-[10px] uppercase text-gray-400 font-bold mb-1 block">Total</label>
                             <input 
                               type="number" 
                               value={sub.total} 
                               onChange={(e) => updateAttendance(sub.id, 'total', e.target.value)}
                               className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1 text-sm font-bold text-gray-700 focus:border-indigo-500 outline-none"
                             />
                          </div>
                        </div>

                        <div className="flex justify-between items-center">
                          <button onClick={() => removeSubject(sub.id)} className="p-2 text-gray-300 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                          <div className="flex gap-3">
                             <button onClick={() => incrementAttendance(sub.id, 'absent')} className="flex items-center gap-1 px-4 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors border border-red-100"><Minus size={14} /> Missed</button>
                            <button onClick={() => incrementAttendance(sub.id, 'present')} className="flex items-center gap-1 px-4 py-2 rounded-xl bg-green-50 text-green-600 text-xs font-bold hover:bg-green-100 transition-colors border border-green-100"><Plus size={14} /> Attended</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {activeTab === 'gpa' && (
                <div className="space-y-4 pb-20">
                  {subjects.map(sub => (
                    <div key={sub.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <h3 className="font-bold text-gray-800 text-base">{sub.name}</h3>
                        <button onClick={() => removeSubject(sub.id)} className="text-gray-300 hover:text-red-500"><Trash2 size={18} /></button>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex-1">
                          <label className="text-[10px] uppercase text-gray-400 font-bold mb-1 block">Credits</label>
                          <input type="number" value={sub.credits} onChange={(e) => updateGradeData(sub.id, 'credits', e.target.value)} className="w-full bg-gray-50 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 ring-indigo-100 outline-none transition-all" />
                        </div>
                        <div className="flex-1">
                          <label className="text-[10px] uppercase text-gray-400 font-bold mb-1 block">Grade</label>
                          <select value={sub.grade} onChange={(e) => updateGradeData(sub.id, 'grade', e.target.value)} className="w-full bg-gray-50 rounded-lg px-3 py-2 text-sm font-medium focus:ring-2 ring-indigo-100 outline-none transition-all">
                            {Object.keys(GRADE_POINTS).map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'tasks' && (
                <div className="space-y-4 pb-20">
                  <div className="flex gap-2 mb-4">
                    <input 
                      value={newTaskName}
                      onChange={(e) => setNewTaskName(e.target.value)}
                      placeholder="Add New Task..."
                      className="flex-1 px-5 py-3 rounded-xl border-none bg-white shadow-sm text-sm focus:ring-2 ring-indigo-100 focus:outline-none font-medium"
                      onKeyDown={(e) => e.key === 'Enter' && addTask()}
                    />
                    <button onClick={addTask} className="bg-indigo-600 text-white px-4 rounded-xl shadow-sm active:scale-95 transition-transform flex items-center justify-center">
                      <Plus size={20} />
                    </button>
                  </div>

                  {tasks.map(task => (
                    <div key={task.id} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${task.done ? 'bg-gray-50 border-gray-100' : 'bg-white border-gray-100 shadow-sm'}`}>
                      <button onClick={() => toggleTask(task.id)} className={`flex-shrink-0 transition-colors ${task.done ? 'text-green-500' : 'text-gray-300 hover:text-indigo-500'}`}>
                        {task.done ? <CheckSquare size={24} /> : <Square size={24} />}
                      </button>
                      <div className="flex-1 overflow-hidden">
                        <p className={`font-medium text-sm truncate ${task.done ? 'text-gray-400 line-through' : 'text-gray-800'}`}>{task.text}</p>
                        {!task.done && <p className="text-[10px] text-indigo-400 font-bold mt-0.5">Due: {task.due}</p>}
                      </div>
                      
                      {!task.done && !task.text.startsWith('↳') && (
                        <button 
                          onClick={() => handleBreakdown(task)}
                          className="p-2 rounded-full text-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                        >
                          <Sparkles size={18} />
                        </button>
                      )}
                      
                      <button onClick={() => removeTask(task.id)} className="text-gray-300 hover:text-red-500 p-1">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'timer' && <TimerTab />}
              {
                activeTab === 'profile' && 
                <ProfileTab 
                  profile={profile} 
                  setProfile={setProfile} 
                  subjects={subjects} 
                  tasks={tasks} 
                  onLogout={() => setIsLoggedIn(false)} 
                />
              }

            </div>

            {/* Bottom Navigation Bar */}
            <div className="absolute bottom-0 w-full bg-white/95 backdrop-blur-xl border-t border-gray-200 flex shadow-[0_-5px_20px_rgba(0,0,0,0.05)] z-20 pb-2 pt-1">
              <button onClick={() => setActiveTab('attendance')} className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 transition-all ${activeTab === 'attendance' ? 'text-indigo-600 -translate-y-1' : 'text-gray-400 hover:bg-gray-50'}`}>
                <BookOpen size={22} strokeWidth={activeTab === 'attendance' ? 2.5 : 2} />
                <span className="text-[9px] font-bold tracking-wide uppercase">Attend</span>
              </button>
              <button onClick={() => setActiveTab('gpa')} className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 transition-all ${activeTab === 'gpa' ? 'text-indigo-600 -translate-y-1' : 'text-gray-400 hover:bg-gray-50'}`}>
                <GraduationCap size={22} strokeWidth={activeTab === 'gpa' ? 2.5 : 2} />
                <span className="text-[9px] font-bold tracking-wide uppercase">Grades</span>
              </button>
              <button onClick={() => setActiveTab('tasks')} className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 transition-all ${activeTab === 'tasks' ? 'text-indigo-600 -translate-y-1' : 'text-gray-400 hover:bg-gray-50'}`}>
                <ListTodo size={22} strokeWidth={activeTab === 'tasks' ? 2.5 : 2} />
                <span className="text-[9px] font-bold tracking-wide uppercase">Tasks</span>
              </button>
              <button onClick={() => setActiveTab('timer')} className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 transition-all ${activeTab === 'timer' ? 'text-indigo-600 -translate-y-1' : 'text-gray-400 hover:bg-gray-50'}`}>
                <Clock size={22} strokeWidth={activeTab === 'timer' ? 2.5 : 2} />
                <span className="text-[9px] font-bold tracking-wide uppercase">Timer</span>
              </button>
              <button onClick={() => setActiveTab('profile')} className={`flex-1 py-3 flex flex-col items-center justify-center gap-1 transition-all ${activeTab === 'profile' ? 'text-indigo-600 -translate-y-1' : 'text-gray-400 hover:bg-gray-50'}`}>
                <User size={22} strokeWidth={activeTab === 'profile' ? 2.5 : 2} />
                <span className="text-[9px] font-bold tracking-wide uppercase">Profile</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}