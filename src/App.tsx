import { useState, useEffect } from "react";
import { WebsiteScanResult, FileScanResult, ScanHistoryItem } from "./types";
import Sidebar from "./components/Sidebar";
import DashboardView from "./components/DashboardView";
import WebsiteView from "./components/WebsiteView";
import FileView from "./components/FileView";
import HistoryView from "./components/HistoryView";
import SettingsView from "./components/SettingsView";
import { Terminal, Shield, Clock, ShieldCheck, User } from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [activeWebsiteResult, setActiveWebsiteResult] = useState<WebsiteScanResult | null>(null);
  const [activeFileResult, setActiveFileResult] = useState<FileScanResult | null>(null);
  
  // Presenter Credentials State
  const [presenterName, setPresenterName] = useState("");
  const [presenterId, setPresenterId] = useState("");
  const [presenterBranch, setPresenterBranch] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());

  // On mount: load history and credentials
  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem("aegis_osint_history");
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to load search history.", e);
    }
    
    loadStudentProfile();

    // Clock update loop
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Event listener for profile changes inside SettingsView
    window.addEventListener("aegis_student_profile_updated", loadStudentProfile);

    return () => {
      clearInterval(timer);
      window.removeEventListener("aegis_student_profile_updated", loadStudentProfile);
    };
  }, []);

  const loadStudentProfile = () => {
    setPresenterName(localStorage.getItem("aegis_student_name") || "");
    setPresenterId(localStorage.getItem("aegis_enrollment_id") || "");
    setPresenterBranch(localStorage.getItem("aegis_branch") || "");
  };

  const handleWebsiteScanCompleted = (result: WebsiteScanResult) => {
    setActiveWebsiteResult(result);
    setActiveTab("website");

    // Add to history list
    const newItem: ScanHistoryItem = {
      id: `scan-${Date.now()}`,
      type: "website",
      name: result.host,
      timestamp: new Date().toISOString(),
      target: result.target,
      result: result
    };

    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem("aegis_osint_history", JSON.stringify(updatedHistory));
  };

  const handleFileScanCompleted = (result: FileScanResult) => {
    setActiveFileResult(result);
    setActiveTab("file");

    // Add to history list
    const newItem: ScanHistoryItem = {
      id: `scan-${Date.now()}`,
      type: "file",
      name: result.filename,
      timestamp: new Date().toISOString(),
      target: `${result.extension.toUpperCase()} (${result.sizeFriendly})`,
      result: result
    };

    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem("aegis_osint_history", JSON.stringify(updatedHistory));
  };

  const handleSelectHistoryItem = (item: ScanHistoryItem) => {
    if (item.type === "website") {
      setActiveWebsiteResult(item.result as WebsiteScanResult);
      setActiveTab("website");
    } else {
      setActiveFileResult(item.result as FileScanResult);
      setActiveTab("file");
    }
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter(h => h.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem("aegis_osint_history", JSON.stringify(updatedHistory));
  };

  const handleClearHistory = () => {
    if (confirm("Are you sure you want to clear all forensic records from this sandbox session?")) {
      setHistory([]);
      localStorage.removeItem("aegis_osint_history");
      setActiveWebsiteResult(null);
      setActiveFileResult(null);
    }
  };

  return (
    <div className="flex bg-[#05060b] text-slate-100 min-h-screen font-sans overflow-x-hidden antialiased selection:bg-cyan-500/30 selection:text-cyan-200 relative">
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-cyan-600/5 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Sidebar navigation element */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onQuickStart={setActiveTab}
      />

      {/* Main viewport frame */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto relative z-10">
        
        {/* Top bar with credentials and time */}
        <header className="px-8 py-4 bg-[#0a0c1b]/60 border-b border-white/5 sticky top-0 backdrop-blur-md flex items-center justify-between gap-6 z-20">
          <div className="flex items-center gap-2.5">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span className="text-[11px] font-mono tracking-widest text-slate-400 uppercase">
              SECURE OSINT SANDBOX CORE v2.0
            </span>
          </div>

          <div className="flex items-center gap-6">
            {/* Presentation Creds Badge */}
            {presenterName ? (
              <div className="hidden md:flex items-center gap-2.5 px-3 py-1.5 bg-white/5 border border-white/10 rounded-xl">
                <User className="w-3.5 h-3.5 text-cyan-400" />
                <div className="text-[10px] font-mono leading-none space-y-0.5">
                  <div className="text-slate-200 font-semibold uppercase">{presenterName}</div>
                  <div className="text-slate-500">{presenterId || "STUDENT ID"} · {presenterBranch || "CYBERSEC"}</div>
                </div>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 bg-cyan-500/10 border border-cyan-500/20 rounded-lg text-cyan-400 text-[10px] font-mono">
                <ShieldCheck className="w-3.5 h-3.5 animate-pulse" />
                <span>AUTHORIZED CREDENTIALS DEPLOYED</span>
              </div>
            )}

            {/* Time badge */}
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400 bg-white/5 px-3 py-1.5 border border-white/10 rounded-xl">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{currentTime.toLocaleTimeString()}</span>
            </div>
          </div>
        </header>

        {/* Content Panel */}
        <main className="flex-1 p-8 max-w-7xl w-full mx-auto pb-16">
          {activeTab === "dashboard" && (
            <DashboardView 
              history={history} 
              setActiveTab={setActiveTab}
              onSelectHistoryItem={handleSelectHistoryItem}
            />
          )}

          {activeTab === "website" && (
            <WebsiteView 
              onScanCompleted={handleWebsiteScanCompleted}
              activeScanResult={activeWebsiteResult}
              setActiveScanResult={setActiveWebsiteResult}
            />
          )}

          {activeTab === "file" && (
            <FileView 
              onScanCompleted={handleFileScanCompleted}
              activeScanResult={activeFileResult}
              setActiveScanResult={setActiveFileResult}
            />
          )}

          {activeTab === "history" && (
            <HistoryView 
              history={history}
              onSelectHistoryItem={handleSelectHistoryItem}
              onDeleteHistoryItem={handleDeleteHistoryItem}
              onClearHistory={handleClearHistory}
            />
          )}

          {activeTab === "settings" && (
            <SettingsView 
              onClearHistory={handleClearHistory}
              historyCount={history.length}
            />
          )}
        </main>
      </div>

    </div>
  );
}
