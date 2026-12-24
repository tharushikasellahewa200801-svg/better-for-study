import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity, ArrowLeft, ArrowRight, Award, BookMarked, BookOpen, Bookmark, CalendarDays,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Download,
  FileText, Flame, GraduationCap, Home, Lightbulb, ListChecks, Menu, Moon, NotebookPen,
  Play, Plus, RotateCcw, Search, Send, Settings2, ShieldCheck, Sun, Target, Trash2,
  Trophy, Upload, X, Zap, BrainCircuit, Workflow, Gauge, Droplets, CircuitBoard,
  Wrench, ClipboardList, ExternalLink, Pause, RotateCw
} from 'lucide-react';
import content from './content.json';

const STORAGE = 'et-study-space-v3';
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const safeRead = () => {
  const legacy = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
  try {
    const stored = localStorage.getItem(STORAGE);
    const raw = stored ? JSON.parse(stored) : {
      done: legacy('et2-done', []), bookmarks: legacy('et2-book', []),
      notes: legacy('et2-notes', []), chat: legacy('et2-chat', []),
      dark: legacy('et2-dark', false),
    };
    return {
      done: Array.isArray(raw.done) ? raw.done : [],
      bookmarks: Array.isArray(raw.bookmarks) ? raw.bookmarks : [],
      notes: Array.isArray(raw.notes) ? raw.notes : [],
      tasks: Array.isArray(raw.tasks) ? raw.tasks : [],
      chat: Array.isArray(raw.chat) ? raw.chat : [],
      dark: Boolean(raw.dark),
      goal: Number.isFinite(raw.goal) ? raw.goal : 2,
      preferredGrade: ['12', '13', 'all'].includes(raw.preferredGrade) ? raw.preferredGrade : 'all',
      dailyLog: raw.dailyLog && typeof raw.dailyLog === 'object' ? raw.dailyLog : {},
    };
  } catch {
    return { done: [], bookmarks: [], notes: [], tasks: [], chat: [], dark: false, goal: 2, preferredGrade: 'all', dailyLog: {} };
  }
};
const fmtDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ''))) return value || '';
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('si-LK', { day: 'numeric', month: 'short', year: 'numeric' });
};
const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);
const navItems = [
  { id: 'home', label: 'මුල් පිටුව', icon: Home, group: 'ඉගෙනීම' },
  { id: 'syllabus', label: 'විෂය නිර්දේශය', icon: ListChecks },
  { id: 'lessons', label: 'පාඩම් පුස්තකාලය', icon: BookOpen },
  { id: 'practice', label: 'ප්‍රශ්න පුහුණුව', icon: ClipboardList },
  { id: 'lab', label: 'Interactive Lab', icon: Workflow },
  { id: 'planner', label: 'Study Planner', icon: CalendarDays, group: 'මගේ අවකාශය' },
  { id: 'notes', label: 'මගේ සටහන්', icon: NotebookPen },
  { id: 'tutor', label: 'AI සිංහල ගුරුවරයා', icon: BrainCircuit, group: 'සහාය' },
  { id: 'resources', label: 'නිල මූලාශ්‍ර', icon: FileText },
];

export default function App() {
  const saved = useRef(safeRead()).current;
  const [page, setPage] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [dark, setDark] = useState(saved.dark);
  const [grade, setGrade] = useState(saved.preferredGrade);
  const [globalSearch, setGlobalSearch] = useState('');
  const [done, setDone] = useState(saved.done);
  const [bookmarks, setBookmarks] = useState(saved.bookmarks);
  const [notes, setNotes] = useState(saved.notes);
  const [tasks, setTasks] = useState(saved.tasks);
  const [chat, setChat] = useState(saved.chat);
  const [dailyGoal, setDailyGoal] = useState(saved.goal);
  const [dailyLog, setDailyLog] = useState(saved.dailyLog);
  const [expandedUnit, setExpandedUnit] = useState('');
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [lessonGrade, setLessonGrade] = useState('all');
  const [lessonSearch, setLessonSearch] = useState('');
  const [qGrade, setQGrade] = useState('all');
  const [qUnit, setQUnit] = useState('all');
  const [qOrder, setQOrder] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [qChoice, setQChoice] = useState(null);
  const [qChecked, setQChecked] = useState(false);
  const [qScore, setQScore] = useState(0);
  const [qResults, setQResults] = useState([]);
  const [qFinished, setQFinished] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteUnit, setNoteUnit] = useState('');
  const [noteSearch, setNoteSearch] = useState('');
  const [taskText, setTaskText] = useState('');
  const [taskDate, setTaskDate] = useState(todayISO());
  const [taskGrade, setTaskGrade] = useState('12');
  const [tutorPrompt, setTutorPrompt] = useState('');
  const [tutorBusy, setTutorBusy] = useState(false);
  const [tutorError, setTutorError] = useState('');
  const [tutorStatus, setTutorStatus] = useState('checking');
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(6);
  const [switchOn, setSwitchOn] = useState(true);
  const [engineStep, setEngineStep] = useState(0);
  const [pumpFlow, setPumpFlow] = useState(50);
  const [surveyBS, setSurveyBS] = useState(1.25);
  const [surveyRL, setSurveyRL] = useState(100);
  const [timerMode, setTimerMode] = useState('focus');
  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerLogged, setTimerLogged] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const importRef = useRef(null);

  const persist = (patch) => {
    const current = JSON.parse(localStorage.getItem(STORAGE) || '{}');
    localStorage.setItem(STORAGE, JSON.stringify({
      ...current, done, bookmarks, notes, tasks, chat, dark, goal: dailyGoal,
      preferredGrade: grade, dailyLog, ...patch,
    }));
  };

  useEffect(() => {
    localStorage.setItem(STORAGE, JSON.stringify({ done, bookmarks, notes, tasks, chat, dark, goal: dailyGoal, preferredGrade: grade, dailyLog }));
  }, [done, bookmarks, notes, tasks, chat, dark, dailyGoal, grade, dailyLog]);

  useEffect(() => {
    let active = true;
    fetch('/api/health').then(r => r.json()).then(data => { if (active) setTutorStatus(data.configured ? 'ready' : 'missing-key'); })
      .catch(() => { if (active) setTutorStatus('offline'); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = window.setInterval(() => {
      setTimerSeconds(current => {
        if (current <= 1) {
          window.clearInterval(id);
          setTimerRunning(false);
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const lessons = content.lessons || [];
  const syllabus = content.syllabus || [];
  const questions = content.questions || [];
  const visibleLessons = useMemo(() => lessons.filter(item =>
    (lessonGrade === 'all' || item.grade === lessonGrade) &&
    (grade === 'all' || item.grade === grade || lessonGrade !== 'all') &&
    `${item.title} ${item.topic} ${item.body}`.toLowerCase().includes(lessonSearch.toLowerCase()) &&
    (!globalSearch || `${item.title} ${item.topic} ${item.body}`.toLowerCase().includes(globalSearch.toLowerCase()) || page !== 'lessons')
  ), [lessons, lessonGrade, lessonSearch, globalSearch, grade, page]);
  const filteredQuestions = useMemo(() => questions.filter(item =>
    (qGrade === 'all' || item.grade === qGrade) && (qUnit === 'all' || `${item.grade}-${item.unit}` === qUnit)
  ), [questions, qGrade, qUnit]);
  const activeQuestions = qOrder ? qOrder.map(id => filteredQuestions.find(q => q.id === id)).filter(Boolean) : filteredQuestions;
  const activeQuestion = activeQuestions[qIndex];
  const completedCount = done.filter(id => lessons.some(l => l.id === id)).length;
  const progress = lessons.length ? Math.round(completedCount / lessons.length * 100) : 0;
  const todayTasks = tasks.filter(task => task.date === todayISO());
  const todayDone = todayTasks.filter(task => task.done).length;
  const todayMinutes = dailyLog[todayISO()] || 0;
  const focusProgress = Math.min(100, Math.round((todayMinutes / (dailyGoal * 60)) * 100));
  const bookmarkedLessons = lessons.filter(l => bookmarks.includes(l.id));

  const go = (id) => { setPage(id); setMobileMenu(false); setGlobalSearch(''); setSelectedLesson(null); };
  const markLesson = (id) => setDone(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const toggleBookmark = (id) => setBookmarks(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const activeUnitForQuestion = (item) => syllabus.find(u => u.grade === item.grade && u.code === item.unit);

  const resetQuiz = (shuffleQuestions = false) => {
    const list = shuffleQuestions ? shuffle(filteredQuestions) : filteredQuestions;
    setQOrder(shuffleQuestions ? list.map(q => q.id) : null);
    setQIndex(0); setQChoice(null); setQChecked(false); setQScore(0); setQResults([]); setQFinished(false);
  };
  const checkAnswer = () => {
    if (qChoice === null || qChecked || !activeQuestion) return;
    const correct = qChoice === activeQuestion.answer;
    if (correct) setQScore(score => score + 1);
    setQResults(results => [...results, { id: activeQuestion.id, choice: qChoice, correct }]);
    setQChecked(true);
  };
  const nextQuestion = () => {
    if (qIndex + 1 >= activeQuestions.length) setQFinished(true);
    else { setQIndex(index => index + 1); setQChoice(null); setQChecked(false); }
  };

  const addNote = () => {
    if (!noteText.trim()) return;
    const unit = syllabus.find(u => `${u.grade}-${u.code}` === noteUnit);
    const next = [{ id: crypto.randomUUID?.() || String(Date.now()), text: noteText.trim(), unit: noteUnit, unitTitle: unit?.title || 'සාමාන්‍ය සටහන', date: todayISO(), pinned: false }, ...notes];
    setNotes(next); setNoteText('');
  };
  const filteredNotes = notes.filter(n => `${n.text} ${n.unitTitle || ''}`.toLowerCase().includes(noteSearch.toLowerCase()));
  const addTask = () => {
    if (!taskText.trim()) return;
    setTasks(old => [{ id: crypto.randomUUID?.() || String(Date.now()), text: taskText.trim(), date: taskDate, grade: taskGrade, done: false }, ...old]);
    setTaskText('');
  };
  const updateStudyMinutes = (minutes) => setDailyLog(old => ({ ...old, [todayISO()]: (old[todayISO()] || 0) + minutes }));

  const askTutor = async () => {
    if (!tutorPrompt.trim() || tutorBusy) return;
    const userMessage = { role: 'user', content: tutorPrompt.trim() };
    const nextChat = [...chat, userMessage];
    setChat(nextChat); setTutorPrompt(''); setTutorBusy(true); setTutorError('');
    try {
      const response = await fetch('/api/tutor', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextChat.slice(-10), grade: grade === 'all' ? '12 සහ 13' : grade }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'AI සේවාවට සම්බන්ධ විය නොහැක.');
      setChat(old => [...old, { role: 'assistant', content: data.answer }]);
    } catch (error) {
      setTutorError(error.message || 'AI සේවාව දැනට නොමැත.');
    } finally { setTutorBusy(false); }
  };

  const exportBackup = () => {
    const file = new Blob([JSON.stringify({ version: 3, exportedAt: new Date().toISOString(), done, bookmarks, notes, tasks, chat, dark, dailyGoal, grade, dailyLog }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(file); const link = document.createElement('a');
    link.href = url; link.download = `et-study-space-backup-${todayISO()}.json`; link.click(); URL.revokeObjectURL(url);
  };
  const importBackup = async (file) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || typeof data !== 'object') throw new Error('Invalid backup');
      setDone(Array.isArray(data.done) ? data.done : []);
      setBookmarks(Array.isArray(data.bookmarks) ? data.bookmarks : []);
      setNotes(Array.isArray(data.notes) ? data.notes : []);
      setTasks(Array.isArray(data.tasks) ? data.tasks : []);
      setChat(Array.isArray(data.chat) ? data.chat : []);
      setDailyGoal(Number(data.dailyGoal || 2));
      setDailyLog(data.dailyLog && typeof data.dailyLog === 'object' ? data.dailyLog : {});
      alert('Backup එක සාර්ථකව ලබාගත්තා.');
    } catch { alert('Backup ගොනුව කියවීමට නොහැක.'); }
    if (importRef.current) importRef.current.value = '';
  };

  const changeTimerMode = (mode) => { setTimerMode(mode); setTimerRunning(false); setTimerLogged(false); setTimerSeconds(mode === 'focus' ? 25 * 60 : 5 * 60); };
  const resetTimer = () => { setTimerRunning(false); setTimerLogged(false); setTimerSeconds(timerMode === 'focus' ? 25 * 60 : 5 * 60); };
  const timerLabel = `${String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:${String(timerSeconds % 60).padStart(2, '0')}`;

  return (
    <div className={`app-shell ${dark ? 'dark' : ''}`}>
      <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><GraduationCap size={23} /></div>
          <div><strong>ET Study Space</strong><small>A/L ENGINEERING TECHNOLOGY</small></div>
          <button className="icon-btn mobile-close" onClick={() => setMobileMenu(false)} aria-label="Close menu"><X size={18}/></button>
        </div>
        <div className="nav-scroll">
          {navItems.map((item, i) => <React.Fragment key={item.id}>
            {item.group && <div className="nav-group-label">{item.group}</div>}
            <button className={`nav-link ${page === item.id ? 'active' : ''}`} onClick={() => go(item.id)}>
              <item.icon size={18}/><span>{item.label}</span>{page === item.id && <i/>}
            </button>
          </React.Fragment>)}
        </div>
        <div className="sidebar-bottom">
          <div className="side-progress">
            <div className="side-progress-top"><span>ඔබේ පාඩම් ප්‍රගතිය</span><b>{progress}%</b></div>
            <div className="progress-track"><i style={{ width: `${progress}%` }}/></div>
            <small>{completedCount} / {lessons.length} පාඩම්</small>
          </div>
          <button className="nav-link" onClick={exportBackup}><Download size={18}/><span>Backup ලබාගන්න</span></button>
          <button className="nav-link" onClick={() => setShowSettings(true)}><Settings2 size={18}/><span>සැකසුම්</span></button>
          <button className="theme-toggle" onClick={() => setDark(v => !v)}>{dark ? <Sun size={17}/> : <Moon size={17}/>} {dark ? 'Light mode' : 'Dark mode'}</button>
        </div>
      </aside>

      {mobileMenu && <button className="mobile-scrim" onClick={() => setMobileMenu(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-btn mobile-menu-btn" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div className="breadcrumb"><span>ET Study Space</span><ChevronRight size={14}/><b>{navItems.find(x => x.id === page)?.label || 'මුල් පිටුව'}</b></div>
          </div>
          <div className="topbar-actions">
            <div className="top-search"><Search size={16}/><input value={globalSearch} onChange={e => setGlobalSearch(e.target.value)} placeholder="සොයන්න..." onKeyDown={e => e.key === 'Enter' && go('lessons')}/></div>
            <button className="grade-pill" onClick={() => setGrade(g => g === '12' ? '13' : g === '13' ? 'all' : '12')}>Grade {grade === 'all' ? '12 + 13' : grade}</button>
            <div className="avatar-small">ET</div>
          </div>
        </header>

        <div className="page-wrap">
          {page === 'home' && <>
            <section className="welcome-row">
              <div><div className="eyebrow">YOUR ENGINEERING TECHNOLOGY LEARNING SPACE</div><h1>ආයුබෝවන්! <span>🌸</span></h1><p>අද ඉගෙනගන්නා කුඩා පියවර හෙට ලොකු ජයග්‍රහණයක් වේවි.</p></div>
              <div className="date-chip"><CalendarDays size={17}/>{new Date().toLocaleDateString('si-LK', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
            </section>
            <section className="hero-panel">
              <div className="hero-copy"><span className="hero-kicker"><SparkleDot/> A/L ENGINEERING TECHNOLOGY · සිංහල</span><h2>තේරුම් ගනිමු.<br/><em>පුහුණු වෙමු.</em> ජයගමු.</h2><p>විෂය නිර්දේශය, සරල පාඩම්, ප්‍රශ්න පුහුණුව සහ අන්තර්ක්‍රියාකාරී ඉංජිනේරු ආකෘති එකම තැනකින්.</p><div className="hero-actions"><button className="btn btn-white" onClick={() => go('lessons')}>පාඩම් අරඹන්න <ArrowRight size={17}/></button><button className="btn btn-outline-white" onClick={() => go('practice')}>ප්‍රශ්න පුහුණුව</button></div></div>
              <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-gear"><Wrench size={54}/></div><span className="floating-tag tag-top">DESIGN</span><span className="floating-tag tag-bottom">BUILD · LEARN</span><span className="spark s1">✦</span><span className="spark s2">✧</span></div>
            </section>
            <section className="stat-grid">
              <StatCard icon={BookOpen} label="පාඩම් එකතු" value={lessons.length} sub="Sinhala lessons" tone="pink"/>
              <StatCard icon={CheckCircle2} label="සම්පූර්ණ කළ" value={completedCount} sub={`${progress}% complete`} tone="green"/>
              <StatCard icon={ClipboardList} label="පුහුණු ප්‍රශ්න" value={questions.length} sub="Original practice" tone="blue"/>
              <StatCard icon={Bookmark} label="සුරැකි පාඩම්" value={bookmarks.length} sub="Your library" tone="gold"/>
            </section>
            <div className="dashboard-grid">
              <section className="panel focus-panel">
                <div className="panel-heading"><div><div className="eyebrow">TODAY'S FOCUS</div><h3>අද ඉගෙනීමේ ඉලක්කය</h3></div><Target size={21}/></div>
                <div className="focus-body"><div className="focus-ring" style={{'--p': `${focusProgress}%`}}><div><b>{focusProgress}%</b><small>අද ඉලක්කය</small></div></div><div className="focus-details"><h4>{todayMinutes} / {dailyGoal * 60} මිනිත්තු</h4><p>අද ඉගෙනීමට ගත කළ කාලය</p><div className="goal-edit"><label>දිනපතා ඉලක්කය</label><div><button onClick={() => setDailyGoal(g => Math.max(1, g - 1))}>−</button><b>{dailyGoal} පැය</b><button onClick={() => setDailyGoal(g => Math.min(8, g + 1))}>+</button></div></div></div></div>
                <div className="focus-footer"><span><CheckCircle2 size={15}/> අද කළ යුතු වැඩ {todayDone}/{todayTasks.length}</span><button className="text-btn" onClick={() => go('planner')}>Planner බලන්න <ArrowRight size={14}/></button></div>
              </section>
              <section className="panel timer-panel">
                <div className="panel-heading"><div><div className="eyebrow">POMODORO TIMER</div><h3>අවධානයෙන් ඉගෙනගන්න</h3></div><Clock3 size={21}/></div>
                <div className="timer-tabs"><button className={timerMode === 'focus' ? 'selected' : ''} onClick={() => changeTimerMode('focus')}>Focus 25</button><button className={timerMode === 'break' ? 'selected' : ''} onClick={() => changeTimerMode('break')}>Break 5</button></div>
                <div className="timer-clock">{timerLabel}</div>
                <div className="timer-buttons"><button className="btn btn-primary" onClick={() => { if (timerSeconds === 0) resetTimer(); else setTimerRunning(v => !v); }}>{timerRunning ? <Pause size={16}/> : <Play size={16}/>} {timerRunning ? 'නවත්වන්න' : 'ආරම්භ කරන්න'}</button><button className="icon-btn" onClick={resetTimer} aria-label="Reset timer"><RotateCcw size={17}/></button></div>
                <small className="muted center">Focus session එක අවසන් වූ පසු ඉගෙනුම් කාලය සටහන් කරන්න.</small>
                {!timerRunning && timerSeconds === 0 && timerMode === 'focus' && !timerLogged && <button className="text-btn center-btn" onClick={() => { updateStudyMinutes(25); setTimerLogged(true); }}>අදට මිනිත්තු 25 එකතු කරන්න</button>}
              </section>
            </div>
            <section className="section-block"><SectionHeading eyebrow="YOUR ROADMAP" title="විෂය නිර්දේශය අනුව යමු" action="සියල්ල බලන්න" onAction={() => go('syllabus')}/><div className="unit-preview-grid">{syllabus.filter(u => grade === 'all' || u.grade === grade).slice(0, 4).map(unit => <UnitPreview key={`${unit.grade}-${unit.code}`} unit={unit} onClick={() => { setExpandedUnit(`${unit.grade}-${unit.code}`); go('syllabus'); }}/>)}</div></section>
            <section className="section-block"><SectionHeading eyebrow="PICK UP WHERE YOU LEFT" title="අද පාඩමක් තෝරගන්න" action="සියලු පාඩම්" onAction={() => go('lessons')}/><div className="lesson-grid">{lessons.slice(0, 3).map(lesson => <LessonCard key={lesson.id} lesson={lesson} done={done.includes(lesson.id)} saved={bookmarks.includes(lesson.id)} onOpen={() => setSelectedLesson(lesson)} onSave={() => toggleBookmark(lesson.id)}/>)}</div></section>
            <div className="notice-bar"><ShieldCheck size={20}/><p>මෙහි පාඩම් සහ ප්‍රශ්න අධ්‍යයන සහාය සඳහා සකස් කළ අන්තර්ගතයකි. නිල විභාග ප්‍රශ්න හෝ NIE විසින් නිකුත් කළ සම්පූර්ණ පෙළපොතක් ලෙස නොසලකන්න.</p></div>
          </>}

          {page === 'syllabus' && <>
            <PageHeader eyebrow="OFFICIAL CURRICULUM MAP" title="විෂය නිර්දේශය" desc="NIE විසින් ප්‍රකාශිත A/L Engineering Technology විෂය නිර්දේශයේ Grade 12 සහ Grade 13 නිපුණතා ඒකක අනුව සැකසූ මාර්ග සිතියම." />
            <div className="filter-row"><div className="segmented"><button className={grade === 'all' ? 'active' : ''} onClick={() => setGrade('all')}>ශ්‍රේණි දෙකම</button><button className={grade === '12' ? 'active' : ''} onClick={() => setGrade('12')}>Grade 12</button><button className={grade === '13' ? 'active' : ''} onClick={() => setGrade('13')}>Grade 13</button></div><span className="muted">{syllabus.filter(u => grade === 'all' || u.grade === grade).length} නිපුණතා ඒකක</span></div>
            <div className="syllabus-grid">{syllabus.filter(u => grade === 'all' || u.grade === grade).map(unit => {
              const id = `${unit.grade}-${unit.code}`; const unitLessons = lessons.filter(l => l.grade === unit.grade && l.unit === unit.code); const unitDone = unitLessons.filter(l => done.includes(l.id)).length;
              return <article className={`syllabus-card ${expandedUnit === id ? 'expanded' : ''}`} key={id}>
                <button className="syllabus-card-head" onClick={() => setExpandedUnit(expandedUnit === id ? '' : id)}><div className="unit-code">{unit.grade}.{unit.code}</div><div className="syllabus-title"><span>GRADE {unit.grade} · {unit.periods} PERIODS</span><h3>{unit.title}</h3><small>{unit.topics.length} උපමාතෘකා · {unitLessons.length} අදාළ පාඩම්</small></div><ChevronDown className="expand-chevron" size={19}/></button>
                <div className="unit-mini-progress"><i style={{width: `${unitLessons.length ? unitDone / unitLessons.length * 100 : 0}%`}}/></div>
                {expandedUnit === id && <div className="syllabus-detail"><h4>උපමාතෘකා (Topics)</h4><ol>{unit.topics.map(t => <li key={t}>{t}</li>)}</ol><div className="syllabus-foot"><span>නිල නිර්දේශිත කාලවේද: {unit.periods}</span><button className="text-btn" onClick={() => { setLessonGrade(unit.grade); setLessonSearch(''); go('lessons'); }}>අදාළ පාඩම් බලන්න <ArrowRight size={14}/></button></div></div>}
              </article>;
            })}</div>
            <div className="source-strip"><FileText size={19}/><div><b>මූලාශ්‍රය: NIE A/L Engineering Technology Syllabus</b><small>නිල ලේඛනය සහ නව සංශෝධන NIE වෙතින් පරීක්ෂා කරන්න.</small></div><a href="https://nie.lk/pdffiles/tg/sALSyl%20EngTec.pdf" target="_blank" rel="noreferrer">PDF විවෘත කරන්න <ExternalLink size={14}/></a></div>
          </>}

          {page === 'lessons' && <>
            <PageHeader eyebrow="SINHALA LESSON LIBRARY" title="පාඩම් පුස්තකාලය" desc="සරල සිංහල පැහැදිලි කිරීම්, English technical terms, උදාහරණ සහ මතක තබාගත යුතු කරුණු." />
            <div className="filter-row lesson-filter"><div className="segmented"><button className={lessonGrade === 'all' ? 'active' : ''} onClick={() => setLessonGrade('all')}>සියල්ල</button><button className={lessonGrade === '12' ? 'active' : ''} onClick={() => setLessonGrade('12')}>Grade 12</button><button className={lessonGrade === '13' ? 'active' : ''} onClick={() => setLessonGrade('13')}>Grade 13</button><button className={lessonGrade === 'saved' ? 'active' : ''} onClick={() => setLessonGrade('saved')}>සුරැකි</button></div><div className="inline-search"><Search size={16}/><input value={lessonSearch} onChange={e => setLessonSearch(e.target.value)} placeholder="පාඩමක් සොයන්න..."/></div></div>
            <div className="lesson-grid">{(lessonGrade === 'saved' ? bookmarkedLessons : visibleLessons).map(lesson => <LessonCard key={lesson.id} lesson={lesson} done={done.includes(lesson.id)} saved={bookmarks.includes(lesson.id)} onOpen={() => setSelectedLesson(lesson)} onSave={() => toggleBookmark(lesson.id)}/>)}</div>
            {!(lessonGrade === 'saved' ? bookmarkedLessons : visibleLessons).length && <EmptyState icon={BookOpen} title="ගැළපෙන පාඩම් හමු නොවීය" desc="වෙනත් ශ්‍රේණියක් හෝ සෙවුම් වචනයක් භාවිතා කරන්න."/>}
            <p className="footnote">දැනට මෙම පුස්තකාලයේ {lessons.length} ආරම්භක පාඩම් ඇත. සියලුම විෂය නිර්දේශ උපමාතෘකා සඳහා සම්පූර්ණ පාඩම් අන්තර්ගතයක් මෙහි තවම ඇතුළත් නොවේ.</p>
          </>}

          {page === 'practice' && <>
            <PageHeader eyebrow="PRACTICE & REVIEW" title="ප්‍රශ්න පුහුණුව" desc="MCQ උත්සාහ කරන්න, පිළිතුරු විමසා බලන්න, අවසානයේ ඔබේ ලකුණු සහ වැරදුණු ප්‍රශ්න නැවත සමාලෝචනය කරන්න." />
            <div className="filter-row practice-filters"><div className="segmented"><button className={qGrade === 'all' ? 'active' : ''} onClick={() => {setQGrade('all');setQUnit('all');resetQuiz();}}>සියල්ල</button><button className={qGrade === '12' ? 'active' : ''} onClick={() => {setQGrade('12');setQUnit('all');resetQuiz();}}>Grade 12</button><button className={qGrade === '13' ? 'active' : ''} onClick={() => {setQGrade('13');setQUnit('all');resetQuiz();}}>Grade 13</button></div><select value={qUnit} onChange={e => {setQUnit(e.target.value);resetQuiz();}}><option value="all">සියලු ඒකක</option>{syllabus.filter(u => qGrade === 'all' || u.grade === qGrade).map(u => <option key={`${u.grade}-${u.code}`} value={`${u.grade}-${u.code}`}>{u.grade}.{u.code} · {u.title}</option>)}</select><button className="btn btn-soft" onClick={() => resetQuiz(true)}><RotateCw size={15}/> අනුපිළිවෙළ වෙනස් කරන්න</button></div>
            {!qFinished && activeQuestion ? <div className="quiz-layout"><div className="quiz-card">
              <div className="quiz-topline"><span className="eyebrow">ORIGINAL PRACTICE QUESTION</span><span className="quiz-count">{qIndex + 1} / {activeQuestions.length}</span></div>
              <div className="quiz-progress"><i style={{width: `${(qIndex + 1) / Math.max(activeQuestions.length,1) * 100}%`}}/></div>
              <div className="question-meta"><span>ශ්‍රේණිය {activeQuestion.grade}</span><span>{activeUnitForQuestion(activeQuestion)?.title || `ඒකක ${activeQuestion.unit}`}</span></div>
              <h2>{activeQuestion.question}</h2>
              <div className="answer-options">{activeQuestion.options.map((option, index) => <button key={index} disabled={qChecked} className={`answer-option ${qChoice === index ? 'chosen' : ''} ${qChecked && index === activeQuestion.answer ? 'is-correct' : ''} ${qChecked && qChoice === index && qChoice !== activeQuestion.answer ? 'is-wrong' : ''}`} onClick={() => setQChoice(index)}><b>{String.fromCharCode(65 + index)}</b><span>{option}</span>{qChecked && index === activeQuestion.answer && <CheckCircle2 size={17}/>}</button>)}</div>
              {qChecked && <div className={`answer-explanation ${qChoice === activeQuestion.answer ? 'right' : 'wrong'}`}><b>{qChoice === activeQuestion.answer ? 'නිවැරදියි! හොඳයි. 🎉' : 'පිළිතුර නැවත බලමු'}</b><p>{activeQuestion.explanation}</p><small>{activeQuestion.source || 'Original practice material'}</small></div>}
              <div className="quiz-actions">{!qChecked ? <button className="btn btn-primary" disabled={qChoice === null} onClick={checkAnswer}>පිළිතුර පරීක්ෂා කරන්න <ArrowRight size={16}/></button> : <button className="btn btn-primary" onClick={nextQuestion}>{qIndex + 1 === activeQuestions.length ? 'ප්‍රතිඵල බලන්න' : 'ඊළඟ ප්‍රශ්නය'} <ArrowRight size={16}/></button>}</div>
            </div><aside className="quiz-side"><div className="score-card"><div className="score-icon"><Trophy size={23}/></div><span>දැනට ලකුණු</span><strong>{qScore}<small> / {qResults.length}</small></strong><div className="score-bar"><i style={{width: `${qResults.length ? qScore / qResults.length * 100 : 0}%`}}/></div><small>පිළිතුරු දුන් ප්‍රශ්න</small></div><div className="panel note-panel"><Lightbulb size={19}/><b>පුහුණු උපදෙස්</b><p>පිළිතුර තෝරන්න. ඉන්පසු එය පරීක්ෂා කර පැහැදිලි කිරීම කියවන්න. නොදන්නා කරුණු සටහන් කරගන්න.</p></div><button className="btn btn-soft full-width" onClick={() => resetQuiz(false)}><RotateCcw size={15}/> නැවත ආරම්භ කරන්න</button></aside></div> : qFinished ? <div className="result-card"><div className="result-trophy"><Award size={42}/></div><div className="eyebrow">PRACTICE COMPLETE</div><h2>පුහුණුව අවසන්! 🌸</h2><div className="big-score">{qScore}<span> / {activeQuestions.length}</span></div><p>නිවැරදි ප්‍රතිශතය: {Math.round(qScore / Math.max(activeQuestions.length,1) * 100)}%</p><div className="result-actions"><button className="btn btn-primary" onClick={() => resetQuiz(true)}>නැවත පුහුණු වන්න</button><button className="btn btn-soft" onClick={() => go('lessons')}>පාඩම් බලන්න</button></div><h3>ඔබේ පිළිතුරු</h3><div className="review-list">{qResults.map(result => { const item = questions.find(q => q.id === result.id); return <div key={result.id} className={result.correct ? 'review-correct' : 'review-wrong'}><span>{result.correct ? <Check size={15}/> : <X size={15}/>}</span><div><b>{item?.question}</b><small>ඔබේ පිළිතුර: {item?.options[result.choice]} · නිවැරදි පිළිතුර: {item?.options[item.answer]}</small></div></div>; })}</div></div> : <EmptyState icon={ClipboardList} title="මෙම තේරීමට ප්‍රශ්න නැත" desc="වෙනත් ශ්‍රේණියක් තෝරන්න."/>}
            <p className="footnote">මෙහි ප්‍රශ්න {questions.length}ක් පමණක් ඇති අතර ඒවා ආදර්ශ පුහුණු ප්‍රශ්න වේ. නිල past-paper ප්‍රශ්න නොවේ; සියලු විභාග ඒකක සඳහා සම්පූර්ණ question bank එකක් ලෙස නොසලකන්න.</p>
          </>}

          {page === 'lab' && <>
            <PageHeader eyebrow="INTERACTIVE ENGINEERING LAB" title="අන්තර්ක්‍රියාකාරී ඉංජිනේරු විද්‍යාගාරය" desc="අගයන් වෙනස් කර ප්‍රතිඵල නිරීක්ෂණය කරන්න. මේවා සංකල්ප තේරුම් ගැනීමට සකස් කළ ආකෘති පමණි." />
            <div className="lab-grid">
              <LabCard icon={CircuitBoard} code="01 · ELECTRICAL" title="DC පරිපථය සහ ඕම් නියමය">
                <svg className="circuit-svg" viewBox="0 0 600 210" role="img" aria-label="DC battery switch resistor circuit"><path d="M80 105 H190 M280 105 H500 V175 H80 V105" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><path d="M190 105 L220 82 L280 105" fill="none" stroke={switchOn ? '#dc719e' : '#999'} strokeWidth="4" strokeLinecap="round"/><rect x="365" y="86" width="70" height="38" rx="6" fill="#fce5ee" stroke="#d66d99" strokeWidth="3"/><text x="400" y="110" fill="#92385f" textAnchor="middle" fontSize="15">R</text><path d="M80 84 V126 M65 94 V116" stroke="#d66d99" strokeWidth="4"/><text x="43" y="65" fill="currentColor" fontSize="13">Battery</text><text x="212" y="56" fill="currentColor" fontSize="13">Switch</text><text x="389" y="65" fill="currentColor" fontSize="13">Resistor</text><text x="465" y="88" fill="#d66d99" fontSize="14">I →</text></svg>
                <div className="slider-control"><label>වෝල්ටීයතාව (Voltage)<b>{voltage} V</b></label><input type="range" min="1" max="24" value={voltage} onChange={e => setVoltage(Number(e.target.value))}/></div><div className="slider-control"><label>ප්‍රතිරෝධය (Resistance)<b>{resistance} Ω</b></label><input type="range" min="1" max="24" value={resistance} onChange={e => setResistance(Number(e.target.value))}/></div>
                <button className={`btn ${switchOn ? 'btn-primary' : 'btn-soft'}`} onClick={() => setSwitchOn(v => !v)}>{switchOn ? 'ස්විචය විවෘත කරන්න' : 'ස්විචය වසා දමන්න'}</button><div className="lab-results"><LabResult label="ධාරාව (I)" value={`${switchOn ? (voltage / resistance).toFixed(2) : '0.00'} A`}/><LabResult label="බලය (P)" value={`${switchOn ? (voltage * voltage / resistance).toFixed(2) : '0.00'} W`}/><LabResult label="සූත්‍රය" value="V = IR"/></div>
                <small className="lab-disclaimer">ආදර්ශ Ohmic resistor එකක් සහ ideal DC source එකක් ලෙස සලකා ඇත. සැබෑ mains විදුලි පද්ධතිවල අත්හදා බැලීම් නොකරන්න.</small>
              </LabCard>
              <LabCard icon={Zap} code="02 · MECHANICAL" title="සිව් පහර අභ්‍යන්තර දහන එන්ජිම">
                <div className="engine-visual"><div className="engine-cylinder"><div className="engine-valve intake-valve"/><div className="engine-valve exhaust-valve"/><div className="piston" style={{top: engineStep === 0 || engineStep === 2 ? '58%' : '15%'}}/><div className="spark-glow" style={{opacity: engineStep === 2 ? 1 : 0}}/></div><div className="engine-crank">⟲</div></div>
                <div className="engine-stepper"><div><span>STEP {engineStep + 1} / 4</span><b>{[['ඇතුළු කිරීම','Intake'],['සම්පීඩනය','Compression'],['බල පහර','Power'],['පිටකිරීම','Exhaust']][engineStep][0]}</b><small>{[['Intake','මිශ්‍රණය හෝ වාතය සිලින්ඩරයට ඇතුළු වේ.'],['Compression','පිස්ටනය ඉහළට ගමන් කර ඇතුළත charge එක සම්පීඩනය කරයි.'],['Power','දහනයෙන් ඇති පීඩනය පිස්ටනය පහළට තල්ලු කරයි.'],['Exhaust','පිටාර වායු සිලින්ඩරයෙන් පිටතට යයි.']][engineStep][1]}</small></div><div className="step-controls"><button className="icon-btn" onClick={() => setEngineStep(v => (v + 3) % 4)}><ArrowLeft size={16}/></button><button className="icon-btn" onClick={() => setEngineStep(v => (v + 1) % 4)}><ArrowRight size={16}/></button></div></div>
                <div className="step-dots">{[0,1,2,3].map(i => <button key={i} className={engineStep === i ? 'active' : ''} onClick={() => setEngineStep(i)} aria-label={`Step ${i+1}`}/>)}</div><small className="lab-disclaimer">මෙය සිව් පහර චක්‍රයේ සංකල්පමය නිරූපණයකි. සැබෑ valve timing සහ engine design වෙනස් විය හැක.</small>
              </LabCard>
              <LabCard icon={Droplets} code="03 · FLUID MACHINERY" title="කේන්ද්‍රාපසාරී පොම්පය (Pump)" >
                <div className="pump-diagram"><div className="pump-tank">ජල මූලාශ්‍රය</div><div className="pump-pipe">→</div><div className="pump-body"><div className="impeller">✳</div><span>PUMP</span></div><div className="pump-pipe">→</div><div className="pump-tank high-tank">ගබඩා ටැංකිය</div></div>
                <div className="slider-control"><label>ආදර්ශ ප්‍රවාහ අගය<b>{pumpFlow}%</b></label><input type="range" min="10" max="100" value={pumpFlow} onChange={e => setPumpFlow(Number(e.target.value))}/></div><div className="flow-meter"><span>Flow indicator</span><div><i style={{width: `${pumpFlow}%`}}/></div><b>{pumpFlow < 35 ? 'අඩු ප්‍රවාහය' : pumpFlow < 70 ? 'මධ්‍යම ප්‍රවාහය' : 'ඉහළ ප්‍රවාහය'}</b></div><small className="lab-disclaimer">මෙම slider එක අධ්‍යාපනික දෘශ්‍ය නිරූපණයක් පමණි; සැබෑ pump curve එකක් හෝ engineering calculation එකක් නොවේ.</small>
              </LabCard>
              <LabCard icon={Activity} code="04 · SURVEYING" title="මට්ටම් ගැනීමේ HI ගණනය" >
                <div className="survey-visual"><div className="survey-tripod"><div/><div/><div/><span>LEVEL</span></div><div className="survey-staff"><i/></div></div>
                <div className="two-inputs"><label>Reduced Level (RL)<input type="number" step="0.001" value={surveyRL} onChange={e => setSurveyRL(Number(e.target.value))}/></label><label>Back Sight (BS)<input type="number" step="0.001" value={surveyBS} onChange={e => setSurveyBS(Number(e.target.value))}/></label></div><div className="formula-result"><small>Height of Instrument (HI) = RL + BS</small><b>{(surveyRL + surveyBS).toFixed(3)} m</b></div><p className="lab-disclaimer">HI method හි මූලික සූත්‍රය. සැබෑ field book එකක readings සහ booking sequence නිවැරදිව යොදාගන්න.</p>
              </LabCard>
            </div>
          </>}

          {page === 'planner' && <>
            <PageHeader eyebrow="YOUR STUDY ROUTINE" title="Study Planner" desc="පාඩම් ඉලක්ක තබන්න, දවසේ වැඩ සැලසුම් කරන්න, අවසන් කළ වැඩ සලකුණු කරන්න." />
            <div className="planner-layout"><section className="panel planner-form"><div className="panel-heading"><div><div className="eyebrow">ADD A STUDY TASK</div><h3>අලුත් වැඩක් එක් කරන්න</h3></div><Plus size={20}/></div><label className="field-label">කළ යුතු වැඩය<input value={taskText} onChange={e => setTaskText(e.target.value)} placeholder="උදා: ඕම් නියමය පාඩම නැවත බලන්න" onKeyDown={e => e.key === 'Enter' && addTask()}/></label><div className="two-inputs"><label>දිනය<input type="date" value={taskDate} onChange={e => setTaskDate(e.target.value)}/></label><label>ශ්‍රේණිය<select value={taskGrade} onChange={e => setTaskGrade(e.target.value)}><option value="12">Grade 12</option><option value="13">Grade 13</option></select></label></div><button className="btn btn-primary full-width" disabled={!taskText.trim()} onClick={addTask}><Plus size={16}/> වැඩය එකතු කරන්න</button><div className="planner-hint"><Lightbulb size={17}/><p>විශාල පාඩමක් කුඩා වැඩ 2–3කට බෙදා සැලසුම් කරන්න.</p></div></section><section className="panel task-list-panel"><div className="panel-heading"><div><div className="eyebrow">YOUR TASKS</div><h3>අධ්‍යයන ලැයිස්තුව</h3></div><span className="task-count">{tasks.filter(t => !t.done).length} ඉතිරිව ඇත</span></div><div className="task-list">{[...tasks].sort((a,b) => a.date.localeCompare(b.date)).map(task => <div className={`task-row ${task.done ? 'is-done' : ''}`} key={task.id}><button className="task-check" onClick={() => setTasks(old => old.map(t => t.id === task.id ? {...t,done:!t.done} : t))}>{task.done && <Check size={14}/>}</button><div className="task-content"><b>{task.text}</b><small>{fmtDate(task.date)} · Grade {task.grade}</small></div><button className="icon-btn danger-icon" onClick={() => setTasks(old => old.filter(t => t.id !== task.id))} aria-label="Delete task"><Trash2 size={16}/></button></div>)}{!tasks.length && <EmptyState icon={CalendarDays} title="තවම වැඩ ලැයිස්තුවක් නැත" desc="ඔබේ පළමු අධ්‍යයන වැඩය එක් කරන්න."/>}</div></section></div>
            <div className="planner-summary"><div><Target size={20}/><b>අද ඉලක්කය</b><span>{dailyGoal} පැය</span></div><div><ListChecks size={20}/><b>අද වැඩ අවසන්</b><span>{todayDone} / {todayTasks.length}</span></div><div><Clock3 size={20}/><b>අද ඉගෙනුම් කාලය</b><span>{todayMinutes} මිනිත්තු</span></div></div>
          </>}

          {page === 'notes' && <>
            <PageHeader eyebrow="YOUR PERSONAL NOTEBOOK" title="මගේ සටහන්" desc="වැදගත් සංකල්ප, සූත්‍ර සහ මතක තබාගත යුතු කරුණු ඔබේ browser එකේ සුරකින්න." />
            <div className="notes-layout"><section className="panel note-compose"><div className="panel-heading"><div><div className="eyebrow">WRITE SOMETHING</div><h3>නව සටහනක්</h3></div><NotebookPen size={20}/></div><label className="field-label">අදාළ නිපුණතා ඒකක<select value={noteUnit} onChange={e => setNoteUnit(e.target.value)}><option value="">සාමාන්‍ය සටහන</option>{syllabus.map(u => <option key={`${u.grade}-${u.code}`} value={`${u.grade}-${u.code}`}>{u.grade}.{u.code} · {u.title}</option>)}</select></label><textarea value={noteText} onChange={e => setNoteText(e.target.value)} placeholder="ඔබට මතක තබාගත යුතු කරුණු මෙතැන ලියන්න..."/><button className="btn btn-primary full-width" disabled={!noteText.trim()} onClick={addNote}><Plus size={16}/> සටහන සුරකින්න</button></section><section className="notes-collection"><div className="notes-toolbar"><h3>සුරැකි සටහන් <span>{notes.length}</span></h3><div className="inline-search"><Search size={15}/><input value={noteSearch} onChange={e => setNoteSearch(e.target.value)} placeholder="සටහන් සොයන්න..."/></div></div>{filteredNotes.map(note => <article className={`saved-note ${note.pinned ? 'pinned' : ''}`} key={note.id}><div className="saved-note-head"><span>{note.unitTitle}</span><small>{fmtDate(note.date)}</small></div><p>{note.text}</p><div className="saved-note-actions"><button className="text-btn" onClick={() => setNotes(old => old.map(n => n.id === note.id ? {...n,pinned:!n.pinned} : n))}><Bookmark size={14}/>{note.pinned ? 'Unpin' : 'Pin'}</button><button className="text-btn danger-text" onClick={() => setNotes(old => old.filter(n => n.id !== note.id))}><Trash2 size={14}/> මකන්න</button></div></article>)}{!filteredNotes.length && <EmptyState icon={NotebookPen} title="සටහන් නැත" desc="ඔබේ පළමු සටහන ලියා සුරකින්න."/>}</section></div>
          </>}

          {page === 'tutor' && <>
            <PageHeader eyebrow="AI LEARNING COMPANION" title="AI සිංහල ET ගුරුවරයා" desc="Engineering Technology සංකල්ප, සූත්‍ර, ඒකක සහ ගණනය කිරීම් ගැන සිංහලෙන් අසන්න." />
            <div className="tutor-status-row"><span className={`status-dot ${tutorStatus}`}/><b>{tutorStatus === 'ready' ? 'AI සේවාව සූදානම්' : tutorStatus === 'missing-key' ? 'API key සකසා නැත' : tutorStatus === 'offline' ? 'Tutor server එක ක්‍රියාත්මක නැත' : 'සම්බන්ධතාව පරීක්ෂා කරමින්...'}</b><span>API key එක server පැත්තේ පමණක් තබා ඇත.</span></div>
            <div className="tutor-layout"><section className="panel chat-panel"><div className="chat-header"><div className="chat-avatar"><BrainCircuit size={22}/></div><div><b>ET Sinhala Tutor</b><small>සිංහල පැහැදිලි කිරීම් · English technical terms</small></div><button className="text-btn" onClick={() => setChat([])}><Trash2 size={14}/> Clear</button></div><div className="chat-history">{!chat.length && <div className="chat-welcome"><div className="bot-orb">🤖</div><h3>ආයුබෝවන්! මම ඔබේ ET අධ්‍යයන සහායකයා.</h3><p>ඔබට තේරුම් ගැනීමට අපහසු පාඩමක්, සූත්‍රයක් හෝ ප්‍රශ්නයක් අසන්න.</p><div className="prompt-chips">{['ඕම් නියමය උදාහරණයක් සමඟ පැහැදිලි කරන්න.','සිව් පහර එන්ජිමේ පහර හතර සසඳන්න.','Least Count ගණනය කරන ආකාරය කියන්න.'].map(text => <button key={text} onClick={() => setTutorPrompt(text)}>{text}</button>)}</div></div>}{chat.map((message,index) => <div className={`chat-message ${message.role}`} key={index}><span>{message.role === 'user' ? 'ඔබ' : 'ET Tutor'}</span><p>{message.content}</p></div>)}{tutorBusy && <div className="chat-message assistant"><span>ET Tutor</span><p>පිළිතුර සකස් කරමින්... ⏳</p></div>}<div/></div><div className="chat-input-row"><textarea value={tutorPrompt} onChange={e => setTutorPrompt(e.target.value)} onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); askTutor(); } }} placeholder="ඔබේ ප්‍රශ්නය මෙතැන ලියන්න..."/><button className="btn btn-primary" disabled={tutorBusy || !tutorPrompt.trim()} onClick={askTutor}><Send size={16}/> යවන්න</button></div>{tutorError && <div className="error-banner">{tutorError}</div>}</section><aside className="tutor-aside"><div className="panel tutor-capabilities"><h3>ගුරුවරයාගේ හැකියාවන්</h3>{['සංකල්ප සරල සිංහලෙන් පැහැදිලි කිරීම','ගණනය කිරීම් පියවරෙන් පියවර','සූත්‍ර, සංකේත සහ ඒකක','MCQ පිළිතුරු පැහැදිලි කිරීම','Grade 12 / Grade 13 මට්ටමට ගැළපීම'].map(text => <div className="ability-row" key={text}><CheckCircle2 size={16}/>{text}</div>)}</div><div className="notice-card"><Lightbulb size={19}/><p>AI පිළිතුරු වැරදි විය හැක. වැදගත් කරුණු NIE මූලාශ්‍ර හා ඔබේ ගුරුවරයා සමඟ තහවුරු කරන්න.</p></div>{tutorStatus === 'missing-key' && <div className="key-help"><b>AI Tutor සක්‍රිය කිරීමට</b><p>Project folder එකේ <code>.env</code> ගොනුව සාදා <code>OPENAI_API_KEY</code> එක් කරන්න. API key එක කිසිවිටෙක browser code එකට දාන්න එපා.</p></div>}</aside></div>
          </>}

          {page === 'resources' && <>
            <PageHeader eyebrow="TRUSTED STUDY REFERENCES" title="නිල මූලාශ්‍ර සහ අමතර කියවීම්" desc="විෂය නිර්දේශය, ගුරු මාර්ගෝපදේශ සහ විභාග දෙපාර්තමේන්තුවේ ලේඛන සඳහා නිල සබැඳි." />
            <div className="resource-grid">
              <ResourceCard label="NIE · OFFICIAL SYLLABUS" title="A/L Engineering Technology විෂය නිර්දේශය" desc="Grade 12 සහ Grade 13 සඳහා 2017 සිට ක්‍රියාත්මක විෂය නිර්දේශ PDF." url="https://nie.lk/pdffiles/tg/sALSyl%20EngTec.pdf" tag="PDF · NIE"/>
              <ResourceCard label="NIE · GRADE 12" title="12 ශ්‍රේණිය ගුරු මාර්ගෝපදේශය" desc="2017 සංශෝධිත දෙවන මුද්‍රණය. ඉගෙනුම් ඵල, ක්‍රියාකාරකම් සහ ගුරු උපදෙස්." url="https://nie.lk/pdffiles/tg/sGr12TG%20Eng%20Tech.pdf" tag="PDF · NIE"/>
              <ResourceCard label="NIE · GRADE 13" title="13 ශ්‍රේණිය ගුරු මාර්ගෝපදේශය" desc="Grade 13 Engineering Technology සඳහා ගුරු මාර්ගෝපදේශය." url="https://nie.lk/pdffiles/tg/sGr13TG%20EngiTech.pdf" tag="PDF · NIE"/>
              <ResourceCard label="NIE · PRACTICAL" title="ප්‍රායෝගික ක්‍රියාකාරකම් සංග්‍රහ" desc="NIE other materials පිටුවේ Grade 12 (2017) සහ Grade 13 (2018) ET practical manuals ලැයිස්තුගත කර ඇත." url="https://nie.lk/showom2" tag="RESOURCE PAGE"/>
              <ResourceCard label="DEPARTMENT OF EXAMINATIONS" title="Evaluation Reports සහ Marking Schemes" desc="විභාග දෙපාර්තමේන්තුවේ ඇගයීම් වාර්තා සහ ලබාගත හැකි marking scheme සම්පත්." url="https://www.doenets.lk/evaluationreports" tag="OFFICIAL"/>
            </div>
            <div className="notice-bar"><ShieldCheck size={20}/><p>විභාග වර්ෂයට අදාළ නවතම සංශෝධන සහ ප්‍රශ්න පත්‍ර නිකුත් වී ඇත්දැයි NIE සහ විභාග දෙපාර්තමේන්තුවෙන් පරීක්ෂා කරන්න. මෙම වෙබ් අඩවිය නිල NIE නිෂ්පාදනයක් නොවේ.</p></div>
          </>}

          <footer className="app-footer"><span>ET Study Space</span><span>Made for Sinhala-medium A/L learners · Local data stays in this browser</span></footer>
        </div>
      </main>

      {selectedLesson && <LessonModal lesson={selectedLesson} done={done.includes(selectedLesson.id)} saved={bookmarks.includes(selectedLesson.id)} onClose={() => setSelectedLesson(null)} onDone={() => markLesson(selectedLesson.id)} onSave={() => toggleBookmark(selectedLesson.id)} />}
      {showSettings && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowSettings(false)}><section className="settings-modal"><button className="modal-close" onClick={() => setShowSettings(false)}><X size={20}/></button><div className="eyebrow">PERSONAL SETTINGS</div><h2>සැකසුම් සහ දත්ත</h2><p>ඔබේ අධ්‍යයන දත්ත මෙම browser එකේම සුරැකේ.</p><label className="field-label">ප්‍රියතම ශ්‍රේණිය<select value={grade} onChange={e => setGrade(e.target.value)}><option value="all">Grade 12 + 13</option><option value="12">Grade 12</option><option value="13">Grade 13</option></select></label><label className="field-label">දිනපතා ඉගෙනුම් ඉලක්කය (පැය)<input type="number" min="1" max="8" value={dailyGoal} onChange={e => setDailyGoal(Math.min(8, Math.max(1, Number(e.target.value))))}/></label><div className="settings-actions"><button className="btn btn-soft" onClick={exportBackup}><Download size={16}/> Backup Export</button><button className="btn btn-soft" onClick={() => importRef.current?.click()}><Upload size={16}/> Backup Import</button><input ref={importRef} hidden type="file" accept="application/json" onChange={e => importBackup(e.target.files?.[0])}/></div><p className="footnote">Browser data clear කළහොත් සටහන් හා progress නැති විය හැක. Backup එකක් නිතර ලබාගන්න.</p></section></div>}
    </div>
  );
}

function SparkleDot(){ return <span className="sparkle-dot">✦</span>; }
function PageHeader({eyebrow,title,desc}) { return <div className="page-header"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>; }
function SectionHeading({eyebrow,title,action,onAction}) { return <div className="section-heading"><div><div className="eyebrow">{eyebrow}</div><h2>{title}</h2></div>{action && <button className="text-btn" onClick={onAction}>{action} <ArrowRight size={15}/></button>}</div>; }
function StatCard({icon:Icon,label,value,sub,tone}) { return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div><span>{label}</span><b>{value}</b><small>{sub}</small></div></div>; }
function UnitPreview({unit,onClick}) { return <button className="unit-preview" onClick={onClick}><span>GRADE {unit.grade} · UNIT {unit.code}</span><b>{unit.title}</b><small>{unit.periods} කාලවේද <ChevronRight size={14}/></small></button>; }
function LessonCard({lesson,done,saved,onOpen,onSave}) { return <article className="lesson-card"><div className="lesson-card-top"><span className="lesson-tag">GRADE {lesson.grade} · UNIT {lesson.unit}</span><button className={`bookmark-btn ${saved ? 'saved' : ''}`} onClick={onSave} aria-label="Bookmark lesson"><Bookmark size={17} fill={saved ? 'currentColor' : 'none'}/></button></div><div className="lesson-symbol"><BookOpen size={21}/></div><div className="lesson-topic">{lesson.topic}</div><h3>{lesson.title}</h3><p>{lesson.body.slice(0, 130)}{lesson.body.length > 130 ? '…' : ''}</p><div className="lesson-card-foot"><span><Clock3 size={14}/>{lesson.minutes} min</span><span className={done ? 'done-label' : ''}>{done ? <><CheckCircle2 size={14}/> සම්පූර්ණයි</> : lesson.level}</span></div><button className="lesson-open" onClick={onOpen}>පාඩම කියවන්න <ArrowRight size={15}/></button></article>; }
function EmptyState({icon:Icon,title,desc}) { return <div className="empty-state"><div><Icon size={27}/></div><h3>{title}</h3><p>{desc}</p></div>; }
function LabCard({icon:Icon,code,title,children}) { return <article className="lab-card"><div className="lab-card-head"><div className="lab-icon"><Icon size={20}/></div><div><span>{code}</span><h3>{title}</h3></div></div>{children}</article>; }
function LabResult({label,value}) { return <div><small>{label}</small><b>{value}</b></div>; }
function ResourceCard({label,title,desc,url,tag}) { return <article className="resource-card"><div className="resource-icon"><FileText size={22}/></div><span className="eyebrow">{label}</span><h3>{title}</h3><p>{desc}</p><div className="resource-bottom"><small>{tag}</small><a href={url} target="_blank" rel="noreferrer">විවෘත කරන්න <ExternalLink size={14}/></a></div></article>; }
function LessonModal({lesson,done,saved,onClose,onDone,onSave}) { return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}><article className="lesson-modal"><button className="modal-close" onClick={onClose}><X size={20}/></button><div className="lesson-modal-top"><span>GRADE {lesson.grade} · UNIT {lesson.unit}</span><span>{lesson.minutes} MIN READ</span></div><div className="eyebrow">{lesson.topic}</div><h2>{lesson.title}</h2><div className="lesson-reading"><h3>පාඩම පැහැදිලි කිරීම</h3><p>{lesson.body}</p>{lesson.formula && <div className="formula-box"><span>සූත්‍රය</span><b>{lesson.formula}</b></div>}<h3>මතක තබාගන්න</h3><ul>{lesson.key?.map((item,i) => <li key={i}>{item}</li>)}</ul><div className="worked-example"><b><Lightbulb size={16}/> උදාහරණය</b><p>{lesson.example}</p></div><div className="lesson-check"><ShieldCheck size={17}/><span>මෙය අධ්‍යයන සාරාංශයකි. නිල NIE ගුරු මාර්ගෝපදේශය සමඟ සසඳා බලන්න.</span></div></div><div className="lesson-modal-actions"><button className={`btn ${saved ? 'btn-soft' : 'btn-outline'}`} onClick={onSave}><Bookmark size={16}/>{saved ? 'සුරැකීම ඉවත් කරන්න' : 'පාඩම සුරකින්න'}</button><button className="btn btn-primary" onClick={() => {onDone();onClose();}}>{done ? <RotateCcw size={16}/> : <CheckCircle2 size={16}/>} {done ? 'සම්පූර්ණ නොකළ ලෙස සලකුණු කරන්න' : 'පාඩම සම්පූර්ණයි'}</button></div></article></div>; }
