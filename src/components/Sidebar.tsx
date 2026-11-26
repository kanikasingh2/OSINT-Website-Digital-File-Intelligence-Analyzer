import { 
  LayoutDashboard, 
  Globe, 
  FileCode2, 
  History, 
  Settings, 
  Terminal, 
  ShieldAlert
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onQuickStart: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "website", label: "Website Metadata", icon: Globe },
    { id: "file", label: "File OSINT", icon: FileCode2 },
    { id: "history", label: "Scan History", icon: History },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-[#0a0c1b]/80 border-r border-white/5 backdrop-blur-xl flex flex-col h-screen sticky top-0 shrink-0 select-none">
      {/* Brand Header */}
      <div className="p-6 border-b border-white/5 flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-tr from-cyan-500 to-purple-600 rounded-lg flex items-center justify-center text-white shrink-0">
          <ShieldAlert className="w-5 h-5 animate-pulse" />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-wide bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 uppercase leading-none">
            Aegis OSINT
          </h1>
          <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mt-0.5 block">
            Meta Extractor
          </span>
        </div>
      </div>

      {/* Navigation List */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <div className="text-[10px] text-slate-500 font-mono uppercase px-3 mb-2 tracking-wider">
          Navigation Modules
        </div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`nav-link-${item.id}`}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 border group ${
                isActive
                  ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400 font-semibold shadow-lg shadow-cyan-500/5"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5 border-transparent"
              }`}
            >
              <Icon className={`w-4 h-4 transition-transform duration-200 group-hover:scale-110 ${
                isActive ? "text-cyan-400" : "text-slate-400 group-hover:text-slate-300"
              }`} />
              <span>{item.label}</span>
              {isActive && (
                <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Academic B.Tech Presentation Credit footer */}
      <div className="p-4 border-t border-white/5 bg-transparent">
        <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-900/40 to-purple-900/40 border border-white/10 text-center flex flex-col gap-1.5">
          <div className="flex items-center justify-center gap-1.5 text-[10px] text-indigo-200 font-mono uppercase tracking-widest font-semibold">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Project Level V2.0</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-normal">
            B.Tech Cyber Security Academic Demonstration & Defense
          </p>
        </div>
      </div>
    </aside>
  );
}
