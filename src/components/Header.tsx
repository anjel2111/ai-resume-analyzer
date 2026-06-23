import React, { useState, useEffect } from 'react';
import { Cpu, ChevronRight } from 'lucide-react';

export const Header: React.FC = () => {
  // We use React state to detect whether the user has scrolled down the page.
  // This lets us toggle between a transparent background and a glassmorphic background.
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    
    // Add the listener when the component mounts to the screen
    window.addEventListener('scroll', handleScroll);
    
    // Clean up the event listener when the component unmounts to prevent memory leaks!
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="fixed top-4 left-0 right-0 z-50 flex justify-center px-4 w-full">
      <nav className={`w-full max-w-5xl rounded-2xl transition-all duration-300 px-6 backdrop-blur-md flex items-center justify-between border
        ${isScrolled 
          ? 'bg-zinc-950/70 border-zinc-800/80 shadow-[0_10px_30px_rgba(0,0,0,0.5)] py-2.5' 
          : 'bg-zinc-900/30 border-zinc-800/30 py-3.5'
        }
      `}>
        
        {/* Logo and Branding */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center bg-zinc-900 border border-zinc-800 text-white p-2 rounded-xl shadow-lg">
            <Cpu className="h-5 w-5 text-violet-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5 font-display">
              ResuMind
              <span className="text-[9px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase">
                SaaS
              </span>
            </h1>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="hidden md:flex items-center space-x-8">
          {[
            { label: 'Home', href: '#home' },
            { label: 'ATS Analysis', href: '#ats-analysis' },
            { label: 'Skills Report', href: '#skills-report' },
            { label: 'Dashboard', href: '#dashboard' }
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors duration-250"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Call to Action (CTA) */}
        <div className="flex items-center space-x-4">
          <a
            href="#ats-analysis"
            className="hidden sm:inline-flex items-center text-xs font-semibold text-zinc-400 hover:text-white transition-colors duration-250"
          >
            ATS Standings
          </a>
          
          {/* Recruiter-Grade CTA Button */}
          <a
            href="#upload-zone"
            className="relative inline-flex items-center justify-center p-0.5 overflow-hidden text-xs font-semibold text-white rounded-xl group bg-gradient-to-br from-violet-500 to-indigo-500 hover:text-white focus:outline-none transition-all duration-300 shadow-md shadow-violet-500/5 hover:shadow-violet-500/20"
          >
            <span className="relative px-4 py-2 transition-all duration-300 ease-in bg-zinc-950 rounded-[10px] group-hover:bg-opacity-0 flex items-center gap-1.5 border border-zinc-800/80 group-hover:border-transparent">
              Analyze Resume
              <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
            </span>
          </a>
        </div>

      </nav>
    </div>
  );
};

