/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BookOpen, Book, Sun, Moon, Search, Home, Download, Circle, Triangle, Square, PersonStanding, Users, Eye, Scan, Octagon, Star, Pentagon, Hexagon, FileText, ChevronRight, ChevronLeft, Diamond, Shield, Clover, Briefcase, FlaskConical, Compass, ShoppingBag } from 'lucide-react';
import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { NoteDetail } from './components/NoteDetail';
import { QBank } from './components/QBank';
import { DownloadsPage } from './components/DownloadsPage';
import { SearchPage } from './components/SearchPage';
import { useIsScrolling } from './hooks/useIsScrolling';

const specialties = [
  { id: 'surgery', title: 'Surgery', topics: 7, textColor: 'text-red-500', bgColor: 'bg-red-500/10', activeBgColor: 'group-active:bg-red-500/20', icon: Circle },
  { id: 'internal', title: 'Internal Medicine', topics: 8, textColor: 'text-blue-500', bgColor: 'bg-blue-500/10', activeBgColor: 'group-active:bg-blue-500/20', icon: Triangle },
  { id: 'pediatrics', title: 'Pediatrics', topics: 6, textColor: 'text-orange-400', bgColor: 'bg-orange-400/10', activeBgColor: 'group-active:bg-orange-400/20', icon: Square },
  { id: 'obgyn', title: 'Obstetrics & Gynecology', topics: 6, textColor: 'text-pink-500', bgColor: 'bg-pink-500/10', activeBgColor: 'group-active:bg-pink-500/20', icon: PersonStanding },
  { id: 'comhealth', title: 'Community Health', topics: 4, textColor: 'text-green-500', bgColor: 'bg-green-500/10', activeBgColor: 'group-active:bg-green-500/20', icon: Users },
  { id: 'ophth', title: 'Ophthalmology', topics: 4, textColor: 'text-cyan-500', bgColor: 'bg-cyan-500/10', activeBgColor: 'group-active:bg-cyan-500/20', icon: Eye },
  { id: 'rad', title: 'Radiology', topics: 3, textColor: 'text-slate-500', bgColor: 'bg-slate-500/10', activeBgColor: 'group-active:bg-slate-500/20', icon: Scan },
  { id: 'anesth', title: 'Anesthesiology', topics: 4, textColor: 'text-teal-500', bgColor: 'bg-teal-500/10', activeBgColor: 'group-active:bg-teal-500/20', icon: Octagon },
  { id: 'ent', title: 'Otorhinolaryngology', topics: 4, textColor: 'text-indigo-500', bgColor: 'bg-indigo-500/10', activeBgColor: 'group-active:bg-indigo-500/20', icon: Star },
  { id: 'behav', title: 'Behavioral Science', topics: 4, textColor: 'text-purple-500', bgColor: 'bg-purple-500/10', activeBgColor: 'group-active:bg-purple-500/20', icon: Pentagon },
  { id: 'pharm', title: 'Pharmacology', topics: 4, textColor: 'text-yellow-500', bgColor: 'bg-yellow-500/10', activeBgColor: 'group-active:bg-yellow-500/20', icon: Hexagon },
  { id: 'para', title: 'Parasitology', topics: 4, textColor: 'text-violet-500', bgColor: 'bg-violet-500/10', activeBgColor: 'group-active:bg-violet-500/20', icon: Diamond },
  { id: 'micro', title: 'Microbiology', topics: 4, textColor: 'text-rose-500', bgColor: 'bg-rose-500/10', activeBgColor: 'group-active:bg-rose-500/20', icon: Shield },
  { id: 'path', title: 'Pathology', topics: 4, textColor: 'text-emerald-500', bgColor: 'bg-emerald-500/10', activeBgColor: 'group-active:bg-emerald-500/20', icon: Clover },
];

const extraSections = [
  { id: 'clerkship', title: 'Clerkship Guide', description: 'Master your clinical rounds with site-specific tips.', icon: Briefcase, color: 'text-indigo-600', border: 'border-indigo-100 dark:border-indigo-900/30' },
  { id: 'research', title: 'Research Hub', description: 'From abstract to publication: a medical student’s toolkit.', icon: FlaskConical, color: 'text-rose-600', border: 'border-rose-100 dark:border-rose-900/30' },
  { id: 'pathways', title: 'Career Pathways', description: 'Explore residency options, electives, and step-by-step career guides.', icon: Compass, color: 'text-emerald-600', border: 'border-emerald-100 dark:border-emerald-900/30' },
];

const topicsData: Record<string, { category: string; items: { title: string }[] }[]> = {
  surgery: [
    { category: 'General Surgery', items: [{ title: 'Appendicitis' }, { title: 'Bowel Obstruction' }, { title: 'Hernias' }] },
    { category: 'Trauma & Emergency', items: [{ title: 'Blunt Abdominal Trauma' }, { title: 'Burns Management' }] },
    { category: 'Specialized', items: [{ title: 'Breast Lumps' }, { title: 'Thyroid Swellings' }] }
  ],
  internal: [
    { category: 'Cardiology', items: [{ title: 'Heart Failure' }, { title: 'Hypertension' }, { title: 'Acute Coronary Syndrome' }, { title: 'Arrhythmias' }] },
    { category: 'Pulmonology', items: [{ title: 'Asthma & COPD' }, { title: 'Pneumonia' }, { title: 'Tuberculosis' }, { title: 'Pleural Effusion' }] }
  ],
  pediatrics: [
    { category: 'Neonatology', items: [{ title: 'Neonatal Jaundice' }, { title: 'Neonatal Sepsis' }] },
    { category: 'General Pediatrics', items: [{ title: 'Severe Acute Malnutrition' }, { title: 'Sickle Cell Disease' }, { title: 'Measles' }, { title: 'Bronchopneumonia' }] }
  ],
  obgyn: [
    { category: 'Obstetrics', items: [{ title: 'Preeclampsia & Eclampsia' }, { title: 'Postpartum Hemorrhage' }, { title: 'Antepartum Hemorrhage' }] },
    { category: 'Gynecology', items: [{ title: 'Uterine Fibroids' }, { title: 'Endometriosis' }, { title: 'Pelvic Inflammatory Disease' }] }
  ],
  comhealth: [
    { category: 'Epidemiology', items: [{ title: 'Study Designs Overview' }, { title: 'Outbreak Investigation' }] },
    { category: 'Public Health', items: [{ title: 'National Immunization Schedule' }, { title: 'Maternal Mortality' }] }
  ],
  ophth: [
    { category: 'Anterior Segment', items: [{ title: 'Cataracts' }, { title: 'Glaucoma' }] },
    { category: 'Posterior Segment', items: [{ title: 'Diabetic Retinopathy' }, { title: 'Optic Neuritis' }] }
  ],
  rad: [
    { category: 'Fundamentals', items: [{ title: 'Chest X-Ray Interpretation' }, { title: 'Head CT Basics' }, { title: 'Abdominal X-Ray' }] }
  ],
  anesth: [
    { category: 'Clinical Practice', items: [{ title: 'Pre-operative Assessment' }, { title: 'Airway Management' }, { title: 'Spinal Anesthesia' }, { title: 'Local Anesthetics' }] }
  ],
  ent: [
    { category: 'Otology', items: [{ title: 'Otitis Media' }, { title: 'Hearing Loss Evaluation' }] },
    { category: 'Rhinology & Laryngology', items: [{ title: 'Epistaxis (Nosebleeds)' }, { title: 'Acute Tonsillitis' }] }
  ],
  behav: [
    { category: 'Psychotic Disorders', items: [{ title: 'Schizophrenia' }] },
    { category: 'Mood & Anxiety', items: [{ title: 'Major Depressive Disorder' }, { title: 'Bipolar Disorder' }, { title: 'Generalized Anxiety Disorder' }] }
  ],
  pharm: [
    { category: 'General Principles', items: [{ title: 'Pharmacokinetics Basics' }, { title: 'Pharmacodynamics' }] },
    { category: 'Systemic Pharmacology', items: [{ title: 'Antihypertensive Agents' }, { title: 'Classes of Antibiotics' }] }
  ],
  para: [
    { category: 'Protozoology', items: [{ title: 'Malaria' }, { title: 'Amoebiasis' }] },
    { category: 'Helminthology', items: [{ title: 'Ascariasis' }, { title: 'Schistosomiasis' }] }
  ],
  micro: [
    { category: 'Bacteriology', items: [{ title: 'Staphylococcal Infections' }, { title: 'Streptococcal Infections' }] },
    { category: 'Virology', items: [{ title: 'Hepatitis Viruses' }, { title: 'HIV/AIDS' }] }
  ],
  path: [
    { category: 'General Pathology', items: [{ title: 'Cell Injury & Death' }, { title: 'Inflammation' }] },
    { category: 'Systemic Pathology', items: [{ title: 'Neoplasia Basics' }, { title: 'Hemodynamic Disorders' }] }
  ]
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [isDark, setIsDark] = useState(false);
  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<string | null>(null);
  const [comingSoonId, setComingSoonId] = useState<string | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<{ title: string; category?: string } | null>(null);
  
  const isScrolling = useIsScrolling(800);

  const selectedSpecialty = specialties.find(s => s.id === selectedSpecialtyId);
  const comingSoonSection = extraSections.find(s => s.id === comingSoonId);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen flex flex-col pb-24 sm:pb-0 font-sans text-slate-800 dark:text-slate-200 transition-colors duration-300">
      {/* 1. Global Shell & Navigation */}
      <nav className="fixed top-0 left-0 right-0 h-14 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-800/60 z-50 px-6 flex items-center justify-between shadow-sm dark:shadow-none transition-colors duration-300">
        <div className="flex items-center gap-3">
          {(selectedSpecialty || comingSoonId || selectedTopic) && (
            <button 
              onClick={() => {
                if (selectedTopic) {
                  setSelectedTopic(null);
                } else if (selectedSpecialty) {
                  setSelectedSpecialtyId(null);
                } else {
                  setComingSoonId(null);
                }
              }} 
              className="sm:hidden p-1.5 -ml-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={2.5} />
            </button>
          )}
          <motion.button 
            whileTap={{ scale: 0.96 }}
            onClick={() => { setActiveTab('home'); setSelectedSpecialtyId(null); setComingSoonId(null); setSelectedTopic(null); }}
            className="text-xl font-display font-bold text-slate-900 dark:text-white outline-none flex items-center shrink-0 hover:opacity-75 transition-opacity duration-200 group"
          >
            materea<span className="text-red-500 group-hover:text-red-400 transition-colors duration-200">.</span>
          </motion.button>
          
          {selectedSpecialty && activeTab === 'home' && (
            <div className="hidden sm:flex items-center gap-3 ml-2">
              <div className="w-[1.5px] h-4 bg-slate-300 dark:bg-slate-700"></div>
              <div className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                {selectedSpecialty.title}
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-2 sm:gap-8 relative z-10">
          {/* Desktop Navigation Links (Hidden on Mobile) */}
          <div className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-500 dark:text-slate-400">
            <button 
              onClick={() => { setActiveTab('home'); setSelectedSpecialtyId(null); setComingSoonId(null); setSelectedTopic(null); }}
              className={`transition-colors hover:text-slate-900 dark:hover:text-white ${activeTab === 'home' && !selectedSpecialty && !comingSoonId && !selectedTopic ? 'text-slate-900 dark:text-white' : ''}`}
            >
              Home
            </button>
            <button 
              onClick={() => { setActiveTab('qbank'); setComingSoonId(null); setSelectedTopic(null); }}
              className={`transition-colors hover:text-slate-900 dark:hover:text-white ${activeTab === 'qbank' ? 'text-slate-900 dark:text-white' : ''}`}
            >
              Qbank
            </button>
            <button 
              onClick={() => setActiveTab('download')}
              className={`transition-colors hover:text-slate-900 dark:hover:text-white ${activeTab === 'download' ? 'text-slate-900 dark:text-white' : ''}`}
            >
              Downloads
            </button>
            <button 
              onClick={() => setActiveTab('store')}
              className={`transition-colors hover:text-slate-900 dark:hover:text-white ${activeTab === 'store' ? 'text-slate-900 dark:text-white' : ''}`}
            >
              Store
            </button>
          </div>

          {/* Search & Theme Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-full transition-colors text-slate-400 dark:text-slate-500 hover:text-indigo-500 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              aria-label="Toggle dark mode"
            >
              {isDark ? <Sun className="w-5 h-5" strokeWidth={2} /> : <Moon className="w-5 h-5" strokeWidth={2} />}
            </button>
            
            <button 
              onClick={() => setActiveTab('search')}
              className={`p-2 rounded-full transition-colors ${activeTab === 'search' ? 'text-yellow-500 bg-slate-50 dark:bg-slate-800/50' : 'text-slate-400 dark:text-slate-500 hover:text-yellow-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'}`}
            >
              <Search className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Main Content Container */}
      <main className="flex-1 mt-14 px-6 py-6 flex flex-col gap-8 w-full max-w-3xl mx-auto">
        {activeTab === 'download' ? (
          <DownloadsPage onBack={() => setActiveTab('home')} />
        ) : activeTab === 'qbank' ? (
          <QBank onBack={() => setActiveTab('home')} />
        ) : activeTab === 'store' ? (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mb-6 shadow-inner border border-amber-200 dark:border-amber-800/50">
              <ShoppingBag className="w-10 h-10 text-amber-600 dark:text-amber-400 animate-pulse" />
            </div>
            <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-4">
              materea Store
            </h1>
            <p className="text-slate-500 dark:text-slate-400 max-w-xs mb-8">
              Premium physical notes, clinical equipment, and medical merchandise are coming soon to your doorstep.
            </p>
            <button 
              onClick={() => setActiveTab('home')}
              className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-lg hover:shadow-xl dark:shadow-none transition-all active:scale-95"
            >
              Return Home
            </button>
          </div>
        ) : activeTab === 'search' ? (
          <SearchPage 
            topicsData={topicsData} 
            specialties={specialties} 
            onTopicSelect={(topic, specialtyId) => {
              setSelectedTopic({ title: topic.title, category: topic.category });
              setSelectedSpecialtyId(specialtyId);
              setActiveTab('home');
            }} 
          />
        ) : selectedTopic && selectedSpecialty ? (
          <NoteDetail 
            topic={selectedTopic} 
            specialtyTitle={selectedSpecialty.title} 
            relatedTopics={topicsData[selectedSpecialty.id]}
            onTopicSelect={setSelectedTopic}
            onOpenQBank={(t) => setActiveTab('qbank')}
            onBack={() => setSelectedTopic(null)} 
          />
        ) : comingSoonId && comingSoonSection ? (
          <div className="flex flex-col items-center justify-center py-20 text-center animate-in fade-in slide-in-from-bottom-8 duration-500">
            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-6 shadow-inner border border-slate-200 dark:border-slate-700">
              <comingSoonSection.icon className={`w-10 h-10 ${comingSoonSection.color} animate-pulse`} />
            </div>
            <h1 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-4">
              {comingSoonSection.title}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 max-w-xs mb-8">
              We're currently perfecting this module for you. Check back soon for high-yield content and tools.
            </p>
            <button 
              onClick={() => setComingSoonId(null)}
              className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-2xl shadow-lg hover:shadow-xl dark:shadow-none transition-all active:scale-95"
            >
              Back Home
            </button>
          </div>
        ) : activeTab === 'home' && !selectedSpecialty ? (
          <>
            {/* 3. The Hero / Welcome Card */}
            <section className="relative bg-slate-900 dark:bg-slate-900/60 dark:border dark:border-slate-800/50 rounded-3xl p-6 md:p-8 overflow-hidden shadow-xl shadow-slate-200/50 dark:shadow-none group shrink-0 transition-colors duration-300">
          {/* Background Decorations */}
          <div 
            className="absolute inset-0 opacity-20 dark:opacity-10 contrast-150 mix-blend-soft-light pointer-events-none" 
            style={{ backgroundImage: "url('https://grainy-gradients.vercel.app/noise.svg')" }}
          ></div>
          <div className="absolute top-0 right-0 -translate-y-1/3 translate-x-1/3 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-20 dark:opacity-30 mix-blend-overlay"></div>
          <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-48 h-48 bg-blue-500 rounded-full blur-3xl opacity-10 dark:opacity-20"></div>
          
          <div className="relative z-10 flex flex-col items-start">
            {/* Icon Banner */}
            <div className="w-12 h-12 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 border border-transparent dark:border-slate-700/50">
              <BookOpen className="w-6 h-6 text-slate-900 dark:text-slate-200" strokeWidth={2} />
            </div>

            {/* Headline */}
            <h1 className="font-display font-bold leading-tight mb-3 text-3xl md:text-4xl text-white">
              Your med school<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-blue-200">
                companion.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base font-medium text-slate-400 leading-relaxed max-w-xs">
              High-yield notes tailored for Nigerian clinical students.
            </p>
          </div>
        </section>

        {/* 4. "Clinical Rotations" Section (Specialties Grid) */}
        <section className="space-y-4 shrink-0">
          {/* Section Header */}
          <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-1">
            Clinical Rotations
          </h2>

          {/* The Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {specialties.map((spec, index) => (
              <motion.button 
                key={spec.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05, ease: 'easeOut' }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSelectedSpecialtyId(spec.id)}
            className="group relative flex items-center p-5 gap-5 bg-white/70 dark:bg-slate-900/40 hover:bg-white/90 dark:hover:bg-slate-800/60 active:bg-slate-50 dark:active:bg-slate-800/40 backdrop-blur-xl border border-white/40 dark:border-slate-700/50 rounded-2xl shadow-sm dark:shadow-none hover:shadow-xl dark:hover:shadow-lg dark:hover:shadow-slate-900/20 transition-all overflow-hidden text-left outline-none"
          >
            {/* Glossy Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/40 dark:from-white/5 to-transparent opacity-60 dark:opacity-20 pointer-events-none"></div>

            {/* Icon Box */}
            <div className={`relative z-10 w-14 h-14 rounded-[1.25rem] flex items-center justify-center shrink-0 ${spec.bgColor} ${spec.activeBgColor} transition-all duration-300 group-hover:scale-105 group-active:scale-95`}>
              <spec.icon className={`w-[26px] h-[26px] ${spec.textColor} opacity-90`} strokeWidth={2} />
            </div>

            {/* Text (Center) */}
            <div className="relative z-10 flex-1 min-w-0">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-100 group-hover:text-slate-700 dark:group-hover:text-white truncate transition-colors">
                {spec.title}
              </h3>
              <p className="font-light text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {spec.topics} High-Yield Topics
              </p>
            </div>

            {/* Hover Accent (Right Edge) */}
            <div className="relative z-10 w-1 h-8 rounded-full bg-slate-400/20 dark:bg-slate-600/30 group-hover:bg-slate-400/40 dark:group-hover:bg-slate-600/60 group-active:h-12 transition-all duration-300"></div>
          </motion.button>
        ))}
      </div>
    </section>

    {/* Section Divider */}
    <div className="w-full h-px bg-slate-200 dark:bg-slate-800/50 my-2"></div>

    {/* 5. "Academic Growth" Section (Clerkship & Research & Pathways) */}
    <section className="space-y-4 shrink-0 pb-12">
      <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase px-1">
        Professional Development
      </h2>
      
      <div className="flex flex-col gap-3">
        {extraSections.map((item, index) => (
          <motion.button
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.4 + (index * 0.1) }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setComingSoonId(item.id)}
            className={`group relative flex items-center p-4 gap-4 bg-white/40 dark:bg-slate-900/20 hover:bg-white/60 dark:hover:bg-slate-800/40 border ${item.border} rounded-2xl transition-all text-left outline-none`}
          >
            <div className={`w-12 h-12 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700/50 group-hover:shadow-md transition-shadow`}>
              <item.icon className={`w-5 h-5 ${item.color}`} strokeWidth={2} />
            </div>
            <div className="flex-1">
              <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                {item.description}
              </p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
          </motion.button>
        ))}
      </div>
    </section>
  </>
) : activeTab === 'home' && selectedSpecialty ? (
  <div className="flex flex-col w-full h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
    {/* Detail Hero Banner */}
    <div className={`relative ${selectedSpecialty.bgColor} dark:bg-slate-800/50 p-6 sm:p-8 rounded-3xl shadow-md dark:shadow-none border border-white/60 dark:border-slate-700/50 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 items-start w-full shrink-0 overflow-hidden transition-colors`}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/40 dark:from-white/5 to-transparent opacity-60 dark:opacity-20 pointer-events-none"></div>
      
      <div className="relative z-10 w-14 h-14 sm:w-16 sm:h-16 bg-white/90 dark:bg-slate-800 rounded-2xl shadow-sm flex items-center justify-center shrink-0 backdrop-blur-md border border-white/50 dark:border-slate-700/50">
        <selectedSpecialty.icon className={`w-7 h-7 sm:w-8 sm:h-8 ${selectedSpecialty.textColor} dark:text-slate-200`} strokeWidth={2} />
      </div>
      <div className="relative z-10">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white leading-tight break-words">
          {selectedSpecialty.title}
        </h1>
        <p className={`${selectedSpecialty.textColor} opacity-80 dark:text-slate-400 dark:opacity-100 text-sm mt-1 font-medium`}>
          Select a topic to start reading.
        </p>
      </div>
    </div>

    {/* Topics List */}
    <div className="flex flex-col mt-2">
      {topicsData[selectedSpecialty.id]?.map((group, groupIndex) => (
        <motion.div
           key={group.category}
           initial={{ opacity: 0, y: 10 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ duration: 0.3, delay: groupIndex * 0.1, ease: 'easeOut' }}
           className="mt-6"
        >
          <h3 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 pl-4 mb-3">
             {group.category}
          </h3>
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm divide-y divide-slate-100 dark:divide-slate-800/60 overflow-hidden">
             {group.items.map((topic) => (
               <motion.div
                 whileTap={{ scale: 0.98 }}
                 key={topic.title}
                 onClick={() => setSelectedTopic({ title: topic.title, category: group.category })}
                 className="flex items-center p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 active:bg-slate-100 dark:active:bg-slate-800 transition-colors group cursor-pointer outline-none"
               >
                 <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center group-hover:bg-white dark:group-hover:bg-slate-700 transition-all group-active:scale-90 shrink-0">
                   <FileText className="w-[18px] h-[18px] text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300 transition-colors" strokeWidth={2} />
                 </div>
                 <div className="flex-1 ml-4 text-[15px] font-semibold text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">
                   {topic.title}
                 </div>
                 <ChevronRight className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0" strokeWidth={2.5} />
               </motion.div>
             ))}
          </div>
        </motion.div>
      ))}
    </div>
  </div>
) : (
  <div className="flex-1 flex flex-col items-center justify-center text-slate-400 pb-20">
    <div className="text-lg font-medium tracking-tight">Coming soon.</div>
  </div>
)}

{/* Bottom padding spacer to clear mobile bottom nav safely */}
<div className="h-4 shrink-0 sm:hidden"></div>
</main>

      {/* Bottom Navigation (Mobile Only) preserving existing capability */}
      <nav className={`sm:hidden fixed bottom-6 inset-x-6 h-[72px] bg-white/60 dark:bg-[#0B1221]/95 backdrop-blur-3xl rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.3)] z-50 flex items-center justify-between px-6 border border-white/40 dark:border-white/10 transition-all duration-500 ${
        isScrolling ? 'translate-y-12 opacity-0 pointer-events-none' : 'translate-y-0 opacity-100'
      }`}>
        {[
          { id: 'home', icon: Home },
          { id: 'search', icon: Search },
          { id: 'qbank', icon: Book },
          { id: 'store', icon: ShoppingBag },
          { id: 'download', icon: Download },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              if (item.id === 'home') setSelectedSpecialtyId(null);
            }}
            className={`p-3 rounded-full transition-all duration-300 relative overflow-hidden ${
              activeTab === item.id ? 'text-slate-900 dark:text-yellow-400 cursor-default' : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            {activeTab === item.id && (
              <div className="absolute inset-0 bg-slate-900/5 dark:bg-yellow-400/10 backdrop-blur-sm rounded-full scale-100 transition-transform" />
            )}
            <item.icon className={`w-6 h-6 relative z-10 ${activeTab === item.id ? 'fill-slate-900/5 dark:fill-yellow-400/10 stroke-[1.5px]' : 'stroke-2'}`} />
          </button>
        ))}
      </nav>
    </div>
  );
}
