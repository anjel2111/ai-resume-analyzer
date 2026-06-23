import React, { useState, useEffect, useRef } from 'react';
import type { ResumeData } from '../types/resume';
import { gsap } from 'gsap';
import { 
  Mail, Phone, Code, Briefcase, FileText, 
  CheckCircle, PlusCircle, ChevronRight, 
  Award, Activity, Sparkles, Check, ListChecks
} from 'lucide-react';

interface AnalysisDashboardProps {
  data: ResumeData;
  onReset: () => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'skills' | 'experience' | 'feedback'>('overview');
  const [completedTasks, setCompletedTasks] = useState<number[]>([]);
  
  // Refs for GSAP animation targets
  const dashboardRef = useRef<HTMLDivElement>(null);
  const scoreTextRef = useRef<HTMLSpanElement>(null);
  const circularProgressRef = useRef<SVGCircleElement>(null);

  const toggleTask = (index: number) => {
    if (completedTasks.includes(index)) {
      setCompletedTasks(completedTasks.filter(item => item !== index));
    } else {
      setCompletedTasks([...completedTasks, index]);
    }
  };

  // Derived dynamic score: base score + 5 pts per recommendation task checked
  const dynamicScore = Math.min(100, data.atsScore + (completedTasks.length * 5));

  // Circular gauge setup
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (dynamicScore / 100) * circumference;

  // 1. GSAP Animated Counter & Circular Progress Gauge
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Animate score counter text
      const targetObj = { val: 0 };
      gsap.to(targetObj, {
        val: dynamicScore,
        duration: 1,
        ease: 'power2.out',
        onUpdate: () => {
          if (scoreTextRef.current) {
            scoreTextRef.current.innerText = Math.round(targetObj.val).toString();
          }
        }
      });

      // Animate SVG circle stroke
      if (circularProgressRef.current) {
        gsap.to(circularProgressRef.current, {
          strokeDashoffset: strokeDashoffset,
          duration: 1,
          ease: 'power2.out'
        });
      }
    });

    return () => ctx.revert();
  }, [dynamicScore, strokeDashoffset]);

  // 2. GSAP Fade-In/Slide-Up Animation for the entire dashboard on mount
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.anim-header-grid > div', 
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out' }
      );
      gsap.fromTo('.anim-tab-content',
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', delay: 0.4 }
      );
    }, dashboardRef);

    return () => ctx.revert();
  }, []);

  // Recalculate animation whenever activeTab switches
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.anim-tab-content',
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }
      );
    }, dashboardRef);

    return () => ctx.revert();
  }, [activeTab]);

  const getScoreStatus = (score: number) => {
    if (score >= 80) return { text: 'Excellent Match', color: 'text-emerald-400', stroke: 'stroke-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
    if (score >= 60) return { text: 'Good Fit', color: 'text-violet-400', stroke: 'stroke-violet-500', bg: 'bg-violet-500/10', border: 'border-violet-500/20' };
    return { text: 'Needs Alignment', color: 'text-amber-400', stroke: 'stroke-amber-500', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
  };

  const status = getScoreStatus(dynamicScore);

  // Skill matches ratio calculation
  const totalSkillsCount = data.matchedSkills.length + data.missingSkills.length;
  const matchRatioPercent = Math.round((data.matchedSkills.length / totalSkillsCount) * 100);

  return (
    <div ref={dashboardRef} className="w-full max-w-7xl mx-auto space-y-8 px-2">
      
      {/* 3 Recruiter-Grade SaaS Widgets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 anim-header-grid">
        
        {/* WIDGET 1: ATS SCORE ANALYZER */}
        <div className="saas-card p-6 flex flex-col items-center justify-between text-center relative overflow-hidden">
          <div className="w-full flex justify-between items-center mb-4">
            <span className="text-[10px] font-bold text-zinc-450 uppercase tracking-widest font-display">Recruiter Metric</span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold tracking-wider bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase">Live ATS Scale</span>
          </div>

          {/* SVG Score Gauge */}
          <div className="relative flex items-center justify-center w-32 h-32 my-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                className="stroke-zinc-800/60 fill-none"
                strokeWidth="8"
              />
              <circle
                ref={circularProgressRef}
                cx="60"
                cy="60"
                r={radius}
                className={`fill-none transition-all duration-100 ease-out ${status.stroke}`}
                strokeWidth="8"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold text-white tracking-tight font-mono">
                <span ref={scoreTextRef}>0</span>%
              </span>
              <span className="text-[9px] uppercase font-bold tracking-wider text-zinc-500">ATS Match</span>
            </div>
          </div>

          <div className="mt-4">
            <span className={`inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full ${status.bg} ${status.color} border ${status.border} shadow-md`}>
              <Activity className="h-3 w-3 mr-1" />
              {status.text}
            </span>
            <p className="text-[10px] text-zinc-400 mt-2 font-medium">Software Engineer Target Profile</p>
          </div>
        </div>

        {/* WIDGET 2: SKILL MATCH ENGINE */}
        <div className="saas-card p-6 flex flex-col justify-between">
          <div>
            <div className="w-full flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-zinc-450 uppercase tracking-widest font-display">Keyword Mapping</span>
              <span className="text-[10px] font-bold text-zinc-200 font-mono">{matchRatioPercent}% Match</span>
            </div>
            
            <h3 className="text-base font-bold text-white font-display">Skill Fit Index</h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Analyzes core technical keyword matching against automated ATS expectations.
            </p>

            {/* Simulated progress chart */}
            <div className="mt-5 space-y-2.5">
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                  <span>Matched Competencies</span>
                  <span className="text-white font-bold font-mono">{data.matchedSkills.length}</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 border border-zinc-850 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-550 shadow-[0_0_8px_rgba(16,185,129,0.3)]" 
                    style={{ width: `${(data.matchedSkills.length / totalSkillsCount) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-bold text-zinc-400">
                  <span>Missing Requirements</span>
                  <span className="text-white font-bold font-mono">{data.missingSkills.length}</span>
                </div>
                <div className="w-full h-2 bg-zinc-900 border border-zinc-850 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500 rounded-full transition-all duration-550 shadow-[0_0_8px_rgba(245,158,11,0.3)]" 
                    style={{ width: `${(data.missingSkills.length / totalSkillsCount) * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800/60 flex items-center justify-between text-[10px] text-zinc-400 font-medium">
            <span>Critical keywords matched</span>
            <span className="text-violet-400 font-bold">{data.matchedSkills[0]} & {data.matchedSkills[1]}</span>
          </div>
        </div>

        {/* WIDGET 3: RESUME HEALTH MONITOR */}
        <div className="saas-card p-6 flex flex-col justify-between">
          <div>
            <div className="w-full flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold text-zinc-450 uppercase tracking-widest font-display">Quality Grade</span>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Parser Approved</span>
            </div>

            <h3 className="text-base font-bold text-white font-display">Structure & Format</h3>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Validates formatting parameters to check if they block modern parser readers.
            </p>

            {/* Recruiter formatting checklist */}
            <div className="mt-4 space-y-3">
              {[
                { 
                  label: 'Formatting Hygiene', 
                  desc: 'Single-page layouts, normal fonts', 
                  score: `${data.formattingScore}%` 
                },
                { 
                  label: 'Keyword Density', 
                  desc: 'Ratio of target job phrases', 
                  score: data.keywordScore >= 75 ? 'Optimal' : data.keywordScore >= 45 ? 'Moderate' : 'Low' 
                },
                { 
                  label: 'Contact Integrity', 
                  desc: 'Valid emails and phone structure', 
                  score: (data.email !== 'N/A' && data.phone !== 'N/A') ? 'Verified' : (data.email !== 'N/A' || data.phone !== 'N/A') ? 'Partial' : 'Missing'
                }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-zinc-950/40 border border-zinc-850 shadow-inner">
                  <div className="text-[10px]">
                    <p className="font-bold text-zinc-200">{item.label}</p>
                    <p className="text-zinc-500 text-[8px] mt-0.5">{item.desc}</p>
                  </div>
                  <span className="text-[10px] font-bold text-zinc-300 font-mono">{item.score}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Profile Overview Card (Vercel Style) */}
      <div className="saas-card p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <span className="text-[9px] font-bold uppercase tracking-wider text-violet-400 bg-violet-500/10 border border-violet-500/20 px-2 py-0.5 rounded-full">
            Applicant Profile
          </span>
          <h2 className="text-xl font-bold text-white mt-2.5 font-display">{data.candidateName}</h2>
          <p className="text-xs text-zinc-450 max-w-3xl mt-1.5 leading-relaxed italic">
            "{data.summary}"
          </p>
        </div>

        <div className="flex flex-col gap-2.5 flex-shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 sm:border-l border-zinc-800 sm:pl-6 w-full sm:w-auto">
          <div className="flex items-center space-x-2 text-xs text-zinc-350">
            <Mail className="h-3.5 w-3.5 text-zinc-500" />
            <span className="font-mono text-[11px]">{data.email}</span>
          </div>
          <div className="flex items-center space-x-2 text-xs text-zinc-350">
            <Phone className="h-3.5 w-3.5 text-zinc-500" />
            <span className="font-mono text-[11px]">{data.phone}</span>
          </div>
          <button
            onClick={onReset}
            className="mt-2 text-xs font-bold px-3 py-2.5 rounded-xl border border-zinc-850 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 hover:text-white transition-all duration-200"
          >
            Upload New File
          </button>
        </div>
      </div>

      {/* Recruiter Analysis Tab Menu */}
      <div className="border-b border-zinc-850 flex space-x-8 overflow-x-auto whitespace-nowrap scrollbar-none pb-0.5">
        {[
          { id: 'overview', label: 'Executive Summary', icon: FileText },
          { id: 'skills', label: 'Skills Insights', icon: Code },
          { id: 'experience', label: 'Career Timeline', icon: Briefcase },
          { id: 'feedback', label: 'Recommendation Engine', icon: ListChecks },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-4 border-b-2 font-semibold text-xs tracking-wider uppercase transition-all duration-250 focus:outline-none font-display
                ${isActive 
                  ? 'border-violet-500 text-violet-400' 
                  : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                }
              `}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT PANEL */}
      <div className="saas-card p-6 min-h-[350px]">
        <div className="anim-tab-content">
          
          {/* TAB 1: EXECUTIVE SUMMARY */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                  <FileText className="h-4 w-4 text-violet-400" />
                  Executive Audit Summary
                </h3>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  We ran candidate algorithms against recruiter-centric standard checklists. The structure shows clean headers and a high degree of formatting hygiene. Review the detailed matching parameters below to maximize hiring likelihood.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-zinc-800/60">
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-zinc-450 uppercase tracking-widest flex items-center gap-1.5">
                    <Check className="h-3 w-3 text-emerald-400" />
                    Passed Core Audits
                  </h4>
                  <ul className="space-y-2">
                    {(() => {
                      const audits = [];
                      if (data.email !== 'N/A') audits.push('Valid email contact coordinates parsed cleanly');
                      if (data.phone !== 'N/A') audits.push('Valid telephone contact coordinates parsed cleanly');
                      if (data.skills.length >= 4) audits.push(`Core technical skills detected (${data.skills.slice(0, 3).join(', ')}...)`);
                      if (data.experience.length > 0) audits.push('Employment timeline items detected and verified');
                      if (audits.length === 0) audits.push('Basic text formatting guidelines met');
                      return audits.map((item, idx) => (
                        <li key={idx} className="flex items-start text-xs text-zinc-300 leading-relaxed">
                          <span className="text-emerald-400 mr-2 font-bold font-mono">✓</span>
                          {item}
                        </li>
                      ));
                    })()}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-zinc-450 uppercase tracking-widest flex items-center gap-1.5">
                    <Activity className="h-3 w-3 text-amber-400" />
                    Pending Core Improvements
                  </h4>
                  <ul className="space-y-2">
                    {(() => {
                      const improvements = [];
                      if (data.missingSkills.length > 0) {
                        improvements.push(`Missing ${data.missingSkills.length} recommended keywords for target job`);
                      }
                      if (data.email === 'N/A') improvements.push('Missing contact email address in header');
                      if (data.phone === 'N/A') improvements.push('Missing telephone number in header');
                      if (data.keywordScore < 60) improvements.push('Low keyword density: integrate more active verbs in roles');
                      if (improvements.length === 0) {
                        improvements.push('Quantify role achievements to optimize metric verification rates');
                      }
                      return improvements.map((item, idx) => (
                        <li key={idx} className="flex items-start text-xs text-zinc-350 leading-relaxed">
                          <span className="text-amber-400 mr-2 font-mono">⚠</span>
                          {item}
                        </li>
                      ));
                    })()}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SKILLS INSIGHTS DASHBOARD */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex justify-between items-start flex-wrap gap-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                    <Code className="h-4 w-4 text-violet-400" />
                    Skills Mapping & Fit
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    ATS scanners search for strict keywords specified by the job description to build fit scores.
                  </p>
                </div>
                
                {/* Simulated Industry Readiness Chart */}
                <div className="flex items-center space-x-2 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-1.5">
                  <Award className="h-4 w-4 text-violet-400" />
                  <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-wide font-display">
                    Industry Readiness Grade: {
                      dynamicScore >= 85 ? 'A+' :
                      dynamicScore >= 75 ? 'A' :
                      dynamicScore >= 65 ? 'B+' :
                      dynamicScore >= 55 ? 'B' : 'C'
                    }
                  </span>
                </div>
              </div>

              {/* Skills Visual Display */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-zinc-800/60">
                
                {/* Matched Keywords */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-emerald-450 uppercase tracking-widest flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-emerald-400" />
                    Matched Keywords ({data.matchedSkills.length})
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {data.matchedSkills.map((skill) => (
                      <span 
                        key={skill} 
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all duration-200 cursor-default flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Missing Keywords */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-bold text-amber-450 uppercase tracking-widest flex items-center gap-1.5">
                    <PlusCircle className="h-4 w-4 text-amber-400" />
                    Missing Recommended Keywords ({data.missingSkills.length})
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-relaxed mb-1">
                    Hiring algorithms heavily expect these technical variables in your application template:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {data.missingSkills.map((skill) => (
                      <span 
                        key={skill} 
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition-all duration-200 cursor-default flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Custom Industry Metrics Progress Bars */}
              <div className="p-4 rounded-2xl bg-zinc-950/40 border border-zinc-850 mt-6 space-y-3.5 shadow-inner">
                <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest font-display">
                  Industry-Level Competency Estimates
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(() => {
                    const hasSkill = (s: string) => data.skills.some(skill => skill.toLowerCase() === s.toLowerCase());
                    
                    // Frontend Architecture
                    const feSkills = ['react', 'next.js', 'html', 'css', 'javascript', 'typescript', 'tailwind css', 'vue', 'angular', 'webpack', 'vite', 'sass'];
                    const feCount = feSkills.filter(hasSkill).length;
                    const feScore = Math.min(100, Math.max(35, Math.round((feCount / 6) * 100)));
                    
                    // Systems Logic & API Design
                    const sysSkills = ['node.js', 'graphql', 'sql', 'mongodb', 'postgresql', 'python', 'rest apis', 'express', 'c++', 'java', 'go', 'rust', 'django', 'prisma', 'php', 'ruby'];
                    const sysCount = sysSkills.filter(hasSkill).length;
                    const sysScore = Math.min(100, Math.max(30, Math.round((sysCount / 5) * 100)));

                    // Automated Deployment & Testing
                    const devopsSkills = ['docker', 'jest', 'git', 'kubernetes', 'ci/cd', 'aws', 'linux', 'firebase'];
                    const devopsCount = devopsSkills.filter(hasSkill).length;
                    const devopsScore = Math.min(100, Math.max(25, Math.round((devopsCount / 4) * 100)));

                    // Modern Reactive Design
                    const reactSkills = ['react', 'tailwind css', 'typescript', 'webpack', 'vite', 'figma'];
                    const reactCount = reactSkills.filter(hasSkill).length;
                    const reactScore = Math.min(100, Math.max(40, Math.round((reactCount / 4) * 100)));

                    return [
                      { label: 'Frontend Architecture', score: `${feScore}%` },
                      { label: 'Systems Logic & API Design', score: `${sysScore}%` },
                      { label: 'Automated Deployment & Testing', score: `${devopsScore}%` },
                      { label: 'Modern Reactive Design', score: `${reactScore}%` }
                    ].map((bar, index) => (
                      <div key={index} className="space-y-1 bg-zinc-900 border border-zinc-800 p-3 rounded-xl shadow-md group hover:border-zinc-700 transition-all duration-200">
                        <div className="flex justify-between text-[10px] font-bold text-zinc-450">
                          <span>{bar.label}</span>
                          <span className="text-zinc-200 font-mono">{bar.score}</span>
                        </div>
                        <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden mt-1 border border-zinc-850">
                          <div 
                            className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700 group-hover:from-violet-400 group-hover:to-indigo-400" 
                            style={{ width: bar.score }}
                          ></div>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: CAREER TIMELINE */}
          {activeTab === 'experience' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                  <Briefcase className="h-4 w-4 text-violet-400" />
                  Extracted Career Timeline
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Verified experience timeline parsing from the uploaded PDF document structure.
                </p>
              </div>

              {/* Recruiter-Grade Timeline */}
              <div className="relative pl-6 border-l-2 border-zinc-850 space-y-8 ml-3 mt-6">
                {data.experience.map((exp, idx) => (
                  <div key={idx} className="relative group">
                    {/* Timeline dot */}
                    <div className="absolute -left-[32px] top-1.5 h-3.5 w-3.5 rounded-full bg-black border-2 border-violet-500 group-hover:scale-125 transition-transform duration-200 shadow-md">
                      <div className="h-1.5 w-1.5 bg-violet-500 rounded-full mx-auto mt-0.5"></div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                        <h4 className="text-sm font-bold text-white group-hover:text-violet-400 transition-colors duration-200 font-display">
                          {exp.role}
                        </h4>
                        <span className="text-[10px] font-semibold text-zinc-450 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-lg mt-1 sm:mt-0 font-mono">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-zinc-300">{exp.company}</p>
                      <p className="text-xs text-zinc-400 leading-relaxed mt-2 pt-2 border-t border-zinc-850">
                        {exp.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: RECOMMENDATION ENGINE */}
          {activeTab === 'feedback' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2 font-display">
                    <Sparkles className="h-4 w-4 text-violet-400" />
                    ATS Optimization Checklist
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Select tasks to simulate applying keyword and structure recommendations directly to your resume scorecard.
                  </p>
                </div>
                <div className="flex-shrink-0 bg-violet-500/10 px-3 py-1.5 rounded-xl border border-violet-500/20 text-[10px] font-bold text-violet-400 font-display">
                  Checklist Simulation Effect: +5% Score / Item
                </div>
              </div>

              {/* Recommendation Cards */}
              <div className="space-y-3 mt-4">
                {data.recommendations.map((rec, index) => {
                  const isCompleted = completedTasks.includes(index);
                  // Determine priority badge text and color based on index
                  const priority = index === 0 || index === 2 
                    ? { label: 'High Priority', style: 'bg-rose-500/10 text-rose-450 border border-rose-500/20' }
                    : { label: 'Medium Priority', style: 'bg-amber-500/10 text-amber-450 border border-amber-500/20' };

                  return (
                    <div 
                      key={index}
                      onClick={() => toggleTask(index)}
                      className={`p-4 rounded-2xl border cursor-pointer select-none flex items-start space-x-3 transition-all duration-200 hover:scale-[1.005]
                        ${isCompleted 
                          ? 'border-emerald-500/20 bg-emerald-500/5 opacity-80 shadow-md shadow-emerald-950/10' 
                          : 'border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 shadow-md'
                        }
                      `}
                    >
                      <div className="mt-0.5 flex-shrink-0">
                        {isCompleted ? (
                          <div className="p-1 rounded-md bg-emerald-500 text-white shadow-md">
                            <Check className="h-3 w-3" />
                          </div>
                        ) : (
                          <div className="p-1 rounded-md bg-zinc-950 border border-zinc-850 text-zinc-500 group-hover:border-zinc-750">
                            <div className="h-3 w-3"></div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-grow space-y-1">
                        <div className="flex justify-between items-center gap-4">
                          <p className={`text-xs font-semibold ${isCompleted ? 'text-zinc-500 line-through' : 'text-zinc-200'}`}>
                            {rec}
                          </p>
                          <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold tracking-wide uppercase border flex-shrink-0 ${priority.style}`}>
                            {priority.label}
                          </span>
                        </div>
                        {isCompleted && (
                          <span className="text-[9px] text-emerald-450 font-bold uppercase tracking-wider block">
                            Simulated Match Grade Recalculated (+5%)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Base formatting guidelines */}
              <div className="p-5 rounded-2xl border border-zinc-850 bg-zinc-950/40 space-y-3.5 mt-6 shadow-inner">
                <h4 className="text-[10px] font-bold text-zinc-450 uppercase tracking-widest font-display">
                  Recruiter Formatting Compliance Guidelines
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {data.feedback.map((item, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-xs text-zinc-350 leading-relaxed bg-zinc-900 border border-zinc-800/80 p-3.5 rounded-xl">
                      <ChevronRight className="h-3.5 w-3.5 text-violet-400 flex-shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
