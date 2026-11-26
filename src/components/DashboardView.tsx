import { 
  ScanHistoryItem, 
  WebsiteScanResult, 
  FileScanResult 
} from "../types";
import { 
  Globe, 
  FileSearch, 
  Activity, 
  Zap, 
  ShieldCheck, 
  Clock, 
  ArrowUpRight, 
  Terminal,
  ShieldAlert
} from "lucide-react";

interface DashboardViewProps {
  history: ScanHistoryItem[];
  setActiveTab: (tab: string) => void;
  onSelectHistoryItem: (item: ScanHistoryItem) => void;
}

export default function DashboardView({ 
  history, 
  setActiveTab, 
  onSelectHistoryItem 
}: DashboardViewProps) {
  
  // Calculate stats
  const websiteScans = history.filter(h => h.type === "website");
  const fileScans = history.filter(h => h.type === "file");
  const recentActivities = history.slice(0, 5);

  const stats = [
    {
      title: "Website Scans Completed",
      value: websiteScans.length,
      icon: Globe,
      color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
      desc: "Total real-time metadata queries"
    },
    {
      title: "File OSINT Scans Completed",
      value: fileScans.length,
      icon: FileSearch,
      color: "text-purple-400 bg-purple-500/10 border-purple-500/20",
      desc: "Images, PDFs, & Office doc audits"
    },
    {
      title: "Total Operations",
      value: history.length,
      icon: Activity,
      color: "text-pink-400 bg-pink-500/10 border-pink-500/20",
      desc: "Active session log metrics"
    }
  ];

  const handleExportAll = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `aegis-osint-all-history.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    } catch (e) {
      alert("No data available to export.");
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
          <Terminal className="w-5 h-5 text-cyan-400" />
          Dashboard Overview
        </h2>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Real-time cyber diagnostics, security profiling, and metadata intelligence.
        </p>
      </div>

      {/* Security Status Banner */}
      <div className="p-6 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none" />
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2 text-xs font-semibold text-cyan-400 uppercase tracking-widest font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
            Node Engine Online
          </div>
          <h3 className="text-lg font-bold text-slate-100">
            Aegis OSINT Active Analysis Console
          </h3>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Ready to audit target assets. Scan endpoints for sensitive metadata leaks, inspect digital headers, perform TLS-handshake certificate tracking, and analyze document structures for latent metadata elements.
          </p>
        </div>
        <div className="flex gap-3 relative z-10 shrink-0">
          <button
            onClick={() => setActiveTab("website")}
            className="flex items-center gap-2 px-5 py-3 bg-gradient-to-r from-cyan-600 to-cyan-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-cyan-900/20 hover:from-cyan-500 hover:to-cyan-400 hover:scale-102 transition-all duration-200 cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            Analyze Website
          </button>
          <button
            onClick={() => setActiveTab("file")}
            className="flex items-center gap-2 px-5 py-3 bg-white/5 text-slate-200 text-xs font-bold rounded-xl border border-white/10 hover:bg-white/10 hover:scale-102 transition-all duration-200 cursor-pointer"
          >
            <FileSearch className="w-3.5 h-3.5 text-purple-400" />
            Analyze File
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div 
              key={i} 
              className="p-5 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl flex items-center justify-between transition-all duration-300 hover:border-white/20 group shadow-lg"
            >
              <div className="space-y-1.5">
                <span className="text-xs text-slate-400 font-medium">{stat.title}</span>
                <div className="text-2xl font-bold text-slate-100 tracking-tight font-mono">
                  {stat.value}
                </div>
                <p className="text-[10px] text-slate-500 font-mono">{stat.desc}</p>
              </div>
              <div className={`p-3.5 rounded-xl border ${stat.color} transition-transform duration-300 group-hover:scale-110`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Grid: Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity List (2/3 width) */}
        <div className="lg:col-span-2 p-6 bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-400" />
              Recent Scans Activity Log
            </h4>
            <span className="text-[10px] text-slate-500 font-mono">History size: {history.length}</span>
          </div>

          <div className="space-y-2.5">
            {recentActivities.length === 0 ? (
              <div className="p-8 border border-dashed border-white/10 rounded-xl text-center">
                <ShieldCheck className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-40" />
                <p className="text-xs text-slate-500 font-mono">No scans recorded in this session.</p>
                <p className="text-[10px] text-slate-600 mt-1">Submit a URL or file to begin auditing.</p>
              </div>
            ) : (
              recentActivities.map((item) => (
                <div 
                   key={item.id}
                   onClick={() => onSelectHistoryItem(item)}
                   className="p-3 bg-black/40 hover:bg-black/60 border border-white/5 hover:border-white/10 rounded-xl flex items-center justify-between gap-4 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2 rounded-lg border shrink-0 ${
                      item.type === "website" 
                        ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" 
                        : "bg-purple-500/10 text-purple-400 border-purple-500/20"
                    }`}>
                      {item.type === "website" ? <Globe className="w-3.5 h-3.5" /> : <FileSearch className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-200 truncate group-hover:text-cyan-400 transition-colors">
                        {item.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate mt-0.5">
                        {item.target}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1 justify-end">
                      <span>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      <ArrowUpRight className="w-3 h-3 text-slate-600 group-hover:text-cyan-400 transition-colors" />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions Panel (1/3 width) */}
        <div className="p-6 bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-200 tracking-tight flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400 animate-bounce" />
              Quick Actions
            </h4>
            <div className="space-y-2">
              <button
                onClick={() => setActiveTab("website")}
                className="w-full p-3 bg-black/40 hover:bg-black/60 text-slate-300 hover:text-slate-100 border border-white/5 hover:border-white/10 text-left text-xs font-medium rounded-xl flex items-center justify-between transition group cursor-pointer"
              >
                <span>Launch URL Metadata Analyzer</span>
                <Globe className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 transition-colors" />
              </button>
              
              <button
                onClick={() => setActiveTab("file")}
                className="w-full p-3 bg-black/40 hover:bg-black/60 text-slate-300 hover:text-slate-100 border border-white/5 hover:border-white/10 text-left text-xs font-medium rounded-xl flex items-center justify-between transition group cursor-pointer"
              >
                <span>Launch File OSINT Extractor</span>
                <FileSearch className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400 transition-colors" />
              </button>

              <button
                onClick={handleExportAll}
                disabled={history.length === 0}
                className="w-full p-3 bg-black/40 hover:bg-black/60 text-slate-300 hover:text-slate-100 border border-white/5 hover:border-white/10 text-left text-xs font-medium rounded-xl flex items-center justify-between transition group disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <span>Export Session Records (JSON)</span>
                <Terminal className="w-3.5 h-3.5 text-slate-500 group-hover:text-pink-400 transition-colors" />
              </button>
            </div>
          </div>

          <div className="p-3 bg-cyan-500/5 border border-cyan-500/10 rounded-xl">
            <div className="flex gap-2">
              <ShieldAlert className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <p className="text-[10px] text-slate-400 leading-relaxed font-mono">
                <strong>ACADEMIC MODE:</strong> Backed by a live Express instance executing direct WHOIS sockets, SSL connections, and file header audits. Fallbacks provide structural sandbox-resilience in air-gapped presenting zones.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
