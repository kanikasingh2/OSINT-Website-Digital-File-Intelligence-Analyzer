import { useState } from "react";
import { ScanHistoryItem } from "../types";
import { 
  History, 
  Trash2, 
  Search, 
  Globe, 
  FileSearch, 
  ArrowUpRight, 
  Share2, 
  Database,
  Calendar
} from "lucide-react";

interface HistoryViewProps {
  history: ScanHistoryItem[];
  onSelectHistoryItem: (item: ScanHistoryItem) => void;
  onDeleteHistoryItem: (id: string) => void;
  onClearHistory: () => void;
}

export default function HistoryView({ 
  history, 
  onSelectHistoryItem, 
  onDeleteHistoryItem, 
  onClearHistory 
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "website" | "file">("all");

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.target.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === "all" || item.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleExportHistory = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(history, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aegis-osint-history-export.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Module Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-blue-500" />
            Forensics Scan History
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Browse, inspect, and export previous scan configurations stored in your secure local sandbox container.
          </p>
        </div>

        {history.length > 0 && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={handleExportHistory}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-slate-200 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5 text-blue-400" /> Export All (JSON)
            </button>
            <button
              onClick={onClearHistory}
              className="px-4 py-2 bg-red-950/20 hover:bg-red-950/40 border border-red-500/20 text-xs font-semibold text-red-400 rounded-xl transition flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Purge History
            </button>
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-slate-950/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500 pointer-events-none">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search logs by hostname, IP, file path..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono"
          />
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-900/50 border border-slate-800 rounded-xl w-full md:w-auto shrink-0 justify-around md:justify-start">
          {[
            { id: "all", label: "All Items" },
            { id: "website", label: "Websites" },
            { id: "file", label: "Files" }
          ].map((type) => (
            <button
              key={type.id}
              onClick={() => setFilterType(type.id as any)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                filterType === type.id 
                  ? "bg-blue-600/10 border border-blue-500/35 text-blue-400 shadow-sm" 
                  : "text-slate-400 hover:text-slate-200 border border-transparent"
              }`}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Rows List */}
      <div className="space-y-3">
        {filteredHistory.length === 0 ? (
          <div className="p-12 border border-dashed border-slate-800/60 rounded-2xl text-center">
            <Database className="w-10 h-10 text-slate-700 mx-auto mb-3.5 opacity-30" />
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">No matching records identified</h4>
            <p className="text-[11px] text-slate-500 font-mono mt-1 leading-relaxed">
              Scan some target systems or upload file segments in the respective modules to populate historical registers.
            </p>
          </div>
        ) : (
          filteredHistory.map((item) => (
            <div 
              key={item.id}
              className="p-4 bg-slate-950/40 backdrop-blur-xl border border-slate-800/85 hover:border-slate-700/60 rounded-2xl flex items-center justify-between gap-4 transition group"
            >
              <div 
                onClick={() => onSelectHistoryItem(item)}
                className="flex items-center gap-4 min-w-0 flex-1 cursor-pointer"
              >
                <div className={`p-3 rounded-xl border shrink-0 ${
                  item.type === "website" 
                    ? "bg-blue-950/40 text-blue-400 border-blue-500/20" 
                    : "bg-purple-950/40 text-purple-400 border-purple-500/20"
                }`}>
                  {item.type === "website" ? <Globe className="w-5 h-5" /> : <FileSearch className="w-5 h-5" />}
                </div>

                <div className="min-w-0 space-y-1">
                  <h4 className="text-xs font-bold text-slate-200 truncate group-hover:text-blue-400 transition font-mono leading-none">
                    {item.name}
                  </h4>
                  <p className="text-[10px] text-slate-500 truncate font-mono max-w-sm md:max-w-xl">
                    {item.target}
                  </p>
                  <div className="flex items-center gap-2 text-[9px] text-slate-500 font-mono uppercase">
                    <Calendar className="w-3 h-3 text-slate-600" />
                    <span>{new Date(item.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => onSelectHistoryItem(item)}
                  className="p-2 bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-slate-200 border border-slate-800 rounded-lg transition"
                  title="Inspect Report"
                >
                  <ArrowUpRight className="w-4 h-4 text-blue-400" />
                </button>
                <button
                  onClick={() => onDeleteHistoryItem(item.id)}
                  className="p-2 bg-slate-900 hover:bg-red-950/30 text-slate-500 hover:text-red-400 border border-slate-800 hover:border-red-500/10 rounded-lg transition"
                  title="Delete Item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
