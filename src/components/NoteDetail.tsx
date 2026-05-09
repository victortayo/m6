import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, PlayCircle, Minimize2, Maximize2, FileText, Activity, AlertCircle, History, ActivitySquare, CheckCircle, RefreshCw, Layers, User, Users, Clock, X, List, Library, Mic, Video, BookOpen, MessageSquare, PenTool, Trophy, Target, Zap, Brain, ArrowRight, ChevronRight, Info, Send, Loader2, Sparkles, Check, Lightbulb, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useIsScrolling } from '../hooks/useIsScrolling';
import { 
  generateMCQs, 
  generateVivaQuestions, 
  generateEssays, 
  MCQQuestion, 
  VivaQuestion, 
  EssayStructure 
} from '../services/geminiService';
import { notesContent } from '../data/notesContent';

interface NoteDetailProps {
  topic: { title: string; category?: string };
  specialtyTitle: string;
  relatedTopics?: { category: string; items: { title: string }[] }[];
  onTopicSelect?: (topic: { title: string; category?: string }) => void;
  onOpenQBank?: (topic: { title: string; category?: string }) => void;
  onBack: () => void;
}

export function NoteDetail({ topic, specialtyTitle, relatedTopics, onTopicSelect, onOpenQBank, onBack }: NoteDetailProps) {
  const [view, setView] = useState<'note' | 'exam'>('note');
  
  // Exam Mode States
  const [examType, setExamType] = useState<null | 'mcq' | 'viva' | 'essay'>(null);
  const [examSubState, setExamSubState] = useState<'selection' | 'setup' | 'active' | 'results' | 'list' | 'detail'>('selection');
  const [loading, setLoading] = useState(false);
  
  // MCQ Data
  const [mcqQuestions, setMcqQuestions] = useState<MCQQuestion[]>([]);
  const [currentMcqIdx, setCurrentMcqIdx] = useState(0);
  const [mcqAnswered, setMcqAnswered] = useState(false);
  const [selectedMcqAnswer, setSelectedMcqAnswer] = useState<string | null>(null);
  const [mcqScore, setMcqScore] = useState(0);
  
  // Viva Data
  const [vivaQuestions, setVivaQuestions] = useState<VivaQuestion[]>([]);
  const [currentVivaIdx, setCurrentVivaIdx] = useState(0);
  const [vivaHistory, setVivaHistory] = useState<{ type: 'ai' | 'user'; text: string; feedback?: string }[]>([]);
  const [userInput, setUserInput] = useState('');
  
  // Essay Data
  const [essays, setEssays] = useState<EssayStructure[]>([]);
  const [selectedEssay, setSelectedEssay] = useState<EssayStructure | null>(null);

  const [allExpanded, setAllExpanded] = useState(false);
  const [showSummary, setShowSummary] = useState(false);
  const [activeModal, setActiveModal] = useState<'toc' | 'topics' | null>(null);
  const [selectedImage, setSelectedImage] = useState<{ url: string, title: string, caption?: string, attribution?: string } | null>(null);
  
  const isScrolling = useIsScrolling(800);
  const showFloatingButtons = !isScrolling || activeModal !== null;
  const vivaEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of viva chat
  useEffect(() => {
    if (vivaEndRef.current) {
      vivaEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [vivaHistory]);

  // Note View collapsible sections
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({});

  const toggleSection = (id: string) => {
    setExpandedSections(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const contentData = notesContent[topic.title] || {};

  const renderContent = (content: string) => {
    const renderText = (text: string) => {
      const parts = text.split(/(\*\*.*?\*\*)/g);
      return parts.map((part, index) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={index} className="font-semibold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
        }
        return part;
      });
    };

    const lines = content.split('\n');
    const elements = [];
    let inPearl = false;
    let pearlContent: string[] = [];
    let pearlTitle = '';

    let inTable = false;
    let tableRows: string[][] = [];

    const flushTable = (key: number) => {
      if (inTable && tableRows.length > 0) {
        elements.push(
          <div key={`table-${key}`} className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700/60 shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  {tableRows[0].map((cell, idx) => (
                    <th key={idx} className="px-4 py-3 text-sm font-semibold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-700/60 break-words max-w-[200px]">
                      {renderText(cell)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700/60 bg-white dark:bg-slate-900">
                {tableRows.slice(1).map((row, rowIdx) => (
                  <tr key={rowIdx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx} className={`px-4 py-3 text-sm text-slate-700 dark:text-slate-300 break-words max-w-[200px] ${row[0].startsWith('**') ? 'bg-slate-50/50 dark:bg-slate-800/20' : ''}`}>
                        {renderText(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        inTable = false;
        tableRows = [];
      }
    };

    const flushPearl = (key: number) => {
      if (inPearl) {
        elements.push(
          <div key={`pearl-${key}`} className="my-6 relative bg-white/50 dark:bg-slate-900/40 backdrop-blur-xl rounded-xl p-5 border border-amber-200/50 dark:border-amber-900/30 shadow-sm overflow-hidden group">
            {/* Soft background glows */}
            <div className="absolute -top-32 -left-32 w-64 h-64 bg-amber-400/10 dark:bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-400/20 dark:group-hover:bg-amber-500/10 transition-all duration-700" />
            <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-orange-400/5 dark:bg-orange-500/5 rounded-full blur-3xl group-hover:bg-orange-400/10 transition-all duration-700" />
            
            {/* Title with Icon */}
            <h4 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2.5 mb-3 text-base relative z-10 tracking-tight">
              <div className="w-8 h-8 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm border border-amber-200/50 dark:border-amber-700/30 rounded-lg flex items-center justify-center shadow-sm transition-transform duration-500 group-hover:scale-110 shrink-0">
                <Lightbulb className="w-4 h-4 text-amber-500 dark:text-amber-400" />
              </div>
              {pearlTitle}
            </h4>

            {/* Content */}
            <div className="space-y-2.5 text-slate-700 dark:text-slate-300 leading-relaxed relative z-10 text-sm">
              {pearlContent.map((pc, pcI) => {
                const isHeading = pc.startsWith('**') && pc.endsWith('**');
                return (
                  <div key={pcI} className={isHeading ? 'font-semibold text-slate-900 dark:text-white text-base mt-4 mb-1' : ''}>
                    {renderText(pc)}
                  </div>
                );
              })}
            </div>
          </div>
        );
        inPearl = false;
        pearlContent = [];
        pearlTitle = '';
      }
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
        // Skip markdown table separator lines like |---|---|
        if (trimmed.replace(/[|\-\s]/g, '') === '') {
           continue;
        }
        
        if (!inTable) {
          inTable = true;
          tableRows = [];
        }
        
        const rowData = trimmed.split('|').slice(1, -1).map(s => s.trim());
        tableRows.push(rowData);
        continue;
      } else {
        if (inTable) flushTable(i);
      }

      if (trimmed.startsWith('**CLINICAL PEARL')) {
        flushPearl(i);
        inPearl = true;
        pearlTitle = trimmed.replace(/\*\*/g, '');
        continue;
      }

      if (inPearl) {
        if (trimmed === '') {
          flushPearl(i);
          continue;
        } else {
          pearlContent.push(trimmed);
          continue;
        }
      }

      if (trimmed.startsWith('•') || trimmed.startsWith('-')) {
        const text = trimmed.substring(1).trim();
        elements.push(
          <div key={i} className="flex gap-3 pl-2 sm:pl-4">
            <span className="text-indigo-500 dark:text-indigo-400 shrink-0 mt-[2px] font-bold text-lg leading-none">
              •
            </span>
            <span className="leading-relaxed">{renderText(text)}</span>
          </div>
        );
      } else if (trimmed === '') {
        // null
      } else {
        const isHeading = trimmed.startsWith('**') && trimmed.endsWith('**');
        elements.push(
          <p key={i} className={`leading-relaxed ${isHeading && elements.length > 0 ? 'pt-3' : ''}`}>
            {renderText(line)}
          </p>
        );
      }
    }
    
    flushPearl(lines.length);
    flushTable(lines.length);

    return (
      <div className="space-y-3">
        {elements}
      </div>
    );
  };

  const sections = [];
  
  const getSectionImages = (id: string) => contentData.images?.filter((img: any) => img.sectionId === id) || [];

  if (contentData.definition) {
    sections.push({ id: 'definition', title: 'Definition', icon: FileText, content: contentData.definition, images: getSectionImages('definition') });
  }

  if (contentData.anatomy) {
    sections.push({ id: 'anatomy', title: 'Relevant Anatomy', icon: ActivitySquare, content: contentData.anatomy, images: getSectionImages('anatomy') });
  }

  if (contentData.epidemiology) {
    sections.push({ id: 'epidemiology', title: 'Epidemiology', icon: Users, content: contentData.epidemiology, images: getSectionImages('epidemiology') });
  }

  sections.push(
    { id: 'aetiology', title: 'Aetiology and Risk Factors', icon: AlertCircle, content: contentData.aetiology || 'Underlying causes and risk factors for ' + topic.title + ' including genetic predisposition and environmental triggers.', images: getSectionImages('aetiology') },
    { id: 'history', title: 'History', icon: History, content: contentData.history || 'Key symptoms to look for: sudden onset pain, nausea, fever. Timing and progression of symptoms.', images: getSectionImages('history') },
    { id: 'examination', title: 'Examination', icon: ActivitySquare, content: contentData.examination || "Physical findings: tenderness, guarding, rebound tenderness. Specific signs such as Rovsing's sign or obturator sign.", images: getSectionImages('examination') },
    { id: 'investigation', title: 'Investigation', icon: Activity, content: contentData.investigation || 'Laboratory: FBC, CRP, U&Es. Imaging: Ultrasound, CT scan of the abdomen.', images: getSectionImages('investigation') }
  );

  if (contentData.differential) {
    sections.push({ id: 'differential', title: 'Differential Diagnosis', icon: List, content: contentData.differential, images: getSectionImages('differential') });
  }

  if (contentData.scoring) {
    sections.push({ id: 'scoring', title: 'Clinical Scoring', icon: CheckCircle, content: contentData.scoring, images: getSectionImages('scoring') });
  }

  sections.push(
    { id: 'management', title: 'Management', icon: Layers, content: contentData.management || 'Conservative vs Surgical. Antibiotic therapy, fluid resuscitation, and definitive operative management if indicated.', images: getSectionImages('management') }
  );

  if (contentData.complications) {
    sections.push({ id: 'complications', title: 'Complications', icon: AlertCircle, content: contentData.complications, images: getSectionImages('complications') });
  }

  const startExamMode = (type: 'mcq' | 'viva' | 'essay') => {
    if (type === 'mcq') {
      if (onOpenQBank) {
        onOpenQBank(topic);
        return;
      }
    }
    setExamType(type);
    if (type === 'mcq') setExamSubState('setup');
    else if (type === 'viva') fetchViva();
    else if (type === 'essay') fetchEssays();
  };

  const fetchMCQs = async (mode: 'Foundation' | 'Standard' | 'Challenge') => {
    setLoading(true);
    setExamSubState('active');
    setCurrentMcqIdx(0);
    setMcqScore(0);
    setMcqAnswered(false);
    setSelectedMcqAnswer(null);
    const data = await generateMCQs(topic.title, mode);
    setMcqQuestions(data);
    setLoading(false);
  };

  const fetchViva = async () => {
    setLoading(true);
    setExamSubState('active');
    setExamType('viva');
    setMcqAnswered(false);
    setCurrentVivaIdx(0);
    const data = await generateVivaQuestions(topic.title);
    setVivaQuestions(data);
    if (data.length > 0) {
      setVivaHistory([{ type: 'ai', text: data[0].question }]);
    }
    setLoading(false);
  };

  const fetchEssays = async () => {
    setLoading(true);
    setExamSubState('list');
    setExamType('essay');
    const data = await generateEssays(topic.title);
    setEssays(data);
    setLoading(false);
  };

  const handleMcqSubmit = (option: string) => {
    if (mcqAnswered) return;
    setSelectedMcqAnswer(option);
    setMcqAnswered(true);
    const currentQ = mcqQuestions[currentMcqIdx];
    if (option === currentQ.correctAnswer) {
      setMcqScore(prev => prev + 1);
    }
  };

  const handleVivaSubmit = () => {
    if (!userInput.trim() || loading) return;
    const currentQ = vivaQuestions[currentVivaIdx];
    const newUserHistory = [...vivaHistory, { type: 'user' as const, text: userInput }];
    setVivaHistory(newUserHistory);
    setUserInput('');

    // Simulate AI thinking and moving to next question
    setTimeout(() => {
      if (currentVivaIdx < vivaQuestions.length - 1) {
        const nextIdx = currentVivaIdx + 1;
        setCurrentVivaIdx(nextIdx);
        setVivaHistory(prev => [
          ...prev, 
          { type: 'ai', text: `Feedback on your answer: ${currentQ.feedback}\n\nNext question: ${vivaQuestions[nextIdx].question}` }
        ]);
      } else {
        setExamSubState('results');
      }
    }, 800);
  };

  const handleToggleView = (newView: 'note' | 'exam') => {
    setView(newView);
    if (newView === 'exam') {
      setExamType(null);
      setExamSubState('selection');
    }
  };

  const handleExpandAll = () => {
    const newState = !allExpanded;
    setAllExpanded(newState);
    const newExpanded: Record<string, boolean> = {};
    sections.forEach(s => newExpanded[s.id] = newState);
    setExpandedSections(newExpanded);
  };

  const handleScrollToSection = (id: string) => {
    if (!expandedSections[id]) {
      setExpandedSections(prev => ({ ...prev, [id]: true }));
    }
    setTimeout(() => {
      const element = document.getElementById(`section-${id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  return (
    <div className="flex flex-col w-full h-full max-w-5xl mx-auto pb-8 px-2 sm:px-6">
      {/* Main Content */}
      <div className="flex flex-col flex-1 w-full">
        {/* View Toggle */}
      <div className="flex justify-center mb-6 mt-4">
        <div className="bg-slate-200/50 dark:bg-slate-800/50 p-1 rounded-full flex text-sm font-medium">
          <button
            onClick={() => handleToggleView('note')}
            className={`px-6 py-2 rounded-full transition-all outline-none ${view === 'note' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
          >
            Study Note
          </button>
          <button
            onClick={() => handleToggleView('exam')}
            className={`px-6 py-2 rounded-full transition-all outline-none ${view === 'exam' ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
          >
            Exam Mode
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col flex-1"
        >
          {view === 'note' ? (
            <div className="flex flex-col gap-6">
              {/* Note Hero */}
              <div className="bg-slate-900 dark:bg-slate-900/60 rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-lg border border-slate-800/50">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
                
                <div className="relative z-10 flex flex-col items-start gap-4">
                  <span className="bg-white/10 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider text-indigo-300">
                    {specialtyTitle} {topic.category ? `• ${topic.category}` : ''}
                  </span>
                  <h1 className="text-3xl md:text-5xl font-display font-bold leading-tight">
                    {topic.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-slate-300 mt-2">
                    <div className="group relative flex items-center gap-1.5 cursor-help">
                      <User className="w-4 h-4" />
                      <span className="text-white font-medium">Admin</span>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-[10px] uppercase tracking-wider font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl border border-slate-700">
                        Author
                      </div>
                    </div>
                    <div className="text-slate-600">•</div>
                    <div className="group relative flex items-center gap-1.5 cursor-help">
                      <Clock className="w-4 h-4" />
                      <span>2 days ago</span>
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-[10px] uppercase tracking-wider font-bold rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl border border-slate-700">
                        Last Updated
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center px-1 gap-2">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setShowSummary(true)}
                    className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-3 sm:px-4 py-2 rounded-xl font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors shrink-0"
                  >
                    <FileText className="w-5 h-5" />
                    <span className="hidden sm:inline">Summary</span>
                  </button>
                </div>
                <button 
                  onClick={handleExpandAll}
                  className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors shrink-0"
                >
                  {allExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  <span className="hidden sm:inline">{allExpanded ? 'Collapse All' : 'Expand All'}</span>
                </button>
              </div>

              <div className="flex flex-col gap-3">
                {sections.map((section) => {
                  const isExpanded = expandedSections[section.id] || false;
                  return (
                    <div id={`section-${section.id}`} key={section.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden scroll-mt-20">
                      <button 
                        onClick={() => toggleSection(section.id)}
                        className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                            <section.icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                          </div>
                          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                            {section.title}
                          </h3>
                        </div>
                      </button>
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="border-t border-slate-100 dark:border-slate-800/60"
                          >
                            <div className="p-4 sm:p-5 pt-3 sm:pt-4 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-none prose prose-sm sm:prose-base dark:prose-invert">
                              {renderContent(section.content)}
                              
                              {section.images && section.images.length > 0 && (
                                <div className="mt-6 flex flex-wrap gap-4">
                                  {section.images.map((img: any, idx: number) => (
                                    <button 
                                      key={idx} 
                                      onClick={() => setSelectedImage(img)}
                                      className="group relative flex items-center gap-3 bg-slate-50 dark:bg-slate-800/50 p-3 pr-5 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all shadow-sm w-full sm:w-auto sm:max-w-sm hover:shadow-md"
                                    >
                                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-200 dark:bg-slate-900 overflow-hidden flex items-center justify-center shrink-0 shadow-inner group-hover:scale-105 transition-transform duration-300">
                                        <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                                      </div>
                                      <div className="flex flex-col items-start gap-0.5 text-left flex-1 min-w-0">
                                        <span className="font-bold text-slate-900 dark:text-white truncate w-full text-xs sm:text-sm">
                                          {img.title}
                                        </span>
                                      </div>
                                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white dark:bg-slate-800 shadow flex items-center justify-center -mr-2 group-hover:scale-110 transition-transform shrink-0">
                                        <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-600 dark:text-slate-400" />
                                      </div>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
                {(contentData.podcastUrl || true) && (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                        <Mic className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-display font-bold text-slate-800 dark:text-slate-100">Listen to the podcast</h3>
                    </div>
                    <div className="w-full">
                      <iframe style={{ borderRadius: '16px' }} src={contentData.podcastUrl || "https://open.spotify.com/embed/episode/7G51CBHttwVrtAOS3C9fWv?utm_source=generator"} width="100%" height="152" frameBorder="0" allowFullScreen={false} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title={`${topic.title} Podcast`}></iframe>
                    </div>
                    <p className="px-2 text-sm text-slate-500 dark:text-slate-400 italic">This podcast discusses the topic</p>
                  </div>
                )}
                {(contentData.videoUrl || true) && (
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-3 px-2">
                      <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center text-red-600 dark:text-red-400">
                        <Video className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-display font-bold text-slate-800 dark:text-slate-100">Watch a video</h3>
                    </div>
                    <div className="rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-900/50 flex flex-col w-full aspect-video shadow-sm border border-slate-200 dark:border-slate-800">
                      <iframe width="100%" height="100%" src={contentData.videoUrl || "https://www.youtube.com/embed/v9oEqA10v4A"} title={`${topic.title} YouTube Video`} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen></iframe>
                    </div>
                    <p className="px-2 text-sm text-slate-500 dark:text-slate-400 italic">This presentation video discusses the topic</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Exam Mode View */
            <div className="flex flex-col gap-6">
              {examType === null ? (
                /* Mode Selection */
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { id: 'mcq', title: 'Clinical MCQs', desc: 'Nigerian standard medical practice questions', icon: BookOpen, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/30', border: 'border-blue-100 dark:border-blue-800/50', accent: 'bg-blue-500' },
                    { id: 'viva', title: 'Viva & OSCE', desc: 'Prepare for oral exams and clinical cases', icon: MessageSquare, color: 'text-emerald-600', bg: 'bg-emerald-50 dark:bg-emerald-900/30', border: 'border-emerald-100 dark:border-emerald-800/50', accent: 'bg-emerald-500' },
                    { id: 'essay', title: 'Essay Mastery', desc: 'Learn how to structure your clinical essays', icon: PenTool, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/30', border: 'border-amber-100 dark:border-amber-800/50', accent: 'bg-amber-500' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => startExamMode(m.id as any)}
                      className={`relative group bg-white dark:bg-slate-900/40 p-6 rounded-[2rem] border ${m.border} shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all text-left flex flex-col items-start gap-4 overflow-hidden`}
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 translate-x-8 -translate-y-8 rounded-full opacity-10 blur-2xl group-hover:scale-150 transition-transform bg-current" style={{ color: `var(--${m.id}-color)` }}></div>
                      <div className={`w-12 h-12 rounded-2xl ${m.bg} flex items-center justify-center transition-transform group-hover:rotate-6`}>
                        <m.icon className={`w-6 h-6 ${m.color}`} />
                      </div>
                      <div>
                        <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mb-1">{m.title}</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed font-medium">{m.desc}</p>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className={`h-1 w-12 rounded-full ${m.accent}`}></div>
                        <ArrowRight className={`w-4 h-4 ${m.color} opacity-0 group-hover:opacity-100 transition-opacity`} />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                /* Specific Mode Content */
                <div className="bg-white/30 dark:bg-slate-900/10 rounded-[2.5rem] p-6 md:p-8 flex flex-col items-center justify-center min-h-[500px] relative">
                  {loading ? (
                    <div className="flex flex-col items-center gap-6">
                      <div className="flex items-center gap-1.5 h-12">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <motion.div
                            key={i}
                            animate={{
                              height: [12, 32, 12],
                              backgroundColor: ['#6366f1', '#a855f7', '#6366f1']
                            }}
                            transition={{
                              duration: 1.2,
                              repeat: Infinity,
                              delay: i * 0.15,
                              ease: "easeInOut"
                            }}
                            className="w-1.5 rounded-full"
                          />
                        ))}
                      </div>
                      <div className="text-center">
                        <p className="text-slate-900 dark:text-white font-display font-bold text-xl mb-1">Working on it...</p>
                        <p className="text-slate-500 dark:text-slate-400 text-xs font-medium animate-pulse tracking-wide uppercase">Consulting clinical guidelines</p>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full">
                      {/* Header for content views to manage back button and progress */}
                      {(examSubState === 'active' || examSubState === 'list' || examSubState === 'detail') && (
                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100 dark:border-slate-800/50">
                          <button 
                            onClick={() => {
                              if (examSubState === 'detail') setExamSubState('list');
                              else setExamType(null);
                            }}
                            className="flex items-center gap-2 text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors text-xs font-bold uppercase tracking-wider"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            Back
                          </button>
                          
                          {examSubState === 'active' && examType === 'mcq' && mcqQuestions.length > 0 && (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                              {currentMcqIdx + 1} / {mcqQuestions.length}
                            </span>
                          )}
                          {examSubState === 'active' && examType === 'viva' && (
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                              Stage {currentVivaIdx + 1} / 6
                            </span>
                          )}
                        </div>
                      )}

                      {/* MCQ UI */}
                      {examType === 'mcq' && (
                        <div className="w-full">
                          {examSubState === 'setup' && (
                            <div className="flex flex-col items-center gap-8 max-w-md mx-auto text-center px-4">
                              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-[2rem] flex items-center justify-center">
                                <BookOpen className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                              </div>
                              <div>
                                <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">MCQ Challenge</h2>
                                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Select your level for {topic.title}. All questions follow Nigerian clinical patterns.</p>
                              </div>
                              <div className="flex flex-col gap-4 w-full">
                                {[
                                  { id: 'Foundation', title: 'Foundation Practice', desc: '15 Questions • Build basics', icon: Target, color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
                                  { id: 'Standard', title: 'Standard Test', desc: '10 Questions • Exam level', icon: Zap, color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
                                  { id: 'Challenge', title: 'Challenge Mode', desc: '5 Questions • Tricky reasoning', icon: Trophy, color: 'text-red-500', bg: 'bg-red-50 dark:bg-red-900/20' },
                                ].map((m) => (
                                  <button
                                    key={m.id}
                                    onClick={() => fetchMCQs(m.id as any)}
                                    className="flex items-center gap-5 p-5 bg-white dark:bg-slate-800/40 rounded-[2rem] shadow-sm hover:shadow-md border border-slate-100 dark:border-slate-800 transition-all text-left w-full group"
                                  >
                                    <div className={`w-14 h-14 rounded-[1.25rem] ${m.bg} flex items-center justify-center shrink-0`}>
                                      <m.icon className={`w-7 h-7 ${m.color}`} />
                                    </div>
                                    <div className="flex-1">
                                      <h4 className="font-bold text-slate-900 dark:text-white text-base">{m.title}</h4>
                                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">{m.desc}</p>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {examSubState === 'active' && mcqQuestions.length > 0 && (
                            <div className="flex flex-col gap-6">
                              <div className="flex items-center justify-start">
                                <div className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 rounded-full text-indigo-600 dark:text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                                  {mcqQuestions[currentMcqIdx].difficulty}
                                </div>
                              </div>
                              
                              <h3 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-relaxed mb-2">
                                {mcqQuestions[currentMcqIdx].stem}
                              </h3>

                              <div className="grid grid-cols-1 gap-3">
                                {Object.entries(mcqQuestions[currentMcqIdx].options).map(([key, val]) => {
                                  const isCorrect = key === mcqQuestions[currentMcqIdx].correctAnswer;
                                  const isSelected = selectedMcqAnswer === key;
                                  
                                  let btnClass = "w-full p-5 rounded-2xl border text-left font-medium transition-all flex items-start gap-4 ";
                                  if (!mcqAnswered) {
                                    btnClass += "border-slate-200 dark:border-slate-800 hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300";
                                  } else if (isCorrect) {
                                    btnClass += "bg-green-50 dark:bg-green-900/20 border-green-500 text-green-700 dark:text-green-400 ring-1 ring-green-500 shadow-sm";
                                  } else if (isSelected) {
                                    btnClass += "bg-red-50 dark:bg-red-900/20 border-red-500 text-red-700 dark:text-red-400";
                                  } else {
                                    btnClass += "border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-50";
                                  }

                                  return (
                                    <button
                                      key={key}
                                      disabled={mcqAnswered}
                                      onClick={() => handleMcqSubmit(key)}
                                      className={btnClass}
                                    >
                                      <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold border transition-colors ${
                                        isSelected 
                                          ? (isCorrect ? 'bg-green-500 border-green-500 text-white' : 'bg-red-500 border-red-500 text-white')
                                          : (isCorrect && mcqAnswered ? 'bg-green-500 border-green-500 text-white' : 'border-slate-200 dark:border-slate-700 text-slate-400')
                                      }`}>
                                        {key}
                                      </span>
                                      <span className="flex-1 mt-1">{val}</span>
                                    </button>
                                  );
                                })}
                              </div>

                              {mcqAnswered && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                  className="mt-6 flex flex-col gap-6"
                                >
                                  <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-3xl overflow-hidden shadow-sm">
                                    <div className="p-6 md:p-8 flex flex-col gap-6">
                                      <div>
                                        <div className="flex items-center gap-2 mb-3">
                                          <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                                            <CheckCircle className="w-4 h-4 text-green-600" />
                                          </div>
                                          <h4 className="font-bold text-slate-900 dark:text-white">Detailed Explanation</h4>
                                        </div>
                                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">{mcqQuestions[currentMcqIdx].explanation}</p>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="bg-indigo-50/50 dark:bg-indigo-900/20 p-5 rounded-2xl">
                                          <div className="flex items-center gap-2 mb-2 text-indigo-600 dark:text-indigo-400">
                                            <Info className="w-4 h-4" />
                                            <span className="text-[10px] font-bold uppercase tracking-wider">Exam Insight</span>
                                          </div>
                                          <p className="text-xs text-indigo-900/80 dark:text-indigo-300 font-medium italic">"{mcqQuestions[currentMcqIdx].examInsight}"</p>
                                        </div>
                                        {mcqQuestions[currentMcqIdx].nigeriaVsGlobal && (
                                          <div className="bg-slate-100 dark:bg-slate-800/50 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                            <h5 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">Practice Context</h5>
                                            <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">{mcqQuestions[currentMcqIdx].nigeriaVsGlobal}</p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="flex flex-col sm:flex-row gap-3">
                                    <button 
                                      onClick={() => {
                                        if (currentMcqIdx < mcqQuestions.length - 1) {
                                          setCurrentMcqIdx(prev => prev + 1);
                                          setMcqAnswered(false);
                                          setSelectedMcqAnswer(null);
                                        } else {
                                          setExamSubState('results');
                                        }
                                      }}
                                      className="flex-1 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                                    >
                                      {currentMcqIdx < mcqQuestions.length - 1 ? 'Next Question' : 'View Results'}
                                      <ArrowRight className="w-5 h-5" />
                                    </button>
                                    <button 
                                      onClick={() => fetchViva()}
                                      className="py-3 px-6 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold rounded-2xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"
                                    >
                                      <MessageSquare className="w-5 h-5" />
                                      Try a Viva
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </div>
                          )}

                          {examSubState === 'results' && (
                            <div className="flex flex-col items-center gap-8 max-w-sm mx-auto animate-in zoom-in-95 duration-500">
                              <div className="relative">
                                <svg className="w-40 h-40 transform -rotate-90">
                                  <circle cx="80" cy="80" r="75" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="10" fill="none" />
                                  <circle cx="80" cy="80" r="75" className="stroke-indigo-500" strokeWidth="10" fill="none" strokeDasharray="471" strokeDashoffset={471 - (471 * (mcqScore / mcqQuestions.length))} strokeLinecap="round" />
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                  <span className="text-4xl font-display font-bold text-slate-900 dark:text-white">{Math.round((mcqScore / (mcqQuestions.length || 1)) * 100)}%</span>
                                  <span className="text-[10px] uppercase tracking-widest font-bold text-slate-400">Score</span>
                                </div>
                              </div>
                              <div className="text-center">
                                <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">
                                  {mcqScore / mcqQuestions.length >= 0.7 ? 'Excellent Grasp!' : 'Keep Practicing'}
                                </h2>
                                <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                                  {mcqScore / mcqQuestions.length >= 0.7 
                                    ? "You have a strong understanding of both basics and clinical reasoning for this topic." 
                                    : "Focus more on clinical reasoning and revise the management protocols for this system."}
                                </p>
                              </div>
                              <div className="flex flex-col gap-3 w-full">
                                <button onClick={() => setExamSubState('setup')} className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3 rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity">
                                  <RefreshCw className="w-5 h-5" /> Try Another Level
                                </button>
                                <button onClick={() => handleToggleView('note')} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 py-3 rounded-2xl font-bold transition-all flex items-center justify-center">Return to Note</button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* VIVA UI */}
                      {examType === 'viva' && (
                        <div className="w-full max-w-2xl flex flex-col gap-6 px-2">
                          <div className="shrink-0 flex items-center gap-3 p-1">
                            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                              <MessageSquare className="w-5 h-5" />
                            </div>
                            <div className="flex-1">
                              <h3 className="font-display font-bold text-slate-900 dark:text-white text-base">Viva & OSCE: {topic.title}</h3>
                            </div>
                          </div>

                          {examSubState === 'active' && (
                            <div className="flex flex-col gap-6 w-full">
                              <div className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden">
                                <h4 className="text-base md:text-lg font-bold text-slate-900 dark:text-white leading-relaxed">
                                  {vivaQuestions[currentVivaIdx]?.question}
                                </h4>
                              </div>

                              <AnimatePresence mode="wait">
                                {!mcqAnswered ? (
                                  <button
                                    key="see-answer"
                                    onClick={() => setMcqAnswered(true)}
                                    className="w-full py-3.5 bg-blue-600 text-white rounded-2xl font-bold text-base hover:bg-blue-700 transition-all flex items-center justify-center gap-3 shadow-lg shadow-blue-500/20 group"
                                  >
                                    <Check className="w-5 h-5 group-hover:scale-110 transition-transform" />
                                    Check Answer
                                  </button>
                                ) : (
                                  <motion.div
                                    key="feedback"
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex flex-col gap-6"
                                  >
                                    <div className="bg-slate-50 dark:bg-slate-800/80 p-6 md:p-8 rounded-[2rem] border border-slate-100 dark:border-slate-700">
                                      <div className="flex items-center gap-2 mb-4">
                                        <div className="w-6 h-6 bg-indigo-100 dark:bg-indigo-900/30 rounded-full flex items-center justify-center text-indigo-600">
                                          <CheckCircle className="w-4 h-4" />
                                        </div>
                                        <h5 className="font-bold text-slate-900 dark:text-white uppercase tracking-widest text-[10px]">Model Clinical Response</h5>
                                      </div>
                                      <p className="text-slate-700 dark:text-slate-200 leading-relaxed text-sm whitespace-pre-wrap">
                                        {vivaQuestions[currentVivaIdx]?.feedback}
                                      </p>
                                      
                                      <div className="mt-6 flex flex-wrap gap-2">
                                        {vivaQuestions[currentVivaIdx]?.expectedKeywords?.map((kw, i) => (
                                          <span key={i} className="px-3 py-1 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-full text-[10px] font-bold uppercase tracking-wider">
                                            {kw}
                                          </span>
                                        ))}
                                      </div>
                                    </div>

                                    <button
                                      onClick={() => {
                                        if (currentVivaIdx < vivaQuestions.length - 1) {
                                          setCurrentVivaIdx(prev => prev + 1);
                                          setMcqAnswered(false);
                                        } else {
                                          setExamSubState('results');
                                        }
                                      }}
                                      className="w-full py-3.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-base flex items-center justify-center gap-3"
                                    >
                                      {currentVivaIdx < vivaQuestions.length - 1 ? 'Next Question' : 'Complete Session'}
                                      <ArrowRight className="w-6 h-6" />
                                    </button>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}

                          {examSubState === 'results' && (
                            <div className="flex flex-col items-center justify-center text-center gap-8 animate-in zoom-in-95 duration-500">
                              <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/30 rounded-[2rem] flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                                <Trophy className="w-12 h-12" />
                              </div>
                              <div>
                                <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">Viva Session Complete</h2>
                                <p className="text-slate-500 dark:text-slate-400 font-medium">Excellent preparation. You've reviewed key clinical OSCE scenarios.</p>
                              </div>
                              <div className="flex flex-col gap-3 w-full">
                                <button onClick={() => setExamType(null)} className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3 rounded-2xl font-bold">Try Another Mode</button>
                                <button onClick={() => handleToggleView('note')} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 py-3 rounded-2xl font-bold">Return to Note</button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* ESSAY UI */}
                      {examType === 'essay' && (
                        <div className="w-full max-w-3xl">
                          {examSubState === 'list' && (
                            <div className="flex flex-col gap-8">
                              <div className="flex flex-col items-center text-center gap-3">
                                <div className="w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-2xl flex items-center justify-center text-purple-600 dark:text-purple-400 mb-2">
                                  <PenTool className="w-8 h-8" />
                                </div>
                                <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white">Essay Frameworks</h2>
                                <p className="text-slate-500 dark:text-slate-400 text-sm">High-yield long and short questions for {topic.title}. Focus on structure.</p>
                              </div>
                              
                              <div className="grid grid-cols-1 gap-4">
                                {essays.map((essay, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() => {
                                      setSelectedEssay(essay);
                                      setExamSubState('detail');
                                    }}
                                    className="group p-6 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl hover:border-purple-400 hover:shadow-lg transition-all text-left flex items-center justify-between"
                                  >
                                    <div className="flex-1 pr-4">
                                      <span className="text-[10px] font-bold uppercase tracking-widest text-purple-500 mb-2 block">High-yield Question</span>
                                      <h4 className="text-base font-bold text-slate-900 dark:text-white leading-relaxed">{essay.question}</h4>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-slate-300 group-hover:translate-x-1 transition-transform" />
                                  </button>
                                ))}
                              </div>

                              <div className="mt-4 p-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 rounded-3xl">
                                <div className="flex items-center gap-3 mb-3 text-amber-700 dark:text-amber-400">
                                  <Info className="w-5 h-5" />
                                  <h4 className="font-bold text-sm">Writing Tip</h4>
                                </div>
                                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">Examiners track your logical flow. Always start with a definition and divide your answer into Headings and Sub-headings. Never ignore emergencies.</p>
                              </div>
                            </div>
                          )}

                          {examSubState === 'detail' && selectedEssay && (
                            <div className="flex flex-col gap-8 animate-in fade-in duration-500">
                              {/* Essay Detail Content */}
                              <div className="p-1 px-4 border-l-4 border-purple-500">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Essay Question</span>
                                <h3 className="text-lg md:text-xl font-display font-bold text-slate-900 dark:text-white leading-tight mt-1">
                                  {selectedEssay.question}
                                </h3>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Structured Answer */}
                                <div className="space-y-6 flex flex-col">
                                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">Structured Answer Framework</h4>
                                  
                                  <div className="space-y-6">
                                    <section>
                                      <h5 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Introduction
                                      </h5>
                                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-2 pl-4 border-l border-slate-100 dark:border-slate-800">
                                        <p><span className="font-bold text-slate-800 dark:text-slate-200">Definition:</span> {selectedEssay.intro.definition}</p>
                                        <p><span className="font-bold text-slate-800 dark:text-slate-200">Context:</span> {selectedEssay.intro.context}</p>
                                      </div>
                                    </section>

                                    <section>
                                      <h5 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Diagnosis
                                      </h5>
                                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-3 pl-4 border-l border-slate-100 dark:border-slate-800">
                                        <div><p className="font-bold text-slate-800 dark:text-slate-200 mb-1">History:</p><p>{selectedEssay.body.diagnosis.history}</p></div>
                                        <div><p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Examination:</p><p>{selectedEssay.body.diagnosis.examination}</p></div>
                                        <div><p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Investigations:</p><p>{selectedEssay.body.diagnosis.investigations}</p></div>
                                      </div>
                                    </section>

                                    <section>
                                      <h5 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Management
                                      </h5>
                                      <div className="text-xs text-slate-600 dark:text-slate-400 space-y-3 pl-4 border-l border-slate-100 dark:border-slate-800">
                                        <div><p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Emergency Care:</p><p>{selectedEssay.body.management.emergency}</p></div>
                                        <div><p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Definitive Care:</p><p>{selectedEssay.body.management.definitive}</p></div>
                                        <div><p className="font-bold text-slate-800 dark:text-slate-200 mb-1">Complications:</p><p>{selectedEssay.body.management.complications}</p></div>
                                      </div>
                                    </section>

                                    <section>
                                      <h5 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2 text-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500" /> Conclusion
                                      </h5>
                                      <p className="text-xs text-slate-600 dark:text-slate-400 pl-4 border-l border-slate-100 dark:border-slate-800 italic">"{selectedEssay.conclusion}"</p>
                                    </section>
                                  </div>
                                </div>

                                {/* Examiner Expectations & Mistakes */}
                                <div className="flex flex-col gap-6">
                                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">Examiner Assessment</h4>
                                  
                                  <div className="bg-indigo-50 dark:bg-indigo-900/10 p-6 rounded-[2rem] border border-indigo-100 dark:border-indigo-800/40">
                                    <h5 className="text-indigo-600 dark:text-indigo-400 font-bold mb-4 flex items-center gap-2 text-xs">
                                      <CheckCircle className="w-4 h-4" /> Examiner Expectations
                                    </h5>
                                    <ul className="space-y-3">
                                      {selectedEssay.examinerExpectations.map((exp, i) => (
                                        <li key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                                          <span className="text-indigo-500 font-bold">•</span>
                                          <span>{exp}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  <div className="bg-red-50 dark:bg-red-900/10 p-6 rounded-[2rem] border border-red-100 dark:border-red-800/40">
                                    <h5 className="text-red-600 dark:text-red-400 font-bold mb-4 flex items-center gap-2 text-xs">
                                      <AlertCircle className="w-4 h-4" /> Common Mistakes
                                    </h5>
                                    <ul className="space-y-3">
                                      {selectedEssay.commonMistakes.map((mistake, i) => (
                                        <li key={i} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                                          <span className="text-red-500 font-bold">•</span>
                                          <span>{mistake}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>

                                  {selectedEssay.nigeriaVsGlobal && (
                                    <div className="bg-slate-50 dark:bg-slate-800 p-6 rounded-[2rem] border border-slate-200 dark:border-slate-700">
                                      <h5 className="text-slate-900 dark:text-white font-bold mb-3 text-xs">Practice Context</h5>
                                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed italic">{selectedEssay.nigeriaVsGlobal}</p>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <button 
                                onClick={() => setExamSubState('list')} 
                                className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-3 rounded-2xl font-bold mt-4"
                              >
                                Back to Essay List
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Summary Modal overlay */}
      <AnimatePresence>
        {showSummary && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setShowSummary(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              {/* Fixed Header */}
              <div className="px-6 py-4 md:px-8 md:py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900 z-10 shrink-0">
                <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                  Summary
                </h2>
                <button 
                  onClick={() => setShowSummary(false)}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="p-6 md:p-8 overflow-y-auto flex-1 custom-scrollbar">
                <div className="prose dark:prose-invert max-w-none text-slate-700 dark:text-slate-300">
                  {contentData.summary ? renderContent(contentData.summary.split('\n').filter(line => !line.trim().toUpperCase().includes('KEY POINTS')).join('\n').trim()) : (
                    <>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                        {topic.title} is a key clinical condition requiring prompt recognition and appropriate management strategy. This high-yield summary covers purely the core essence.
                      </p>
                      <br/>
                      <h4 className="font-bold text-slate-900 dark:text-white">High-Yield Pearls:</h4>
                      <ul className="list-disc pl-5 text-slate-600 dark:text-slate-300">
                        <li>Classic presentation trio</li>
                        <li>First-line versus definitive investigation</li>
                        <li>Immediate management priorities</li>
                        <li>Common complications to anticipate</li>
                      </ul>
                    </>
                  )}
                </div>
              </div>

              {/* Footer with Small Close Button */}
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex justify-end bg-slate-50/50 dark:bg-slate-800/30 shrink-0">
                <button 
                  onClick={() => setShowSummary(false)}
                  className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 font-bold py-2 px-5 rounded-xl transition-all active:scale-95 text-sm shadow-md"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedImage && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm"
              onClick={() => setSelectedImage(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden bg-slate-900 shadow-2xl rounded-2xl"
            >
              <div className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
                <h3 className="text-white font-bold text-lg px-2 isolate mix-blend-plus-lighter truncate">{selectedImage.title}</h3>
                <button 
                  onClick={() => setSelectedImage(null)}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex-1 overflow-auto bg-slate-950 flex items-center justify-center p-4 md:p-8 min-h-[50vh]">
                <img 
                  src={selectedImage.url} 
                  alt={selectedImage.title} 
                  className="max-w-full max-h-[60vh] object-contain rounded drop-shadow-lg"
                />
              </div>

              {(selectedImage.caption || selectedImage.attribution) && (
                <div className="p-5 bg-slate-900 border-t border-slate-800">
                  {selectedImage.caption && (
                    <p className="text-slate-300 text-sm leading-relaxed">{selectedImage.caption}</p>
                  )}
                  {selectedImage.attribution && (
                    <p className="text-slate-500 text-xs mt-2 italic flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" />
                      Image via {selectedImage.attribution}
                    </p>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Buttons */}
      <div className={`fixed right-6 bottom-28 sm:bottom-12 flex flex-col gap-3 z-40 transition-all duration-500 ${showFloatingButtons ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0 pointer-events-none'}`}>
        {view === 'note' && (
          <button
            onClick={() => setActiveModal('toc')}
            className="w-12 h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-slate-700 dark:text-slate-300 rounded-full flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors pointer-events-auto"
            aria-label="Table of Contents"
          >
            <List className="w-5 h-5" strokeWidth={2.5} />
          </button>
        )}
        {relatedTopics && onTopicSelect && (
          <button
            onClick={() => setActiveModal('topics')}
            className="w-12 h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-slate-700 dark:text-slate-300 rounded-full flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors pointer-events-auto"
            aria-label="More Topics"
          >
            <Library className="w-5 h-5" strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Navigation Sidebars */}
      <AnimatePresence>
        {activeModal !== null && (
          <>
            <motion.div 
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]"
              onClick={() => setActiveModal(null)}
            />
            
            {activeModal === 'toc' && (
              <motion.div
                key="sidebar-left"
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-80 max-w-[85vw] bg-white dark:bg-slate-900 p-6 overflow-y-auto shadow-2xl border-r border-slate-200 dark:border-slate-700 z-[101] flex flex-col"
              >
                <div className="flex items-center justify-between mb-8 shrink-0 mt-4 sm:mt-0">
                  <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                    On this page
                  </h2>
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {view === 'note' && (
                  <div className="flex flex-col gap-2 flex-1">
                    {sections.map(section => (
                      <button
                        key={section.id}
                        onClick={() => {
                          handleScrollToSection(section.id);
                          setActiveModal(null);
                        }}
                        className="text-left py-3.5 px-2 font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors border-b border-slate-100 dark:border-slate-800/50 last:border-0 flex items-center gap-3 active:bg-slate-50 dark:active:bg-slate-800/30 rounded-lg"
                      >
                        <section.icon className="w-4 h-4 text-slate-400" />
                        {section.title}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 sm:hidden flex justify-start">
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 text-sm shadow-sm"
                  >
                    <X className="w-4 h-4" />
                    Close
                  </button>
                </div>
              </motion.div>
            )}

            {activeModal === 'topics' && relatedTopics && onTopicSelect && (
              <motion.div
                key="sidebar-right"
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 right-0 w-80 max-w-[85vw] bg-white dark:bg-slate-900 p-6 overflow-y-auto shadow-2xl border-l border-slate-200 dark:border-slate-700 z-[101] flex flex-col"
              >
                <div className="flex items-center justify-between mb-8 shrink-0 mt-4 sm:mt-0">
                  <h2 className="text-xl font-display font-bold text-slate-900 dark:text-white">
                    More in {specialtyTitle}
                  </h2>
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex flex-col gap-4 flex-1">
                  {relatedTopics.map((group, idx) => (
                    <div key={idx} className="flex flex-col gap-2">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-2">
                        {group.category}
                      </h4>
                      <div className="flex flex-col gap-1 border-slate-100 dark:border-slate-800">
                        {group.items.map(item => (
                          <button
                            key={item.title}
                            onClick={() => {
                              onTopicSelect({ title: item.title, category: group.category });
                              setActiveModal(null);
                            }}
                            className={`text-left text-sm py-2 px-3 rounded-lg transition-colors ${item.title === topic.title ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'}`}
                          >
                            {item.title}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 sm:hidden flex justify-end">
                  <button 
                    onClick={() => setActiveModal(null)}
                    className="px-5 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold flex items-center justify-center gap-2 text-sm shadow-sm"
                  >
                    <X className="w-4 h-4" />
                    Close
                  </button>
                </div>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
    </div>
    </div>
  );
}
