import React, { useState, useEffect } from "react";
import { 
  Settings, 
  Trash2, 
  ShieldAlert, 
  CheckCircle2, 
  User, 
  Award, 
  FileCheck, 
  Database,
  Terminal,
  RotateCcw
} from "lucide-react";

interface SettingsViewProps {
  onClearHistory: () => void;
  historyCount: number;
}

export default function SettingsView({ onClearHistory, historyCount }: SettingsViewProps) {
  const [studentName, setStudentName] = useState("");
  const [enrollmentId, setEnrollmentId] = useState("");
  const [branch, setBranch] = useState("B.Tech Cybersecurity");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load student profile on mount
  useEffect(() => {
    setStudentName(localStorage.getItem("aegis_student_name") || "");
    setEnrollmentId(localStorage.getItem("aegis_enrollment_id") || "");
    setBranch(localStorage.getItem("aegis_branch") || "B.Tech Cybersecurity");
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("aegis_student_name", studentName);
    localStorage.setItem("aegis_enrollment_id", enrollmentId);
    localStorage.setItem("aegis_branch", branch);
    
    // dispatch local event to notify other views
    window.dispatchEvent(new Event("aegis_student_profile_updated"));
    
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleResetProfile = () => {
    setStudentName("");
    setEnrollmentId("");
    setBranch("B.Tech Cybersecurity");
    localStorage.removeItem("aegis_student_name");
    localStorage.removeItem("aegis_enrollment_id");
    localStorage.removeItem("aegis_branch");
    window.dispatchEvent(new Event("aegis_student_profile_updated"));
  };

  return (
    <div className="space-y-6 max-w-4xl animate-fade-in">
      {/* Module Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-500" />
          Settings & Presentation Configuration
        </h2>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Configure diagnostic filters, local data structures, and personalize academic defense parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Personalization / Academic Credentials */}
        <div className="p-6 bg-slate-950/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
            <Award className="w-5 h-5 text-amber-500" />
            <h4 className="text-sm font-bold text-slate-200">Academic Defence Credentials</h4>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-mono uppercase block">Presenter Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500 pointer-events-none">
                  <User className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full pl-9 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase block">Enrollment ID / Roll No</label>
                <input
                  type="text"
                  value={enrollmentId}
                  onChange={(e) => setEnrollmentId(e.target.value)}
                  placeholder="e.g. 102003442"
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono uppercase block">Branch / Semester</label>
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g. B.Tech CSE (CyberSecurity)"
                  className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-1.5">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-slate-100 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileCheck className="w-3.5 h-3.5" /> Save Credentials
              </button>
              <button
                type="button"
                onClick={handleResetProfile}
                className="p-2.5 bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 rounded-xl transition"
                title="Reset Details"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>

            {saveSuccess && (
              <div className="p-2.5 bg-emerald-950/20 border border-emerald-500/20 rounded-xl flex items-center gap-2 text-[10px] text-emerald-400 font-mono animate-pulse">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Credentials saved! Updates apply to headers.</span>
              </div>
            )}
          </form>
        </div>

        {/* Data & Sandbox Management */}
        <div className="p-6 bg-slate-950/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-900 pb-3">
              <Database className="w-5 h-5 text-purple-400" />
              <h4 className="text-sm font-bold text-slate-200">Sandbox Cache & Storage</h4>
            </div>

            <div className="space-y-3 text-xs leading-relaxed text-slate-400">
              <p>
                All extracted metadata hashes, WHOIS parameters, and diagnostic profiles are stored strictly within your browser&apos;s isolated <strong>localStorage</strong> directory.
              </p>
              <div className="p-3 bg-slate-900/50 border border-slate-850 rounded-xl font-mono text-[10px] flex items-center justify-between">
                <span>ACTIVE CACHE ENTRIES:</span>
                <span className="font-bold text-blue-400">{historyCount} scans recorded</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={onClearHistory}
              disabled={historyCount === 0}
              className="w-full py-2.5 bg-red-900/10 hover:bg-red-900/20 border border-red-500/25 text-red-400 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Purge Forensics History
            </button>
            
            <div className="flex gap-2 p-3 bg-blue-950/10 border border-blue-500/15 rounded-xl">
              <ShieldAlert className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                <strong>NOTE:</strong> Purging is irreversible. It flushes all cached target profiles from localStorage. It will not interfere with active backend connections.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cyber Technical Summary Card */}
      <div className="p-6 bg-slate-950/60 border border-slate-800/80 rounded-2xl space-y-3">
        <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <Terminal className="w-4.5 h-4.5 text-blue-500" />
          Technical Infrastructure Overview
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono text-slate-400">
          <div className="p-3 bg-slate-900/30 border border-slate-900 rounded-xl">
            <span className="text-[9px] text-slate-500 block">HTTP ENGINE</span>
            <span className="text-slate-200">Express + Vite</span>
          </div>
          <div className="p-3 bg-slate-900/30 border border-slate-900 rounded-xl">
            <span className="text-[9px] text-slate-500 block">COMPILING BASE</span>
            <span className="text-slate-200">Node / TypeScript</span>
          </div>
          <div className="p-3 bg-slate-900/30 border border-slate-900 rounded-xl">
            <span className="text-[9px] text-slate-500 block">SECURITY PROTOCOL</span>
            <span className="text-slate-200">Direct TCP Socket</span>
          </div>
          <div className="p-3 bg-slate-900/30 border border-slate-900 rounded-xl">
            <span className="text-[9px] text-slate-500 block">PARSING MODULES</span>
            <span className="text-slate-200">Cheerio / Exif / Zip</span>
          </div>
        </div>
      </div>
    </div>
  );
}
