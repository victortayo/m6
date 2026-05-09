import React, { useState } from 'react';
import { Book, PlaySquare, FileText, CheckCircle, RotateCcw, AlertCircle, ChevronLeft, ChevronRight, Activity, Filter, Target, Brain, Stethoscope, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateMCQs, MCQQuestion } from '../services/geminiService';

const specialties = [
  { id: 'surgery', title: 'Surgery' },
  { id: 'internal', title: 'Internal Medicine' },
  { id: 'pediatrics', title: 'Pediatrics' },
  { id: 'obgyn', title: 'Obstetrics & Gynecology' },
  { id: 'behav', title: 'Behavioral Science' }
];

const fallbackMock: MCQQuestion[] = [
  {
    stem: 'Network error: A 24-year-old male presents to the accident and emergency department in Lagos with a 1-day history of periumbilical pain that later migrated to the right iliac fossa. He is anorexic and nauseated. On examination, there is rebound tenderness at McBurney\'s point. What is the most appropriate next step in management?',
    options: {
      A: 'Abdominal ultrasound to confirm the diagnosis',
      B: 'Immediate appendectomy',
      C: 'Intravenous antibiotics and observation',
      D: 'CT scan of the abdomen and pelvis',
      E: 'Discharge with oral analgesics'
    },
    correctAnswer: 'B',
    explanation: 'The clinical presentation of migratory right iliac fossa pain, anorexia, and rebound tenderness at McBurney\'s point is classic for acute appendicitis. Given typical resource constraints and typical Nigerian surgical guidelines, clinical diagnosis is often sufficient to proceed to surgery without delaying for further imaging (like CT) when the presentation is classic, to prevent perforation.',
    optionAnalysis: {
      'A': 'Ultrasound is helpful if the diagnosis is unclear...',
      'C': 'Antibiotics alone are not the standard of care...',
      'D': 'CT scan is sensitive but often unavailable...',
      'E': 'Extremely dangerous...'
    },
    examInsight: 'Examiners often test the ability to make a clinical diagnosis of appendicitis without over-relying on advanced imaging.',
    nigeriaVsGlobal: 'In many low-resource settings, a strong clinical diagnosis of acute appendicitis is enough to warrant an appendectomy, avoiding the cost and delay of a CT scan.',
    difficulty: 'moderate'
  }
];

export function QBank({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<'main' | 'setup' | 'session' | 'results'>('main');
  const [setupStep, setSetupStep] = useState<number>(1);
  const [practiceType, setPracticeType] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [practiceMode, setPracticeMode] = useState<{id: string, count: number, label: string} | null>(null);
  
  const [questions, setQuestions] = useState<MCQQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);

  const handleStartPractice = () => {
    setView('setup');
    setSetupStep(1);
    setPracticeType(null);
    setSelectedSubject(null);
    setPracticeMode(null);
  };

  const startSession = async () => {
    setView('session');
    setLoading(true);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setQuestions([]);
    
    let topicToFetch = 'General Medical Practice';
    if (practiceType === 'subject' && selectedSubject) {
      topicToFetch = `Core topics in ${specialties.find(s => s.id === selectedSubject)?.title}`;
    } else if (practiceType === 'topic') {
      topicToFetch = 'Common Nigerian clinical cases'; // generic topic since search isn't fully wired for MVP
    } else if (practiceType === 'custom') {
      topicToFetch = 'A mix of surgical and medical emergencies';
    } else if (practiceType === 'exam') {
      topicToFetch = 'Comprehensive Clinical Exam Simulation (mixed subjects)';
    }

    const fetched = await generateMCQs(topicToFetch, practiceMode?.label as any || 'Standard');
    
    if (fetched && fetched.length > 0) {
      setQuestions(fetched);
    } else {
      setQuestions(fallbackMock);
    }
    
    setLoading(false);
  };

  const handleOptionSelect = (optionId: string) => {
    if (isAnswered) return;
    setSelectedOption(optionId);
    setIsAnswered(true);
    
    const currentQ = questions[currentQuestionIdx];
    if (optionId === currentQ?.correctAnswer) {
      setScore(s => s + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(c => c + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setView('results');
    }
  };

  return (
    <div className="flex flex-col w-full h-full pb-10">
      {view === 'main' && (
        <div className="flex flex-col gap-8 animate-in fade-in duration-500">
          <div className="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/40 p-6 sm:p-8 rounded-[2.5rem] relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-32 h-32 bg-indigo-200 dark:bg-indigo-500 rounded-full blur-3xl opacity-20 dark:opacity-10"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <button onClick={onBack} className="p-2 -ml-2 bg-white dark:bg-slate-800 rounded-full shadow-sm text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors border border-slate-100 dark:border-slate-700">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="h-6 w-px bg-indigo-200 dark:bg-indigo-800 mx-1"></div>
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Practice</span>
              </div>
              
              <h1 className="text-3xl font-bold font-display text-slate-900 dark:text-white leading-tight">
                Question Bank
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-sm leading-relaxed">
                Test your knowledge with clinically relevant MCQs designed specifically for Nigerian medical exams.
              </p>
            </div>
          </div>
          
          <div className="flex flex-col gap-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-2 mt-2">Recommended for you</h2>
            <div className="grid gap-4">
              <button onClick={handleStartPractice} className="flex items-center p-5 bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-800/60 transition-all text-left group">
                <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 mr-4 group-hover:scale-110 transition-transform">
                  <PlaySquare className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white">Start Practice</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Customize your session by subject or topic</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-700 group-hover:translate-x-1 transition-transform" />
              </button>

              <button onClick={() => { setPracticeType('exam'); setSetupStep(2); setView('setup'); }} className="flex items-center p-5 bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-800 hover:border-blue-200 dark:hover:border-blue-800/60 transition-all text-left group">
                <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 mr-4 group-hover:scale-110 transition-transform">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-slate-900 dark:text-white">Exam Simulation</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Timed, mixed exam-style test environments</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-300 dark:text-slate-700 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      )}

      {view === 'setup' && (
        <div className="flex flex-col gap-6 animate-in fade-in duration-300">
          <div className="flex items-center justify-between">
            <button onClick={() => setupStep === 1 ? setView('main') : setupStep === 1.5 ? setSetupStep(1) : (practiceType === 'exam' ? setView('main') : setSetupStep(1.5))} className="p-2 text-slate-500">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              {practiceType === 'exam' ? 'Step 1 of 1' : `Step ${setupStep === 1 ? '1' : setupStep === 1.5 ? '2' : '3'} of 3`}
            </span>
            <div className="w-10"></div>
          </div>

          {setupStep === 1 && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">What do you want to practice?</h2>
              
              <div className="space-y-3">
                <button 
                  onClick={() => { setPracticeType('subject'); setSetupStep(1.5); }}
                  className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-colors bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750`}
                >
                  <Activity className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold">By Subject</h4>
                    <p className="text-sm opacity-80 mt-1">Focus on a specific specialty like Surgery or Medicine</p>
                  </div>
                </button>

                <button 
                  onClick={() => { setPracticeType('topic'); setSetupStep(1.5); }}
                  className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-colors bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750`}
                >
                  <Filter className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold">By Topic</h4>
                    <p className="text-sm opacity-80 mt-1">Drill down into specific topics across subjects</p>
                  </div>
                </button>

                 <button 
                  onClick={() => { setPracticeType('custom'); setSetupStep(1.5); }}
                  className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-colors bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750`}
                >
                  <Target className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold">Custom Selection</h4>
                    <p className="text-sm opacity-80 mt-1">Mix multiple topics or subjects for a varied session</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {setupStep === 1.5 && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                {practiceType === 'subject' ? 'Select a Subject' : practiceType === 'topic' ? 'Select a Topic' : 'Select Topics'}
              </h2>
              
              <div className="flex flex-col gap-3">
                {practiceType === 'subject' && specialties.map(s => (
                  <button 
                    key={s.id}
                    onClick={() => { setSelectedSubject(s.id); setSetupStep(2); }}
                    className="w-full text-left p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-400 font-medium"
                  >
                    {s.title}
                  </button>
                ))}

                {practiceType === 'topic' && (
                  <div className="space-y-4">
                    <input 
                      type="text" 
                      placeholder="Search topic..." 
                      className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:border-indigo-500" 
                    />
                    <div className="space-y-2">
                       <button onClick={() => setSetupStep(2)} className="w-full text-left p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-400">Acute Abdomen (Surgery)</button>
                       <button onClick={() => setSetupStep(2)} className="w-full text-left p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-400">Hypertension (Internal Medicine)</button>
                       <button onClick={() => setSetupStep(2)} className="w-full text-left p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-400">Neonatal Jaundice (Pediatrics)</button>
                    </div>
                  </div>
                )}

                {practiceType === 'custom' && (
                  <div className="space-y-6">
                     <div>
                       <h3 className="font-bold text-slate-500 mb-3">Surgery</h3>
                       <div className="space-y-2">
                         <label className="flex items-center gap-3"><input type="checkbox" className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500" /> Acute Abdomen</label>
                         <label className="flex items-center gap-3"><input type="checkbox" className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500" /> Hernia</label>
                       </div>
                     </div>
                     <div>
                       <h3 className="font-bold text-slate-500 mb-3">Internal Medicine</h3>
                       <div className="space-y-2">
                         <label className="flex items-center gap-3"><input type="checkbox" className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500" /> Hypertension</label>
                         <label className="flex items-center gap-3"><input type="checkbox" className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500" /> Diabetes</label>
                       </div>
                     </div>
                     <button onClick={() => setSetupStep(2)} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold mt-4">Continue with Selection</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {setupStep === 2 && (
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">Select Practice Mode</h2>
              
              <div className="space-y-3">
                {(practiceType === 'exam' ? [
                  { id: 'mini', title: 'Mini Test', label: 'Mini Test', desc: 'Mixed topics, unpredictable.', count: 20, icon: Activity, color: 'text-indigo-500' },
                  { id: 'full', title: 'Full Test', label: 'Full Test', desc: 'Multiple subjects, exam simulation.', count: 50, icon: Brain, color: 'text-rose-500' },
                ] : [
                  { id: 'foundation', title: 'Foundation Practice', label: 'Foundation', desc: 'Build your basics. Focus on core concepts and definitions.', count: 15, icon: Target, color: 'text-emerald-500' },
                  { id: 'standard', title: 'Standard Test', label: 'Standard', desc: 'Exam-level practice. Mix of easy and moderate questions.', count: 10, icon: Activity, color: 'text-indigo-500' },
                  { id: 'challenge', title: 'Challenge Mode', label: 'Challenge', desc: 'High-yield, difficult questions. Clinical reasoning.', count: 5, icon: Brain, color: 'text-rose-500' },
                ]).map((mode) => (
                  <button 
                    key={mode.id}
                    onClick={() => setPracticeMode(mode)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-start gap-3 transition-colors ${practiceMode?.id === mode.id ? 'bg-indigo-50 border-indigo-200 dark:bg-indigo-900/20 dark:border-indigo-800' : 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'}`}
                  >
                     <mode.icon className={`w-5 h-5 mt-0.5 ${mode.color}`} />
                    <div className="flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="font-bold text-slate-900 dark:text-white">{mode.title}</h4>
                        <span className="text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-400">{mode.count} Qs</span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{mode.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <button 
                disabled={!practiceMode}
                onClick={startSession}
                className="w-full mt-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3.5 rounded-2xl font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Start Session
              </button>
            </div>
          )}
        </div>
      )}

      {view === 'session' && (
        <div className="flex flex-col gap-6 animate-in fade-in duration-300">
           <div className="flex items-center justify-between">
            <button onClick={() => setView('setup')} className="p-2 -ml-2 text-slate-500">
              <ChevronLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Question {currentQuestionIdx + 1} of {questions.length}</span>
            </div>
            <button onClick={() => setView('main')} className="text-xs font-bold text-rose-500 uppercase tracking-widest p-2">Exit</button>
          </div>

          {loading ? (
             <div className="flex flex-col items-center justify-center py-20 gap-4">
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
                <p className="text-slate-500 font-medium">Generating clinical questions...</p>
             </div>
          ) : questions.length > 0 && (
             <>
               <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-[2rem] border border-slate-200 dark:border-slate-700 shadow-sm">
                 <h3 className="text-base sm:text-lg text-slate-900 dark:text-white font-medium leading-relaxed mb-8">
                   {questions[currentQuestionIdx].stem}
                 </h3>

                 <div className="space-y-3">
                   {Object.entries(questions[currentQuestionIdx].options).map(([optId, optText]) => {
                     const isSelected = selectedOption === optId;
                     const isCorrect = questions[currentQuestionIdx].correctAnswer === optId;
                     let btnStyle = 'border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 bg-white dark:bg-slate-800';
                     let icon = null;

                     if (isAnswered) {
                       if (isSelected && isCorrect) {
                         btnStyle = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-900 dark:text-emerald-100';
                         icon = <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />;
                       } else if (isSelected && !isCorrect) {
                          btnStyle = 'border-rose-500 bg-rose-50 dark:bg-rose-900/20 text-rose-900 dark:text-rose-100';
                          icon = <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />;
                       } else if (isCorrect) {
                          btnStyle = 'border-emerald-500 bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border-dashed';
                          icon = <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />;
                       } else {
                          btnStyle = 'border-slate-200 dark:border-slate-700 opacity-50 bg-slate-50 dark:bg-slate-800/50';
                       }
                     } else if (isSelected) {
                        btnStyle = 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-900 dark:text-indigo-100';
                     }

                     return (
                       <button
                         key={optId}
                         onClick={() => handleOptionSelect(optId)}
                         disabled={isAnswered}
                         className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-4 ${btnStyle}`}
                       >
                         <div className="flex-1">
                           <span className="font-bold mr-2 text-slate-500 dark:text-slate-400">{optId}.</span>
                           <span className={isAnswered && (isSelected || isCorrect) ? 'font-medium' : ''}>{optText}</span>
                         </div>
                         {icon}
                       </button>
                     );
                   })}
                 </div>
               </div>

               <AnimatePresence>
                 {isAnswered && (
                   <motion.div
                     initial={{ opacity: 0, height: 0 }}
                     animate={{ opacity: 1, height: 'auto' }}
                     exit={{ opacity: 0, height: 0 }}
                     className="overflow-hidden"
                   >
                     <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 sm:p-8 rounded-[2rem] border border-indigo-100 dark:border-indigo-800/40 space-y-6">
                       <div>
                         <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                            Explanation
                         </h4>
                         <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                           {questions[currentQuestionIdx].explanation}
                         </p>
                       </div>

                       <div>
                          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 mb-3">Why others are wrong</h4>
                          <ul className="space-y-2">
                            {Object.entries(questions[currentQuestionIdx].optionAnalysis || {})
                              .filter(([key]) => key !== questions[currentQuestionIdx].correctAnswer)
                              .map(([optKey, reason], i) => (
                              <li key={i} className="text-sm text-slate-600 dark:text-slate-400 pl-3 border-l-2 border-slate-200 dark:border-slate-700">
                                <strong>{optKey}:</strong> {reason}
                              </li>
                            ))}
                          </ul>
                       </div>

                       <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex gap-4 items-start">
                         <Stethoscope className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                         <div>
                           <h5 className="font-bold text-slate-900 dark:text-white text-sm mb-1">Nigerian Context & Exam Insight</h5>
                           {questions[currentQuestionIdx].nigeriaVsGlobal && (
                              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{questions[currentQuestionIdx].nigeriaVsGlobal}</p>
                           )}
                           <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mt-2 italic">"{questions[currentQuestionIdx].examInsight}"</p>
                         </div>
                       </div>
                     </div>

                     <div className="mt-6 flex justify-end">
                        <button 
                           onClick={handleNextQuestion}
                           className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-xl hover:opacity-90 transition-opacity flex items-center gap-2"
                         >
                           {currentQuestionIdx < questions.length - 1 ? 'Next Question' : 'View Summary'}
                           <ChevronRight className="w-5 h-5" />
                        </button>
                     </div>
                   </motion.div>
                 )}
               </AnimatePresence>
             </>
          )}
        </div>
      )}

      {view === 'results' && (
        <div className="flex flex-col items-center justify-center text-center gap-8 py-10 animate-in zoom-in-95 duration-500">
           <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-[2rem] flex items-center justify-center text-emerald-600 dark:text-emerald-400">
             <Target className="w-12 h-12" />
           </div>
           
           <div>
             <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">Session Complete</h2>
             <p className="text-slate-500 dark:text-slate-400">You scored {score} out of {questions.length}</p>
           </div>
           
           <div className="w-full max-w-sm bg-white dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-700 text-left">
             <h3 className="font-bold text-slate-900 dark:text-white mb-4">Performance Feedback</h3>
             <ul className="space-y-3">
               <li className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                 <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" /> Strong grasp of basic concepts
               </li>
               <li className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                 <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" /> Revise management and complications
               </li>
             </ul>
           </div>

           <div className="flex flex-col w-full max-w-sm gap-3 mt-4">
              <button 
                onClick={() => setView('setup')}
                className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:opacity-90"
              >
                Practice Again
              </button>
              <button 
                onClick={() => setView('main')}
                className="w-full py-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-750"
              >
                Back to QBank Home
              </button>
           </div>
        </div>
      )}
    </div>
  );
}
