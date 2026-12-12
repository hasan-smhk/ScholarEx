import { useEffect, useMemo, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Download,
  FlaskConical,
  GraduationCap,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';
import BrandMark from '../components/BrandMark';
import {
  buildEligibilityQuestions,
  buildOlympiadQuestions,
  buildSelfAssessmentQuestions,
  getQuizLevel,
} from '../data/olympiadQuizData';
import type {
  OlympiadQuestion,
  OlympiadSubject,
} from '../data/olympiadQuizData';
import './OlympiadsPage.css';

type Subject = OlympiadSubject;
type Stage = 'grade' | 'registration' | 'eligibility-instructions' | 'eligibility' | 'subjects' | 'payment' | 'olympiad' | 'portal' | 'certificate';
type Question = OlympiadQuestion;
type QuizAnswer = number | null;

interface StudentProfile {
  fullName: string;
  grade: string;
  country: string;
  state: string;
  city: string;
  school: string;
  mobile: string;
  email: string;
}

interface Progress {
  version: 2;
  stage: Stage;
  grade: string;
  profile: StudentProfile;
  eligibilityAnswers: QuizAnswer[];
  eligibilityCurrentAnswer: number | null;
  eligibilityQuestionStartedAt: number | null;
  eligibilityScore: number | null;
  selectedSubjects: Subject[];
  paidSubjects: Subject[];
  olympiadCompleted: Subject[];
  portalPassed: Subject[];
  certificateIssuedAt: Partial<Record<Subject, string>>;
  activeSubject: Subject | null;
  answers: QuizAnswer[];
  currentAnswer: number | null;
  examStartedAt: number | null;
}

const STORAGE_KEY = 'scholarex.olympiads.v2';
const FEE_INR = 200;
const subjects: Subject[] = ['Maths', 'English', 'Science'];
const stages: Array<{ id: Stage; label: string }> = [
  { id: 'grade', label: 'Grade' },
  { id: 'registration', label: 'Details' },
  { id: 'eligibility-instructions', label: 'Instructions' },
  { id: 'eligibility', label: 'Free test' },
  { id: 'subjects', label: 'Subjects' },
  { id: 'payment', label: 'Registration' },
  { id: 'olympiad', label: 'Olympiad' },
  { id: 'portal', label: 'Self-assessment' },
  { id: 'certificate', label: 'Certificate' },
];

const emptyProfile: StudentProfile = {
  fullName: '',
  grade: '',
  country: '',
  state: '',
  city: '',
  school: '',
  mobile: '',
  email: '',
};

const initialProgress: Progress = {
  version: 2,
  stage: 'grade',
  grade: '',
  profile: emptyProfile,
  eligibilityAnswers: [],
  eligibilityCurrentAnswer: null,
  eligibilityQuestionStartedAt: null,
  eligibilityScore: null,
  selectedSubjects: [],
  paidSubjects: [],
  olympiadCompleted: [],
  portalPassed: [],
  certificateIssuedAt: {},
  activeSubject: null,
  answers: [],
  currentAnswer: null,
  examStartedAt: null,
};

const countryRegions: Record<string, Record<string, string[]>> = {
  India: {
    Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Nashik'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai'],
    'Delhi NCR': ['New Delhi', 'Noida', 'Gurugram'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra'],
    'Other / Not listed': [],
  },
  'United States': {
    California: ['Los Angeles', 'San Francisco', 'San Diego'],
    Texas: ['Houston', 'Austin', 'Dallas'],
    'New York': ['New York City', 'Buffalo', 'Albany'],
    'Other / Not listed': [],
  },
  'United Kingdom': {
    England: ['London', 'Manchester', 'Birmingham'],
    Scotland: ['Edinburgh', 'Glasgow', 'Aberdeen'],
    Wales: ['Cardiff', 'Swansea'],
    'Other / Not listed': [],
  },
  Canada: {
    Ontario: ['Toronto', 'Ottawa', 'Hamilton'],
    'British Columbia': ['Vancouver', 'Victoria'],
    Alberta: ['Calgary', 'Edmonton'],
    'Other / Not listed': [],
  },
  Australia: {
    'New South Wales': ['Sydney', 'Newcastle'],
    Victoria: ['Melbourne', 'Geelong'],
    Queensland: ['Brisbane', 'Gold Coast'],
    'Other / Not listed': [],
  },
  'Other / Not listed': { 'Other / Not listed': [] },
};

function readProgress(): Progress {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialProgress;
    const parsed = JSON.parse(saved) as Progress;
    if (parsed.version !== 2 || !stages.some(({ id }) => id === parsed.stage)) return initialProgress;
    return {
      ...initialProgress,
      ...parsed,
      profile: { ...emptyProfile, ...parsed.profile },
      eligibilityAnswers: Array.isArray(parsed.eligibilityAnswers) ? parsed.eligibilityAnswers : [],
      eligibilityCurrentAnswer: typeof parsed.eligibilityCurrentAnswer === 'number' ? parsed.eligibilityCurrentAnswer : null,
      eligibilityQuestionStartedAt: typeof parsed.eligibilityQuestionStartedAt === 'number' ? parsed.eligibilityQuestionStartedAt : null,
      selectedSubjects: Array.isArray(parsed.selectedSubjects) ? parsed.selectedSubjects : [],
      paidSubjects: Array.isArray(parsed.paidSubjects) ? parsed.paidSubjects : [],
      olympiadCompleted: Array.isArray(parsed.olympiadCompleted) ? parsed.olympiadCompleted : [],
      portalPassed: Array.isArray(parsed.portalPassed) ? parsed.portalPassed : [],
      certificateIssuedAt: parsed.certificateIssuedAt || {},
      answers: Array.isArray(parsed.answers) ? parsed.answers : [],
      currentAnswer: typeof parsed.currentAnswer === 'number' ? parsed.currentAnswer : null,
      examStartedAt: typeof parsed.examStartedAt === 'number' ? parsed.examStartedAt : null,
    };
  } catch {
    return initialProgress;
  }
}

function scoreAnswers(answers: QuizAnswer[], questions: Question[]): number {
  return answers.reduce<number>((score, answer, index) => score + (answer === questions[index]?.answer ? 1 : 0), 0);
}

function recordEligibilityAnswer(progress: Progress, answer: QuizAnswer, questions: Question[]): Progress {
  const answers = [...progress.eligibilityAnswers, answer];
  const complete = answers.length >= questions.length;
  return {
    ...progress,
    eligibilityAnswers: answers,
    eligibilityCurrentAnswer: null,
    eligibilityQuestionStartedAt: complete ? null : Date.now(),
    ...(complete
      ? { stage: 'subjects' as Stage, eligibilityScore: scoreAnswers(answers, questions) }
      : {}),
  };
}

function recordOlympiadAnswer(progress: Progress, answer: QuizAnswer, timedOut = false): Progress {
  if (!progress.activeSubject) return progress;
  const answers = [...progress.answers, answer];
  if (timedOut && answers.length < 50) {
    answers.push(...Array<QuizAnswer>(50 - answers.length).fill(null));
  }
  if (answers.length < 50) {
    return { ...progress, answers, currentAnswer: null };
  }

  const olympiadCompleted = [...new Set([...progress.olympiadCompleted, progress.activeSubject])];
  const nextSubject = progress.paidSubjects.find((subject) => !olympiadCompleted.includes(subject));
  return {
    ...progress,
    olympiadCompleted,
    activeSubject: nextSubject || null,
    stage: nextSubject ? 'olympiad' : 'portal',
    answers: [],
    currentAnswer: null,
    examStartedAt: nextSubject ? Date.now() : null,
  };
}

function formatTime(seconds: number): string {
  const safeSeconds = Math.max(0, seconds);
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, '0')}:${String(safeSeconds % 60).padStart(2, '0')}`;
}

const subjectIcon = (subject: Subject) => {
  if (subject === 'Maths') return <Sparkles className="h-5 w-5" aria-hidden="true" />;
  if (subject === 'English') return <BookOpenCheck className="h-5 w-5" aria-hidden="true" />;
  return <FlaskConical className="h-5 w-5" aria-hidden="true" />;
};

function Certificate({
  profile,
  grade,
  subject,
  issuedAt,
  demo = false,
}: {
  profile: StudentProfile;
  grade: string;
  subject: Subject;
  issuedAt: string;
  demo?: boolean;
}) {
  const studentName = demo ? 'Aarav Sharma' : profile.fullName;
  const studentGrade = demo ? '5' : grade;
  const issueDate = demo ? '11 December 2026' : new Date(issuedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const certificateId = demo ? 'JZD-OLY-DEMO-2026-001' : `JZD-OLY-${studentGrade}-${subject.slice(0, 3).toUpperCase()}-${new Date(issuedAt).getTime().toString().slice(-6)}`;

  return (
    <article className="olympiad-certificate" aria-label={`${subject} Olympiad certificate`}>
      <div className="certificate-inner">
        <div className="certificate-brand">
          <BrandMark className="h-14 w-16 rounded-lg object-contain" />
          <div>
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-teal-900">JZD ScholarEX</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-slate-500">Learn · Explore · Excel</p>
          </div>
        </div>
        <div className="certificate-emblem"><Trophy className="h-8 w-8" aria-hidden="true" /></div>
        <p className="certificate-kicker">Certificate of Achievement</p>
        <h2 className="certificate-title">Olympiad</h2>
        <p className="mt-4 text-sm text-slate-600">This certificate is proudly presented to</p>
        <p className="certificate-student">{studentName || 'Student Name'}</p>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600">
          for successfully completing the <strong>{subject} Olympiad</strong> and passing the ScholarEX portal assessment
          as a Class {studentGrade} student.
        </p>
        <div className="certificate-details">
          <div><span>Subject</span><strong>{subject}</strong></div>
          <div><span>Grade</span><strong>Class {studentGrade}</strong></div>
          <div><span>Date awarded</span><strong>{issueDate}</strong></div>
        </div>
        <div className="certificate-signatures">
          <div><span className="signature-script">JZD ScholarEX</span><span className="signature-line" /><small>JZD ScholarEX · Academic Team</small></div>
          <div><span className="certificate-stamp"><Check className="h-6 w-6" aria-hidden="true" /></span><span className="signature-line" /><small>Certificate ID · {certificateId}</small></div>
        </div>
        <div className="certificate-footer">JZD ScholarEX · Inspiring curious minds, one achievement at a time</div>
      </div>
    </article>
  );
}

export default function OlympiadsPage() {
  const [progress, setProgress] = useState<Progress>(readProgress);
  const [saveError, setSaveError] = useState('');
  const [formError, setFormError] = useState('');
  const [showDemo, setShowDemo] = useState(false);
  const [certificateSubject, setCertificateSubject] = useState<Subject | null>(null);
  const [clockNow, setClockNow] = useState(Date.now());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      setSaveError('');
    } catch {
      setSaveError('Progress could not be saved in this browser. Keep this tab open to finish your Olympiad.');
    }
  }, [progress]);

  const level = useMemo(() => getQuizLevel(progress.grade), [progress.grade]);
  const selectedCountryRegions = countryRegions[progress.profile.country] || {};
  const stateOptions = Object.keys(selectedCountryRegions);
  const cityOptions = selectedCountryRegions[progress.profile.state] || [];
  const certifiedSubjects = progress.portalPassed;
  const activeStageIndex = stages.findIndex(({ id }) => id === progress.stage);
  const eligibleQuestions = useMemo(() => buildEligibilityQuestions(level), [level]);
  const olympiadQuestionSet = useMemo(
    () => progress.activeSubject ? buildOlympiadQuestions(level, progress.activeSubject) : [],
    [level, progress.activeSubject]
  );
  const portalQuestionSet = useMemo(() => buildSelfAssessmentQuestions(level), [level]);
  const isQuiz = ['eligibility', 'olympiad', 'portal'].includes(progress.stage);
  const quizQuestions = progress.stage === 'eligibility'
    ? eligibleQuestions
    : progress.stage === 'olympiad'
      ? olympiadQuestionSet
      : portalQuestionSet;
  const quizAnswers = progress.stage === 'eligibility' ? progress.eligibilityAnswers : progress.answers;
  const quizCurrentAnswer = progress.stage === 'eligibility' ? progress.eligibilityCurrentAnswer : progress.currentAnswer;
  const quizIndex = quizAnswers.length;
  const currentQuestion = quizQuestions[quizIndex];
  const eligibilitySecondsRemaining = progress.eligibilityQuestionStartedAt === null
    ? 30
    : Math.max(0, Math.ceil((progress.eligibilityQuestionStartedAt + 30_000 - clockNow) / 1000));
  const olympiadSecondsRemaining = progress.examStartedAt === null
    ? 20 * 60
    : Math.max(0, Math.ceil((progress.examStartedAt + 20 * 60_000 - clockNow) / 1000));
  const currentCertificateSubject = certificateSubject || certifiedSubjects[0] || 'Maths';

  useEffect(() => {
    if (progress.stage !== 'eligibility' && progress.stage !== 'olympiad') return undefined;
    const timer = window.setInterval(() => setClockNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [progress.stage]);

  useEffect(() => {
    const startedAt = progress.eligibilityQuestionStartedAt;
    if (progress.stage !== 'eligibility' || startedAt === null || quizIndex >= eligibleQuestions.length) return undefined;
    const timeout = window.setTimeout(() => {
      setProgress((current) => {
        if (current.stage !== 'eligibility' || current.eligibilityQuestionStartedAt !== startedAt) return current;
        return recordEligibilityAnswer(current, current.eligibilityCurrentAnswer, eligibleQuestions);
      });
    }, Math.max(0, startedAt + 30_000 - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [progress.stage, progress.eligibilityQuestionStartedAt, progress.eligibilityAnswers.length, quizIndex, eligibleQuestions]);

  useEffect(() => {
    const startedAt = progress.examStartedAt;
    if (progress.stage !== 'olympiad' || startedAt === null) return undefined;
    const timeout = window.setTimeout(() => {
      setProgress((current) => {
        if (current.stage !== 'olympiad' || current.examStartedAt !== startedAt) return current;
        return recordOlympiadAnswer(current, current.currentAnswer, true);
      });
    }, Math.max(0, startedAt + 20 * 60_000 - Date.now()));
    return () => window.clearTimeout(timeout);
  }, [progress.stage, progress.examStartedAt, progress.activeSubject]);

  const update = (changes: Partial<Progress>) => setProgress((current) => ({ ...current, ...changes }));
  const updateProfile = (changes: Partial<StudentProfile>) => {
    setProgress((current) => ({ ...current, profile: { ...current.profile, ...changes } }));
  };
  const setAnswer = (answer: number) => {
    if (progress.stage === 'eligibility') update({ eligibilityCurrentAnswer: answer });
    else update({ currentAnswer: answer });
  };

  const selectGrade = (grade: string) => {
    update({ grade, profile: { ...progress.profile, grade }, stage: 'registration' });
    setFormError('');
  };

  const submitRegistration = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!progress.grade) {
      setFormError('Choose a grade before continuing.');
      return;
    }
    update({ stage: 'eligibility-instructions' });
    setFormError('');
  };

  const startEligibilityTest = () => {
    update({
      stage: 'eligibility',
      eligibilityAnswers: [],
      eligibilityCurrentAnswer: null,
      eligibilityQuestionStartedAt: Date.now(),
    });
    setFormError('');
  };

  const advanceEligibilityQuestion = () => {
    if (progress.eligibilityCurrentAnswer === null) {
      setFormError('Choose an answer before continuing. The question will move on when its timer ends.');
      return;
    }
    setFormError('');
    setProgress((current) => recordEligibilityAnswer(current, current.eligibilityCurrentAnswer, eligibleQuestions));
  };

  const advanceOlympiadQuestion = (skip = false) => {
    if (!skip && progress.currentAnswer === null) {
      setFormError('Choose an answer or skip this question.');
      return;
    }
    setFormError('');
    setProgress((current) => recordOlympiadAnswer(current, skip ? null : current.currentAnswer));
  };

  const advanceSelfAssessmentQuestion = (skip = false) => {
    if (!skip && progress.currentAnswer === null) {
      setFormError('Choose an answer or skip this question.');
      return;
    }
    const answers = [...progress.answers, skip ? null : progress.currentAnswer];
    if (answers.length < portalQuestionSet.length) {
      update({ answers, currentAnswer: null });
      setFormError('');
      return;
    }
    const score = scoreAnswers(answers, portalQuestionSet);
    if (score < 48) {
      update({ answers: [], currentAnswer: null });
      setFormError(`You scored ${score}/60. A score of 48/60 is needed to pass. Review and try again.`);
      return;
    }
    const issuedAt = new Date().toISOString();
    const certificateIssuedAt = { ...progress.certificateIssuedAt };
    progress.paidSubjects.forEach((subject) => { certificateIssuedAt[subject] = issuedAt; });
    update({
      portalPassed: progress.paidSubjects,
      certificateIssuedAt,
      activeSubject: null,
      stage: 'certificate',
      answers: [],
      currentAnswer: null,
    });
    setCertificateSubject(progress.paidSubjects[0] || null);
    setFormError('');
  };

  const toggleSubject = (subject: Subject) => {
    const selectedSubjects = progress.selectedSubjects.includes(subject)
      ? progress.selectedSubjects.filter((item) => item !== subject)
      : [...progress.selectedSubjects, subject];
    update({ selectedSubjects });
  };

  const markDemoPayment = (subject: Subject) => {
    if (!progress.paidSubjects.includes(subject)) {
      update({ paidSubjects: [...progress.paidSubjects, subject] });
    }
  };

  const continueToOlympiad = () => {
    const nextSubject = progress.paidSubjects.find((subject) => !progress.olympiadCompleted.includes(subject));
    if (!nextSubject) {
      if (progress.paidSubjects.length && progress.paidSubjects.every((subject) => progress.olympiadCompleted.includes(subject))) {
        update({ stage: 'portal', answers: [], currentAnswer: null, examStartedAt: null });
        setFormError('');
        return;
      }
      setFormError('Complete the demo checkout for at least one Olympiad subject first.');
      return;
    }
    update({
      activeSubject: nextSubject,
      stage: 'olympiad',
      answers: [],
      currentAnswer: null,
      examStartedAt: Date.now(),
    });
    setFormError('');
  };

  const restart = () => {
    localStorage.removeItem(STORAGE_KEY);
    setProgress(initialProgress);
    setCertificateSubject(null);
    setFormError('');
    setShowDemo(false);
  };

  const printCertificate = () => window.print();

  const pageTitle = stages.find(({ id }) => id === progress.stage)?.label;
  const journeyMilestones = [
    { label: 'Free eligibility test', complete: progress.eligibilityScore !== null },
    { label: 'Subjects selected', complete: progress.selectedSubjects.length > 0 },
    { label: 'Registration demo paid', complete: progress.paidSubjects.length > 0 },
    { label: 'Olympiad completed', complete: progress.olympiadCompleted.length > 0 },
    { label: 'Self-assessment passed', complete: progress.portalPassed.length > 0 },
  ];
  const completedMilestones = journeyMilestones.filter(({ complete }) => complete).length;
  const optionFieldClass = 'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100';

  return (
    <main className="olympiads-page min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="olympiads-hero relative overflow-hidden rounded-[2rem] p-6 text-white shadow-xl sm:p-9">
          <div className="relative z-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-teal-100">
                <Trophy className="h-4 w-4" aria-hidden="true" /> JZD ScholarEX · Olympiads
              </p>
              <h1 className="text-3xl font-black tracking-tight sm:text-4xl">Discover what you can do.</h1>
              <p className="mt-3 max-w-xl leading-7 text-white/75">
                Choose your class, take a free readiness test, and earn a subject Olympiad certificate at your own pace.
              </p>
            </div>
            <button type="button" onClick={() => setShowDemo(true)} className="flex w-fit items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20">
              <Award className="h-4 w-4" aria-hidden="true" /> Preview demo certificate
            </button>
          </div>
          <div className="olympiads-hero-orb" aria-hidden="true" />
        </header>

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section className="olympiads-journey-card min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-8">
            <div className="mb-7 overflow-x-auto pb-2">
              <ol aria-label="Olympiad journey progress" className="flex min-w-[690px] items-center">
                {stages.map((step, index) => {
                  const done = index < activeStageIndex || (progress.portalPassed.length > 0 && step.id === 'certificate');
                  const active = step.id === progress.stage;
                  return (
                    <li key={step.id} className="flex flex-1 items-center last:flex-none">
                      <div className="flex flex-col items-center gap-2">
                        <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${
                          done ? 'bg-teal-700 text-white' : active ? 'bg-teal-100 text-teal-900 ring-2 ring-teal-600 ring-offset-2' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {done ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
                        </span>
                        <span className={`text-xs font-bold ${active || done ? 'text-slate-800' : 'text-slate-400'}`}>{step.label}</span>
                      </div>
                      {index < stages.length - 1 && <span className={`mx-2 mb-5 h-px flex-1 ${done ? 'bg-teal-500' : 'bg-slate-200'}`} />}
                    </li>
                  );
                })}
              </ol>
            </div>

            {saveError && <p role="alert" className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{saveError}</p>}
            {formError && <p role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{formError}</p>}

            {progress.stage === 'grade' && (
              <div>
                <div className="mb-6">
                  <p className="text-sm font-bold uppercase tracking-wider text-teal-700">Step 1 · Choose your class</p>
                  <h2 className="mt-2 text-2xl font-black text-slate-900">Which grade are you in?</h2>
                  <p className="mt-2 text-slate-600">We’ll tailor the free eligibility test to your grade level.</p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {Array.from({ length: 10 }, (_, index) => String(index + 1)).map((grade) => (
                    <button key={grade} type="button" onClick={() => selectGrade(grade)} className="group rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left transition hover:-translate-y-0.5 hover:border-teal-500 hover:bg-teal-50 hover:shadow-md">
                      <span className="block text-xs font-bold uppercase tracking-wide text-slate-500 group-hover:text-teal-700">Class</span>
                      <span className="mt-1 block text-2xl font-black text-slate-900">{grade}</span>
                      <ChevronRight className="ml-auto mt-2 h-4 w-4 text-slate-400 group-hover:text-teal-700" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {progress.stage === 'registration' && (
              <form onSubmit={submitRegistration}>
                <StepHeading eyebrow="Step 2 · Free eligibility test" title="Tell us a little about yourself" detail="These details help us prepare your Olympiad registration." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Full Name" required>
                    <input className={optionFieldClass} placeholder="Full Name" autoComplete="name" required value={progress.profile.fullName} onChange={(event) => updateProfile({ fullName: event.target.value })} />
                  </Field>
                  <Field label="Grade" required>
                    <select className={optionFieldClass} required value={progress.grade} onChange={(event) => update({ grade: event.target.value, profile: { ...progress.profile, grade: event.target.value } })}>
                      <option value="">Choose your Grade</option>
                      {Array.from({ length: 10 }, (_, index) => String(index + 1)).map((grade) => <option key={grade} value={grade}>Class {grade}</option>)}
                    </select>
                  </Field>
                  <Field label="Country" required>
                    <select className={optionFieldClass} required value={progress.profile.country} onChange={(event) => updateProfile({ country: event.target.value, state: '', city: '' })}>
                      <option value="">Choose your Country</option>
                      {Object.keys(countryRegions).map((country) => <option key={country} value={country}>{country}</option>)}
                    </select>
                  </Field>
                  <Field label="State / Province" required>
                    <select className={optionFieldClass} required disabled={!progress.profile.country} value={progress.profile.state} onChange={(event) => updateProfile({ state: event.target.value, city: '' })}>
                      <option value="">Choose your State</option>
                      {stateOptions.map((state) => <option key={state} value={state}>{state}</option>)}
                    </select>
                  </Field>
                  <Field label="City">
                    <select className={optionFieldClass} disabled={!progress.profile.state} value={progress.profile.city} onChange={(event) => updateProfile({ city: event.target.value })}>
                      <option value="">Choose your City</option>
                      {cityOptions.map((city) => <option key={city} value={city}>{city}</option>)}
                      <option value="Others">Others</option>
                    </select>
                  </Field>
                  <Field label="School">
                    <input className={optionFieldClass} placeholder="School name (optional)" autoComplete="organization" value={progress.profile.school} onChange={(event) => updateProfile({ school: event.target.value })} />
                  </Field>
                  <Field label="Mobile Number" required>
                    <input className={optionFieldClass} type="tel" placeholder="Mobile Number" autoComplete="tel" required value={progress.profile.mobile} onChange={(event) => updateProfile({ mobile: event.target.value })} />
                  </Field>
                  <Field label="Email ID">
                    <input className={optionFieldClass} type="email" placeholder="Email ID (optional)" autoComplete="email" value={progress.profile.email} onChange={(event) => updateProfile({ email: event.target.value })} />
                  </Field>
                </div>
                <div className="mt-7 flex flex-wrap justify-between gap-3">
                  <button type="button" onClick={() => update({ stage: 'grade' })} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back</button>
                  <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800">Start free test <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </form>
            )}

            {progress.stage === 'eligibility-instructions' && (
              <div>
                <StepHeading
                  eyebrow="Step 3 · Before you begin"
                  title="Free eligibility test instructions"
                  detail={`This ${progress.grade ? `Class ${progress.grade}` : ''} readiness check has 25 questions. Each question has a 30-second timer; unanswered questions move on automatically.`}
                />
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { title: 'Mental Maths', count: '9 questions', detail: 'Quick calculations and number patterns.' },
                    { title: 'Simple Maths', count: '8 questions', detail: 'Grade-level arithmetic and everyday maths.' },
                    { title: 'Aptitude', count: '8 questions', detail: 'Reasoning, sequences, and Olympiad-style thinking.' },
                  ].map((section) => (
                    <article key={section.title} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-sm font-extrabold text-slate-900">{section.title}</p>
                      <p className="mt-1 text-xs font-bold text-teal-700">{section.count}</p>
                      <p className="mt-2 text-sm leading-5 text-slate-600">{section.detail}</p>
                    </article>
                  ))}
                </div>
                <div className="mt-5 rounded-2xl border border-teal-100 bg-teal-50 p-5">
                  <h3 className="font-extrabold text-teal-950">Olympiad subjects covered</h3>
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    {subjects.map((subject) => (
                      <div key={subject} className="flex items-center gap-2 text-sm font-bold text-teal-900">
                        {subjectIcon(subject)} {subject}
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-teal-900/80">Questions are matched to your class and become gradually more challenging. This is a free readiness check, not a pass/fail test.</p>
                </div>
                <div className="mt-7 flex flex-wrap justify-between gap-3">
                  <button type="button" onClick={() => update({ stage: 'registration' })} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back</button>
                  <button type="button" onClick={startEligibilityTest} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800">Begin free eligibility test <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </div>
            )}

            {isQuiz && currentQuestion && (
              <div>
                <StepHeading
                  eyebrow={progress.stage === 'eligibility' ? 'Step 4 · Free readiness check' : progress.stage === 'olympiad' ? `Step 7 · ${progress.activeSubject || ''} Olympiad` : 'Step 8 · Final self-assessment'}
                  title={progress.stage === 'eligibility' ? 'Show us how you think' : progress.stage === 'olympiad' ? `${progress.activeSubject} Olympiad` : 'Self-assessment'}
                  detail={progress.stage === 'eligibility'
                    ? `Class ${progress.grade} · Question ${quizIndex + 1} of 25. You have 30 seconds for each question.`
                    : progress.stage === 'olympiad'
                      ? `Question ${quizIndex + 1} of 50. Complete this ${progress.activeSubject} Olympiad within 20 minutes.`
                      : `Question ${quizIndex + 1} of 60 · Maths, English, and Science sections. Score at least 48/60 to pass and unlock your certificate.`}
                />
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-extrabold text-teal-900">{currentQuestion.section}</span>
                    <p className="mt-2 text-xs font-semibold text-slate-500">Question {quizIndex + 1} of {quizQuestions.length} · Challenge {currentQuestion.difficulty}/5</p>
                  </div>
                  {progress.stage === 'eligibility' && (
                    <div aria-label={`${eligibilitySecondsRemaining} seconds remaining`} className={`flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-lg font-black ${
                      eligibilitySecondsRemaining <= 5 ? 'bg-rose-100 text-rose-800' : 'bg-white text-slate-800'
                    }`}>
                      <Clock3 className="h-5 w-5" aria-hidden="true" /> 00:{String(eligibilitySecondsRemaining).padStart(2, '0')}
                    </div>
                  )}
                  {progress.stage === 'olympiad' && (
                    <div aria-label={`${formatTime(olympiadSecondsRemaining)} remaining`} className={`flex items-center gap-2 rounded-xl px-3 py-2 font-mono text-lg font-black ${
                      olympiadSecondsRemaining <= 60 ? 'bg-rose-100 text-rose-800' : 'bg-white text-slate-800'
                    }`}>
                      <Clock3 className="h-5 w-5" aria-hidden="true" /> {formatTime(olympiadSecondsRemaining)}
                    </div>
                  )}
                  {progress.stage === 'portal' && (
                    <p className="text-xs font-bold text-slate-600">{Math.floor(quizIndex / 20) + 1} of 3 subject sections</p>
                  )}
                </div>

                <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Test progress" aria-valuemin={0} aria-valuemax={quizQuestions.length} aria-valuenow={quizIndex}>
                  <div className="h-full rounded-full bg-teal-600 transition-all" style={{ width: `${(quizIndex / quizQuestions.length) * 100}%` }} />
                </div>

                <fieldset className="rounded-2xl border border-slate-200 p-4 sm:p-5">
                  <legend className="px-1 text-base font-extrabold leading-6 text-slate-900">{currentQuestion.prompt}</legend>
                  <div className="mt-3 grid gap-2">
                    {currentQuestion.options.map((option, optionIndex) => (
                      <label key={option} className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                        quizCurrentAnswer === optionIndex ? 'border-teal-600 bg-teal-50 font-bold text-teal-900' : 'border-slate-200 text-slate-700 hover:border-teal-300'
                      }`}>
                        <input type="radio" name={`q-${quizIndex}`} className="accent-teal-700" checked={quizCurrentAnswer === optionIndex} onChange={() => setAnswer(optionIndex)} />
                        {option}
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  {progress.stage === 'eligibility' ? (
                    <button type="button" onClick={() => update({ stage: 'eligibility-instructions' })} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Instructions</button>
                  ) : progress.stage === 'olympiad' ? (
                    <button type="button" onClick={() => update({ stage: 'payment', answers: [], currentAnswer: null, examStartedAt: null })} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Cancel test</button>
                  ) : <span />}

                  <div className="flex flex-wrap gap-2">
                    {(progress.stage === 'olympiad' || progress.stage === 'portal') && (
                      <button type="button" onClick={() => progress.stage === 'olympiad' ? advanceOlympiadQuestion(true) : advanceSelfAssessmentQuestion(true)} className="rounded-xl border border-slate-200 px-4 py-3 font-bold text-slate-700 hover:bg-slate-50">Skip question</button>
                    )}
                    <button
                      type="button"
                      disabled={quizCurrentAnswer === null && progress.stage === 'eligibility'}
                      onClick={() => {
                        if (progress.stage === 'eligibility') advanceEligibilityQuestion();
                        else if (progress.stage === 'olympiad') advanceOlympiadQuestion();
                        else advanceSelfAssessmentQuestion();
                      }}
                      className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {progress.stage === 'eligibility'
                        ? quizIndex === quizQuestions.length - 1 ? 'Finish eligibility test' : 'Next question'
                        : progress.stage === 'olympiad'
                          ? quizIndex === quizQuestions.length - 1 ? 'Finish Olympiad' : 'Save and continue'
                          : quizIndex === quizQuestions.length - 1 ? 'Submit self-assessment' : 'Next question'}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {progress.stage === 'subjects' && (
              <div>
                <StepHeading eyebrow="Step 5 · Pick your Olympiads" title="Choose one or more subjects" detail="Each subject is registered and paid for separately. Choose the subjects you’d like to take." />
                <div className="grid gap-4 sm:grid-cols-3">
                  {subjects.map((subject) => {
                    const selected = progress.selectedSubjects.includes(subject);
                    return (
                      <button key={subject} type="button" aria-pressed={selected} onClick={() => toggleSubject(subject)} className={`rounded-2xl border p-5 text-left transition ${
                        selected ? 'border-teal-600 bg-teal-50 ring-2 ring-teal-100' : 'border-slate-200 bg-white hover:border-teal-300'
                      }`}>
                        <span className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${selected ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-600'}`}>{subjectIcon(subject)}</span>
                        <span className="block text-lg font-black text-slate-900">{subject}</span>
                        <span className="mt-1 block text-sm text-slate-500">Olympiad registration · ₹{FEE_INR}</span>
                        <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-teal-800">{selected ? <><CheckCircle2 className="h-4 w-4" /> Selected</> : 'Select subject'}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-7 flex justify-between gap-3">
                  <button type="button" onClick={() => update({ stage: 'eligibility-instructions' })} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back</button>
                  <button type="button" disabled={!progress.selectedSubjects.length} onClick={() => { update({ stage: 'payment' }); setFormError(''); }} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40">Continue to registration <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </div>
            )}

            {progress.stage === 'payment' && (
              <div>
                <StepHeading eyebrow="Step 6 · Olympiad registration" title="Register each subject separately" detail="Each subject has an individual fee of ₹200. This demo checkout records your selection locally and does not collect money." />
                <div className="space-y-3">
                  {progress.selectedSubjects.map((subject) => {
                    const paid = progress.paidSubjects.includes(subject);
                    return (
                      <article key={subject} className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                        <div className="flex items-center gap-3">
                          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-800">{subjectIcon(subject)}</span>
                          <div><h3 className="font-extrabold text-slate-900">{subject} Olympiad</h3><p className="text-sm text-slate-500">Class {progress.grade} · Registration fee: ₹{FEE_INR}</p></div>
                        </div>
                        {paid
                          ? <span className="inline-flex w-fit items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800"><CheckCircle2 className="h-4 w-4" /> Demo payment recorded</span>
                          : <button type="button" onClick={() => markDemoPayment(subject)} className="rounded-xl bg-teal-700 px-4 py-3 text-sm font-extrabold text-white hover:bg-teal-800">Pay ₹{FEE_INR} · demo</button>}
                      </article>
                    );
                  })}
                </div>
                <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"><ShieldCheck className="mr-2 inline h-4 w-4" aria-hidden="true" /> Demo checkout only. No payment is charged or verified by this Olympiads preview.</p>
                <div className="mt-7 flex flex-wrap justify-between gap-3">
                  <button type="button" onClick={() => update({ stage: 'subjects' })} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 font-bold text-slate-600 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back</button>
                  <button type="button" onClick={continueToOlympiad} disabled={!progress.paidSubjects.some((subject) => progress.selectedSubjects.includes(subject))} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40">Start my Olympiad <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              </div>
            )}

            {progress.stage === 'certificate' && (
              <div>
                <div className="mb-6 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800"><Trophy className="h-7 w-7" aria-hidden="true" /></span>
                  <p className="mt-4 text-sm font-bold uppercase tracking-wider text-emerald-700">Journey complete</p>
                  <h2 className="mt-2 text-2xl font-black text-slate-900">Congratulations, {progress.profile.fullName}!</h2>
                  <p className="mt-2 text-slate-600">You’ve passed the final self-assessment. Your Olympiad certificate is ready to view or download.</p>
                </div>
                <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
                  {certifiedSubjects.map((subject) => (
                    <button key={subject} type="button" onClick={() => setCertificateSubject(subject)} className={`rounded-full border px-4 py-2 text-sm font-bold ${
                      currentCertificateSubject === subject ? 'border-teal-700 bg-teal-700 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-teal-500'
                    }`}>{subject} certificate</button>
                  ))}
                </div>
                <Certificate profile={progress.profile} grade={progress.grade} subject={currentCertificateSubject} issuedAt={progress.certificateIssuedAt[currentCertificateSubject] || new Date().toISOString()} />
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={printCertificate} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white hover:bg-teal-800"><Download className="h-4 w-4" aria-hidden="true" /> Download / print certificate</button>
                  <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 font-bold text-slate-700 hover:bg-slate-50"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Start another Olympiad</button>
                </div>
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <section className="olympiads-side-card rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><GraduationCap className="h-5 w-5" aria-hidden="true" /></span>
                <div><h2 className="font-black text-slate-900">Your Olympiad path</h2><p className="text-xs text-slate-500">{pageTitle} · step {activeStageIndex + 1} of 9</p></div>
              </div>
              <div className="mt-5">
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="text-slate-600">Journey progress</span>
                  <span className="text-teal-800">{completedMilestones} of {journeyMilestones.length} milestones</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-label="Olympiad journey progress"
                  aria-valuemin={0}
                  aria-valuemax={journeyMilestones.length}
                  aria-valuenow={completedMilestones}
                >
                  <div className="h-full rounded-full bg-teal-600 transition-all duration-500" style={{ width: `${(completedMilestones / journeyMilestones.length) * 100}%` }} />
                </div>
              </div>
              <ul className="mt-5 space-y-3 text-sm">
                {journeyMilestones.map(({ label, complete }) => (
                  <li key={label} className="flex items-center gap-2">
                    {complete
                      ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      : <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" aria-hidden="true" />}
                    <span className={complete ? 'font-semibold text-slate-800' : 'text-slate-500'}>{label}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="olympiads-side-card rounded-3xl bg-gradient-to-br from-teal-900 to-cyan-900 p-5 text-white shadow-sm">
              <div className="flex items-center gap-2 text-teal-100"><Award className="h-5 w-5" aria-hidden="true" /><h2 className="font-black">Every effort counts</h2></div>
              <p className="mt-3 text-sm leading-6 text-white/75">Take questions one at a time. Complete your Olympiad and pass the final self-assessment to unlock certificates.</p>
              {progress.eligibilityScore !== null && <p className="mt-4 rounded-xl bg-white/10 p-3 text-sm font-bold">Free test: {progress.eligibilityScore}/25 · no pass mark</p>}
            </section>
          </aside>
        </div>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 px-1 text-xs text-slate-500">
          <span>JZD ScholarEX Olympiads · Progress saves in this browser.</span>
          {progress.stage !== 'grade' && progress.stage !== 'certificate' && <button type="button" onClick={restart} className="inline-flex items-center gap-1.5 font-bold text-slate-500 hover:text-rose-700"><RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset journey</button>}
        </footer>
      </div>

      {showDemo && (
        <div role="dialog" aria-modal="true" aria-labelledby="demo-certificate-heading" className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-slate-950/70 p-4 pt-10 sm:pt-12">
          <div className="w-full max-w-5xl">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3">
              <div><h2 id="demo-certificate-heading" className="font-black text-slate-900">Standard demo certificate</h2><p className="text-xs text-slate-500">Sample layout · not an issued credential</p></div>
              <div className="flex gap-2">
                <button type="button" onClick={printCertificate} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"><Download className="h-4 w-4" aria-hidden="true" /> Download / print</button>
                <button type="button" onClick={() => setShowDemo(false)} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50">Close</button>
              </div>
            </div>
            <Certificate profile={emptyProfile} grade="5" subject="Maths" issuedAt="" demo />
          </div>
        </div>
      )}
    </main>
  );
}

function StepHeading({ eyebrow, title, detail }: { eyebrow: string; title: string; detail: string }) {
  return (
    <div className="mb-6">
      <p className="text-sm font-bold uppercase tracking-wider text-teal-700">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-black text-slate-900">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{detail}</p>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block text-sm font-bold text-slate-700">
      <span className="mb-1.5 block">{label}{required && <span className="ml-1 text-rose-600" aria-hidden="true">*</span>}</span>
      {children}
    </label>
  );
}
