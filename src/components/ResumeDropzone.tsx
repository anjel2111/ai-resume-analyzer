import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, AlertCircle, CheckCircle, RefreshCw } from 'lucide-react';

interface ResumeDropzoneProps {
  onFileAccepted: (file: File) => void;
  isAnalyzing: boolean;
}

export const ResumeDropzone: React.FC<ResumeDropzoneProps> = ({ onFileAccepted, isAnalyzing }) => {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [localFile, setLocalFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setErrorMsg(null);
    
    if (rejectedFiles.length > 0) {
      const error = rejectedFiles[0].errors[0];
      if (error.code === 'file-invalid-type') {
        setErrorMsg('Invalid file format. Please upload a standard PDF resume.');
      } else if (error.code === 'file-too-large') {
        setErrorMsg('File size exceeds limits. Maximum size is 5MB.');
      } else {
        setErrorMsg(error.message);
      }
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      setLocalFile(file);
      onFileAccepted(file);
    }
  }, [onFileAccepted]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf']
    },
    multiple: false,
    maxSize: 5 * 1024 * 1024,
    disabled: isAnalyzing
  });

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setLocalFile(null);
    setErrorMsg(null);
  };

  return (
    <div id="upload-zone" className="w-full max-w-2xl mx-auto relative">
      <div
        {...getRootProps()}
        className={`relative group cursor-pointer rounded-[32px] border-2 border-dashed p-10 md:p-14 text-center 
          transition-all duration-300 select-none overflow-hidden backdrop-blur-xl
          ${isDragActive && !isDragReject ? 'border-violet-500 bg-violet-500/10 scale-[1.01] shadow-[0_0_50px_rgba(124,58,237,0.25),_inset_0_1px_1px_rgba(255,255,255,0.1)]' : ''}
          ${isDragReject ? 'border-rose-500 bg-rose-500/10 shadow-[0_0_45px_rgba(239,68,68,0.2)]' : ''}
          ${!isDragActive && !localFile ? 'border-zinc-800/80 bg-gradient-to-b from-zinc-900/50 via-zinc-950/70 to-black/80 shadow-[0_0_25px_rgba(124,58,237,0.05),_inset_0_1px_2px_rgba(255,255,255,0.03)] hover:border-violet-500/50 hover:bg-gradient-to-b hover:from-zinc-900/60 hover:to-zinc-950/90 hover:shadow-[0_0_40px_rgba(124,58,237,0.18),_inset_0_1px_2px_rgba(255,255,255,0.06)]' : ''}
          ${localFile && !isAnalyzing ? 'border-emerald-500/50 bg-gradient-to-b from-zinc-900/40 to-emerald-950/10 shadow-[0_0_30px_rgba(16,185,129,0.08),_inset_0_1px_2px_rgba(255,255,255,0.03)]' : ''}
          ${isAnalyzing ? 'border-violet-500/30 cursor-wait bg-gradient-to-b from-zinc-900/40 to-zinc-950/70 shadow-[0_0_30px_rgba(124,58,237,0.1)]' : ''}
        `}
      >
        <input {...getInputProps()} />

        {/* Laser Sweep Scan effect */}
        {isAnalyzing && (
          <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-violet-400 to-transparent animate-scan-sweep pointer-events-none"></div>
        )}

        <div className="flex flex-col items-center justify-center space-y-5">
          {/* STATE 1: AI Analysis loading state */}
          {isAnalyzing ? (
            <>
              <div className="relative">
                <div className="absolute inset-0 rounded-full bg-violet-500/25 blur-[12px] animate-ping"></div>
                <div className="relative p-4 rounded-2xl bg-zinc-950 border border-zinc-800 text-white shadow-lg">
                  <RefreshCw className="h-6 w-6 animate-spin text-violet-400" />
                </div>
              </div>
              <div className="space-y-2.5">
                <h3 className="text-base font-bold text-white font-display">AI Engine Parsing Resume...</h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
                  Extracting experience modules, scanning technical keywords, and scoring layout parameters.
                </p>
                {/* Horizontal Progress Bar */}
                <div className="w-48 h-1.5 bg-zinc-900 border border-zinc-850 rounded-full mx-auto overflow-hidden mt-4">
                  <div className="h-full bg-gradient-to-r from-violet-500 via-indigo-500 to-fuchsia-500 rounded-full animate-[loading-bar_1.8s_ease-in-out_infinite]"></div>
                </div>
              </div>
            </>
          ) : localFile ? (
            /* STATE 2: File successfully loaded */
            <>
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 shadow-md">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div className="space-y-2">
                <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Resume Loaded</p>
                <h3 className="text-base font-bold text-white max-w-md truncate mx-auto">{localFile.name}</h3>
                <p className="text-[10px] text-zinc-400 font-medium">
                  {(localFile.size / 1024 / 1024).toFixed(2)} MB • PDF Format
                </p>
              </div>
              
              <button
                type="button"
                onClick={handleReset}
                className="mt-3 text-xs font-semibold px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-all duration-200"
              >
                Upload another file
              </button>
            </>
          ) : (
            /* STATE 3: Ready to drop file */
            <>
              <div className="relative group/icon flex items-center justify-center">
                {/* Ambient purple/blue glow behind the upload icon */}
                <div className="absolute -inset-4 bg-gradient-to-tr from-violet-600/30 to-blue-600/35 rounded-full blur-2xl opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 pointer-events-none"></div>
                
                <div className={`relative p-4 rounded-2xl border transition-all duration-300 shadow-md z-10
                  ${isDragActive ? 'border-violet-500 bg-violet-950/40 text-violet-400 shadow-violet-500/20' : 'border-zinc-800 bg-zinc-900/60 text-zinc-400 group-hover:text-violet-400 group-hover:border-violet-500/40'}
                `}>
                  <UploadCloud className={`h-6 w-6 relative z-10 ${isDragActive ? 'animate-bounce' : 'group-hover:-translate-y-0.5 transition-transform duration-300'}`} />
                </div>
              </div>
              
              <div className="space-y-2.5">
                <h3 className="text-base font-bold text-white font-display">
                  {isDragActive ? 'Release to upload PDF' : 'Upload your resume'}
                </h3>
                <p className="text-xs text-zinc-450 max-w-xs mx-auto leading-relaxed">
                  Drag and drop your resume file, or click to browse local files. Supports <span className="font-semibold text-violet-400">PDF</span> format up to 5MB.
                </p>
              </div>

              <span className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white hover:bg-zinc-200 text-xs font-semibold text-black shadow-md transition-all duration-250">
                Choose PDF File
              </span>
            </>
          )}
        </div>
      </div>

      {/* ERROR DISPLAY */}
      {errorMsg && (
        <div className="mt-4 p-4 rounded-2xl border border-rose-950/50 bg-rose-950/15 flex items-start space-x-3 text-left animate-[shake_0.4s_ease-in-out]">
          <AlertCircle className="h-5 w-5 text-rose-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-rose-450 uppercase tracking-widest">File Error</h4>
            <p className="text-xs text-rose-300 mt-0.5 font-medium">{errorMsg}</p>
          </div>
        </div>
      )}
    </div>
  );
};
