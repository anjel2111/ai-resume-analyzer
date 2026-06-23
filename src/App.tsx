import { useState } from 'react';
import { Header } from './components/Header';
import { ResumeDropzone } from './components/ResumeDropzone';
import { AnalysisDashboard } from './components/AnalysisDashboard';
import type { ResumeData } from './types/resume';
import { Sparkles, FileSearch, ShieldCheck } from 'lucide-react';
import { extractTextFromPdf } from './utils/pdfParser';
import { analyzeResumeText } from './utils/resumeAnalyzer';

export default function App() {
  // --- React State Hooks ---
  // In React, components are "reactive". When a state variable changes using its setter function, 
  // React automatically re-runs this component function and updates the UI in the browser DOM.



  // 2. isAnalyzing: a boolean flag to track if the mock AI parser is currently running
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);

  // 3. analysisResult: holds the parsed resume data returned from our simulated LLM extraction
  const [analysisResult, setAnalysisResult] = useState<ResumeData | null>(null);

  // --- Event Handlers & Callbacks ---
  // This function gets called when our ResumeDropzone component successfully validates a PDF file.
  const handleFileAccepted = async (acceptedFile: File) => {
    console.log(`Parsing file: ${acceptedFile.name} (${acceptedFile.size} bytes)`);
    setIsAnalyzing(true);

    try {
      // 1. Extract text from the PDF client-side
      const extractedText = await extractTextFromPdf(acceptedFile);
      
      // 2. Perform heuristic resume analysis on the extracted text
      const realAnalysis = analyzeResumeText(extractedText);

      // 3. Keep a slight delay of 1200ms so the premium scanning scanner animation gets to run
      setTimeout(() => {
        setAnalysisResult(realAnalysis);
        setIsAnalyzing(false);
      }, 1200);
    } catch (err: any) {
      console.error('Error analyzing resume:', err);
      alert(err.message || 'Unable to parse the PDF file. Please ensure it contains readable text.');
      setIsAnalyzing(false);
    }
  };

  // Reset function to clear the state and return back to the upload screen
  const handleReset = () => {
    setAnalysisResult(null);
    setIsAnalyzing(false);
  };

  return (
    // Top-level wrapper styled with dark mode gradients and grid overlay
    <div className="relative min-h-screen bg-black text-zinc-100 flex flex-col font-sans overflow-x-hidden selection:bg-violet-500/35 selection:text-white">
      {/* Grid texture overlay */}
      <div className="absolute inset-0 bg-grid-pattern pointer-events-none -z-10"></div>
      
      {/* Subtle radial dark overlay to fade grid at the edges */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0)_0%,rgba(0,0,0,0.85)_100%)] pointer-events-none -z-10"></div>

      {/* Decorative gradient glowing spheres behind the UI */}
      <div className="absolute top-[-10%] left-[10%] w-[600px] h-[600px] bg-violet-600/10 rounded-full blur-[140px] pointer-events-none -z-20"></div>
      <div className="absolute top-[20%] right-[5%] w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none -z-20"></div>
      <div className="absolute bottom-[10%] left-[20%] w-[600px] h-[600px] bg-fuchsia-600/5 rounded-full blur-[140px] pointer-events-none -z-20"></div>

      {/* Renders the top logo header */}
      <Header />

      {/* Main body content container with high spacing to clear the floating navbar */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-16 md:pt-40 md:pb-24 flex flex-col items-center justify-center">
        
        {/* Conditional Rendering Part 1: If we do NOT have an analysis result yet, show landing page & upload dropzone */}
        {!analysisResult ? (
          <div className="w-full text-center space-y-16 animate-[fade-in_0.5s_ease-out]">
            {/* Landing Intro Hero */}
            <div className="relative w-full max-w-4xl mx-auto space-y-6">
              
              {/* Floating ATS Metric Badge 1: ATS Score */}
              <div className="absolute hidden lg:flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-zinc-900/80 border border-zinc-800 backdrop-blur-md text-xs font-semibold text-emerald-400 shadow-xl shadow-black/40 animate-float-slow -left-12 top-6">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                <span>ATS Score: 92%</span>
              </div>

              {/* Floating ATS Metric Badge 2: Keyword Sync */}
              <div className="absolute hidden lg:flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-zinc-900/80 border border-zinc-800 backdrop-blur-md text-xs font-semibold text-violet-400 shadow-xl shadow-black/40 animate-float-medium -right-10 top-16">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                <span>Skills Synced</span>
              </div>

              {/* Floating ATS Metric Badge 3: Parsed PDF */}
              <div className="absolute hidden lg:flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-zinc-900/80 border border-zinc-800 backdrop-blur-md text-xs font-semibold text-zinc-300 shadow-xl shadow-black/40 animate-float-slow -left-8 bottom-0">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
                <span>PDF Parsed Clean</span>
              </div>

              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-semibold text-violet-400">
                <Sparkles className="h-3.5 w-3.5 animate-spin-slow text-violet-400" />
                <span>Next-Gen Candidate Parser</span>
              </span>
              
              <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] text-white">
                Optimize Your Resume for <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-zinc-100 via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
                  Applicant Tracking Systems
                </span>
              </h2>
              
              <p className="text-zinc-400 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
                Upload your resume in PDF format. Our artificial intelligence scanner analyzes your skills matching, estimates your ATS score, and provides instant optimization tips.
              </p>
            </div>

            {/* Drag & Drop Uploader Component */}
            <ResumeDropzone 
              onFileAccepted={handleFileAccepted} 
              isAnalyzing={isAnalyzing} 
            />

            {/* Core Feature Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-6">
              <div className="p-6 rounded-2xl bg-zinc-900/20 border border-zinc-800/60 text-left space-y-3 hover:border-zinc-700/85 transition-all duration-300 shadow-lg">
                <div className="p-2 w-fit rounded-lg bg-zinc-950 border border-zinc-850 text-violet-400 shadow-inner">
                  <FileSearch className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white tracking-tight">Full-Text Parsing</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">Processes file hierarchy, headers, dates, and experience blocks instantly.</p>
              </div>

              <div className="p-6 rounded-2xl bg-zinc-900/20 border border-zinc-800/60 text-left space-y-3 hover:border-zinc-700/85 transition-all duration-300 shadow-lg">
                <div className="p-2 w-fit rounded-lg bg-zinc-950 border border-zinc-850 text-indigo-400 shadow-inner">
                  <Sparkles className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white tracking-tight">Skill Mapping</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">Compares technical competencies against thousands of standard job postings.</p>
              </div>

              <div className="p-6 rounded-2xl bg-zinc-900/20 border border-zinc-800/60 text-left space-y-3 hover:border-zinc-700/85 transition-all duration-300 shadow-lg">
                <div className="p-2 w-fit rounded-lg bg-zinc-950 border border-zinc-850 text-emerald-400 shadow-inner">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-bold text-white tracking-tight">ATS Compliance</h4>
                <p className="text-xs text-zinc-400 leading-relaxed">Validates email structure, phone numbers, and structural readability indicators.</p>
              </div>
            </div>
          </div>
        ) : (
          /* Conditional Rendering Part 2: If we have an analysis result, render the analysis dashboard */
          <AnalysisDashboard 
            data={analysisResult} 
            onReset={handleReset} 
          />
        )}
      </main>

      {/* Footer bar */}
      <footer className="py-8 border-t border-zinc-900 text-center text-xs text-zinc-500">
        <p>© 2026 ResuMind AI. Built with React, TypeScript & Tailwind CSS.</p>
      </footer>
    </div>
  );
}
