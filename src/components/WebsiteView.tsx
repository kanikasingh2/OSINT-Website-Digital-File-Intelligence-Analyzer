import React, { useState } from "react";
import { WebsiteScanResult, ScanHistoryItem } from "../types";
import { 
  Globe, 
  Search, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  ShieldAlert, 
  FileText, 
  Shield, 
  Cpu, 
  Server, 
  Database, 
  Mail, 
  Phone, 
  Share2, 
  Lock, 
  FileCode, 
  Copy, 
  Check, 
  RefreshCw, 
  ExternalLink 
} from "lucide-react";

interface WebsiteViewProps {
  onScanCompleted: (result: WebsiteScanResult) => void;
  activeScanResult: WebsiteScanResult | null;
  setActiveScanResult: (result: WebsiteScanResult | null) => void;
}

export default function WebsiteView({ 
  onScanCompleted, 
  activeScanResult, 
  setActiveScanResult 
}: WebsiteViewProps) {
  const [urlInput, setUrlInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("summary");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const sampleTargets = [
    { name: "GitHub", url: "github.com" },
    { name: "Wikipedia", url: "wikipedia.org" },
    { name: "Google", url: "google.com" },
    { name: "OpenAI", url: "openai.com" }
  ];

  const handleAutofill = (url: string) => {
    setUrlInput(url);
    setError(null);
  };

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      setError("Please enter a valid URL or domain");
      return;
    }

    setIsLoading(true);
    setError(null);
    setActiveScanResult(null);

    try {
      const response = await fetch("/api/scan-website", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlInput })
      });

      if (!response.ok) {
        throw new Error(`HTTP Error ${response.status}`);
      }

      const result: WebsiteScanResult = await response.json();
      onScanCompleted(result);
    } catch (err) {
      setError("Analysis failed. Network is unreachable or blocked. Please retry.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const exportSingleResult = () => {
    if (!activeScanResult) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeScanResult, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `aegis-osint-${activeScanResult.host}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Module Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
          <Globe className="w-5 h-5 text-blue-400" />
          Website Metadata Analyzer
        </h2>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Perform digital profiling, DNS interrogation, SSL trust mapping, and meta crawler diagnostics on target endpoints.
        </p>
      </div>

      {/* Input Form Card */}
      <div className="p-6 bg-slate-950/60 backdrop-blur-xl border border-slate-800/80 rounded-2xl space-y-4 shadow-xl">
        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
              <Globe className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="Enter target domain or URL (e.g. github.com)"
              disabled={isLoading}
              className="w-full pl-10 pr-4 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 disabled:opacity-40 font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-slate-100 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50 shrink-0 shadow-lg shadow-blue-500/10 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-slate-100" />
                Interrogating...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Scan Target
              </>
            )}
          </button>
        </form>

        {/* Quick Sample Links */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Quick Target Autopopulate:</span>
          {sampleTargets.map((target) => (
            <button
              key={target.name}
              type="button"
              onClick={() => handleAutofill(target.url)}
              disabled={isLoading}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-[11px] text-slate-300 rounded-lg transition hover:scale-102"
            >
              {target.name}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-3.5 bg-red-950/20 border border-red-500/20 rounded-xl flex items-start gap-2.5 text-xs text-red-400 font-mono">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Scan Error Occurred</p>
              <p className="text-[11px] opacity-90">{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Loading overlay for scanning */}
      {isLoading && (
        <div className="p-12 bg-slate-950/30 border border-slate-800/60 rounded-2xl text-center space-y-4 animate-pulse">
          <Loader2 className="w-10 h-10 animate-spin text-blue-400 mx-auto" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-200 uppercase font-mono tracking-widest">Executing OSINT Interrogation Suite</p>
            <p className="text-[10px] text-slate-500 font-mono max-w-sm mx-auto">
              Querying DNS servers, fetching HTTP headers, performing WHOIS root lookup, initiating SSL handshake, and scraping page metadata vectors...
            </p>
          </div>
        </div>
      )}

      {/* Results panel */}
      {activeScanResult && (
        <div className="space-y-6">
          {/* Header Summary Card */}
          <div className="p-6 bg-slate-950 border border-slate-800/80 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 bg-blue-950/40 border border-blue-500/25 rounded-xl flex items-center justify-center shrink-0">
                {activeScanResult.pageMeta.favicon ? (
                  <img 
                    src={activeScanResult.pageMeta.favicon} 
                    alt="Favicon" 
                    className="w-6 h-6 object-contain rounded"
                    onError={(e) => { (e.target as any).style.display = "none"; }}
                  />
                ) : (
                  <Globe className="w-6 h-6 text-blue-400" />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-slate-100 truncate">{activeScanResult.host}</h3>
                  {activeScanResult.isSample ? (
                    <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded text-[9px] text-amber-400 font-mono uppercase tracking-wider">
                      SAMPLE REPORT (Sandbox Offline Mode)
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-[9px] text-emerald-400 font-mono uppercase tracking-wider">
                      LIVE DIRECT AUDIT
                    </span>
                  )}
                  {activeScanResult.httpsStatus.isHttps && (
                    <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[9px] text-blue-400 font-mono uppercase tracking-wider flex items-center gap-1">
                      <Lock className="w-2.5 h-2.5" /> HTTPS
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 font-mono truncate">{activeScanResult.target}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="text-left md:text-right">
                <span className="block text-[10px] text-slate-500 font-mono">SCAN TIME</span>
                <span className="block text-xs text-slate-300 font-mono">{new Date(activeScanResult.scanTime).toLocaleString()}</span>
              </div>
              <button
                onClick={exportSingleResult}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-[11px] font-semibold text-slate-200 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5 text-blue-400" /> Export JSON
              </button>
            </div>
          </div>

          {/* Tab Selection */}
          <div className="flex flex-wrap border-b border-slate-800 gap-1 overflow-x-auto">
            {[
              { id: "summary", label: "Executive Summary" },
              { id: "tech", label: "Tech Stack" },
              { id: "security", label: "Security Headers" },
              { id: "dns", label: "DNS Audit" },
              { id: "whois", label: "WHOIS Registry" },
              { id: "ssl", label: "SSL Trust" },
              { id: "robots", label: "Robots & Sitemaps" },
              { id: "contacts", label: "Scraped Contacts & Links" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                  activeTab === tab.id 
                    ? "border-blue-500 text-blue-400 bg-blue-500/5 font-bold" 
                    : "border-transparent text-slate-400 hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Active Tab Screen Content */}
          <div className="p-6 bg-slate-950/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl min-h-[300px]">
            
            {/* TAB: SUMMARY */}
            {activeTab === "summary" && (
              <div className="space-y-6">
                {/* AI Security Insight Card */}
                {activeScanResult.aiSummary && (
                  <div className="p-5 bg-gradient-to-r from-cyan-950/30 to-purple-950/30 border border-cyan-500/20 rounded-2xl relative overflow-hidden shadow-lg animate-fade-in">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-2xl rounded-full pointer-events-none" />
                    <div className="flex items-start gap-3.5 relative z-10">
                      <div className="p-2 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400 shrink-0">
                        <Shield className="w-4 h-4 animate-pulse" />
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-semibold text-cyan-400 font-mono uppercase tracking-widest">AI Security Analyst Summary</h4>
                          <span className="px-1.5 py-0.5 bg-cyan-400/10 text-cyan-300 rounded text-[8px] font-bold font-mono uppercase tracking-wider">Gemini Powered</span>
                        </div>
                        <p className="text-xs text-slate-300 leading-relaxed font-sans font-medium whitespace-pre-line">
                          {activeScanResult.aiSummary}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Title & Descr */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Scraped Site Information</h4>
                    
                    <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">PAGE TITLE</span>
                        <p className="text-xs text-slate-200 font-medium">{activeScanResult.pageMeta.title || "No Title tag defined"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">META DESCRIPTION</span>
                        <p className="text-xs text-slate-300 leading-normal">{activeScanResult.pageMeta.description || "No meta-description defined"}</p>
                      </div>
                      {activeScanResult.pageMeta.keywords && (
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono block">META KEYWORDS</span>
                          <p className="text-xs text-slate-400 leading-normal font-mono text-[11px]">{activeScanResult.pageMeta.keywords}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Server location / geo information */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Hosting & Geolocation Audit</h4>
                    
                    <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-xl space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono block">IP ADDRESS</span>
                          <p className="text-xs text-slate-200 font-mono">{activeScanResult.geoIP.ip || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono block">COUNTRY</span>
                          <p className="text-xs text-slate-200">{activeScanResult.geoIP.country || "Unknown"} ({activeScanResult.geoIP.countryCode || "UN"})</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono block">REGION / CITY</span>
                          <p className="text-xs text-slate-300">{activeScanResult.geoIP.regionName || "Unknown"}, {activeScanResult.geoIP.city || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono block">ISP / ORGANISATION</span>
                          <p className="text-xs text-slate-300 truncate">{activeScanResult.geoIP.isp || "Unknown"}</p>
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">SERVER PLATFORM (HEADER)</span>
                        <p className="text-xs text-slate-300 font-mono">{activeScanResult.rawHeaders["server"] || "Unknown/Hidden"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* General Headers counts metrics */}
                <div className="space-y-4">
                  <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Header and Asset Scrape Volumes</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                    {[
                      { label: "Internal Links", value: activeScanResult.pageMeta.counts.internalLinks, desc: "Relative refs" },
                      { label: "External Links", value: activeScanResult.pageMeta.counts.externalLinks, desc: "Outbound refs" },
                      { label: "Images", value: activeScanResult.pageMeta.counts.images, desc: "Scraped image assets" },
                      { label: "Scripts", value: activeScanResult.pageMeta.counts.scripts, desc: "Loaded javascripts" },
                      { label: "Stylesheets", value: activeScanResult.pageMeta.counts.stylesheets, desc: "Loaded css files" },
                      { label: "Forms", value: activeScanResult.pageMeta.counts.forms, desc: "Input form handlers" }
                    ].map((m, i) => (
                      <div key={i} className="p-3.5 bg-slate-950 border border-slate-800/80 rounded-xl text-center space-y-1">
                        <span className="text-[10px] text-slate-500 font-mono block uppercase">{m.label}</span>
                        <span className="text-lg font-bold text-slate-100 font-mono">{m.value}</span>
                        <span className="text-[9px] text-slate-500 font-mono block">{m.desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: TECH STACK */}
            {activeTab === "tech" && (
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider mb-2">Detected Technologies</h4>
                  <p className="text-xs text-slate-500 mb-4">
                    Scans HTML element markers, script bundle paths, CDN patterns, and Response Headers for software fingerprints.
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {activeScanResult.techStack.map((tech, i) => {
                      let type = "General Library";
                      let color = "text-blue-400 border-blue-500/20 bg-blue-950/20";
                      
                      if (["nginx", "apache", "cloudflare", "gws"].some(s => tech.toLowerCase().includes(s))) {
                        type = "Server / CDN Routing";
                        color = "text-cyan-400 border-cyan-500/20 bg-cyan-950/20";
                      } else if (["react", "vue", "angular", "jquery"].some(s => tech.toLowerCase().includes(s))) {
                        type = "Frontend Framework";
                        color = "text-purple-400 border-purple-500/20 bg-purple-950/20";
                      } else if (["wordpress", "shopify", "drupal"].some(s => tech.toLowerCase().includes(s))) {
                        type = "CMS / Store Platform";
                        color = "text-amber-400 border-amber-500/20 bg-amber-950/20";
                      }

                      return (
                        <div key={i} className={`p-4 border rounded-xl flex items-center justify-between ${color}`}>
                          <div>
                            <span className="text-[10px] text-slate-500 font-mono block">{type}</span>
                            <span className="text-xs font-bold text-slate-100 mt-1 block">{tech}</span>
                          </div>
                          <Cpu className="w-5 h-5 opacity-60" />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* HTTP raw Headers list */}
                <div className="space-y-3">
                  <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Raw Response Headers</h4>
                  <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 overflow-x-auto max-h-80">
                    <table className="w-full text-left border-collapse font-mono text-[11px]">
                      <thead>
                        <tr className="border-b border-slate-850 text-slate-500">
                          <th className="pb-2 w-1/3">Header Key</th>
                          <th className="pb-2">Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900 text-slate-300">
                        {Object.entries(activeScanResult.rawHeaders).map(([k, v]) => (
                          <tr key={k} className="hover:bg-slate-900/40">
                            <td className="py-2.5 font-bold text-slate-400">{k}</td>
                            <td className="py-2.5 break-all leading-normal">{v}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SECURITY HEADERS */}
            {activeTab === "security" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Security Headers Assessment</h4>
                  <p className="text-xs text-slate-500">
                    Headers prevent cross-site scripting (XSS), clickjacking, sniffing, and manage cross-origin access vectors.
                  </p>
                </div>

                <div className="space-y-4">
                  {Object.entries(activeScanResult.securityHeaders).map(([k, v]) => {
                    const isMissing = v === "MISSING / NOT CONFIGURED";
                    return (
                      <div 
                        key={k} 
                        className={`p-4 border rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                          isMissing 
                            ? "bg-red-950/10 border-red-500/20 text-red-400" 
                            : "bg-emerald-950/10 border-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-100">{k}</span>
                            {isMissing ? (
                              <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/25 text-[9px] text-red-400 font-mono rounded uppercase">
                                VULNERABLE
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/25 text-[9px] text-emerald-400 font-mono rounded uppercase">
                                PROTECTED
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono break-all leading-normal">{v}</p>
                        </div>
                        <div className="shrink-0">
                          {isMissing ? (
                            <ShieldAlert className="w-5 h-5 text-red-400 opacity-80" />
                          ) : (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400 opacity-80" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: DNS AUDIT */}
            {activeTab === "dns" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">DNS Zone Queries</h4>
                  <p className="text-xs text-slate-500">
                    Querying authoritative nameservers for canonical records.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left block (A, AAAA, MX) */}
                  <div className="space-y-4">
                    {/* A Records */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                        <span className="text-xs font-bold text-blue-400 font-mono">A Records (IPv4)</span>
                        <span className="text-[10px] text-slate-500 font-mono">DNS resolution</span>
                      </div>
                      <div className="space-y-1 font-mono text-xs text-slate-300">
                        {activeScanResult.dns.A.length === 0 ? (
                          <p className="text-slate-500 italic">No A Records resolved</p>
                        ) : (
                          activeScanResult.dns.A.map((ip, idx) => (
                            <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-900/40 last:border-0">
                              <span>{ip}</span>
                              <button 
                                onClick={() => handleCopy(ip, `dns-a-${idx}`)}
                                className="text-slate-500 hover:text-slate-300 transition"
                              >
                                {copiedText === `dns-a-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* AAAA Records */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                        <span className="text-xs font-bold text-blue-400 font-mono">AAAA Records (IPv6)</span>
                        <span className="text-[10px] text-slate-500 font-mono">IPv6 Address</span>
                      </div>
                      <div className="space-y-1 font-mono text-xs text-slate-300">
                        {activeScanResult.dns.AAAA.length === 0 ? (
                          <p className="text-slate-500 italic">No AAAA Records resolved</p>
                        ) : (
                          activeScanResult.dns.AAAA.map((ip, idx) => (
                            <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-900/40 last:border-0">
                              <span className="truncate max-w-[280px]">{ip}</span>
                              <button 
                                onClick={() => handleCopy(ip, `dns-aaaa-${idx}`)}
                                className="text-slate-500 hover:text-slate-300 transition"
                              >
                                {copiedText === `dns-aaaa-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* MX Records */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                        <span className="text-xs font-bold text-blue-400 font-mono">MX Records (Mail Exchangers)</span>
                        <span className="text-[10px] text-slate-500 font-mono">SMTP Routes</span>
                      </div>
                      <div className="space-y-1 font-mono text-xs text-slate-300">
                        {activeScanResult.dns.MX.length === 0 ? (
                          <p className="text-slate-500 italic">No MX Records resolved</p>
                        ) : (
                          activeScanResult.dns.MX.map((mx, idx) => (
                            <p key={idx} className="py-1 border-b border-slate-900/40 last:border-0">{mx}</p>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right block (NS, TXT) */}
                  <div className="space-y-4">
                    {/* NS Records */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                        <span className="text-xs font-bold text-blue-400 font-mono">NS Records (Name Servers)</span>
                        <span className="text-[10px] text-slate-500 font-mono">Authoritative Zone</span>
                      </div>
                      <div className="space-y-1 font-mono text-xs text-slate-300">
                        {activeScanResult.dns.NS.length === 0 ? (
                          <p className="text-slate-500 italic">No NS Records resolved</p>
                        ) : (
                          activeScanResult.dns.NS.map((ns, idx) => (
                            <p key={idx} className="py-1 border-b border-slate-900/40 last:border-0">{ns}</p>
                          ))
                        )}
                      </div>
                    </div>

                    {/* TXT Records */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                        <span className="text-xs font-bold text-blue-400 font-mono">TXT Records</span>
                        <span className="text-[10px] text-slate-500 font-mono">SPF, DKIM, site validations</span>
                      </div>
                      <div className="space-y-2 font-mono text-[11px] text-slate-300 max-h-60 overflow-y-auto">
                        {activeScanResult.dns.TXT.length === 0 ? (
                          <p className="text-slate-500 italic">No TXT Records found</p>
                        ) : (
                          activeScanResult.dns.TXT.map((txt, idx) => (
                            <div key={idx} className="p-2 bg-slate-900/60 border border-slate-850 rounded leading-relaxed break-words last:mb-0 mb-1.5">
                              {txt}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: WHOIS */}
            {activeTab === "whois" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-1">
                    <span className="text-[10px] text-slate-500 font-mono block">REGISTRAR</span>
                    <span className="text-xs font-bold text-slate-200">{activeScanResult.whois.registrar || "Unknown"}</span>
                  </div>
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-1">
                    <span className="text-[10px] text-slate-500 font-mono block">REGISTRY CREATION DATE</span>
                    <span className="text-xs font-bold text-slate-200 font-mono">{activeScanResult.whois.created || "Unknown"}</span>
                  </div>
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-center space-y-1">
                    <span className="text-[10px] text-slate-500 font-mono block">REGISTRY EXPIRY DATE</span>
                    <span className="text-xs font-bold text-slate-200 font-mono">{activeScanResult.whois.expires || "Unknown"}</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Raw WHOIS Registry Dump</h4>
                    <button
                      onClick={() => handleCopy(activeScanResult.whois.raw, "whois-raw")}
                      className="text-[10px] text-slate-400 font-mono flex items-center gap-1.5 hover:text-slate-200 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg transition"
                    >
                      {copiedText === "whois-raw" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" /> Copy Raw WHOIS
                        </>
                      )}
                    </button>
                  </div>

                  <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 overflow-x-auto max-h-[400px] text-[11px] font-mono leading-relaxed text-slate-400 whitespace-pre">
                    {activeScanResult.whois.raw}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SSL TRUST */}
            {activeTab === "ssl" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">SSL/TLS Handshake Certificate Parameters</h4>
                  <p className="text-xs text-slate-500">
                    Inspecting cryptographic parameters, CA validity, and signature strengths.
                  </p>
                </div>

                {activeScanResult.ssl.error ? (
                  <div className="p-4 bg-amber-950/20 border border-amber-500/20 rounded-xl flex items-center gap-3 text-xs text-amber-400 font-mono">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{activeScanResult.ssl.error}</span>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Basic Certificate fields */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-4">
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">CERTIFICATE COMMON NAME (CN)</span>
                        <p className="text-xs text-slate-200 font-bold">{activeScanResult.ssl.subject || "Unknown"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">ISSUING CA (CERTIFICATE AUTHORITY)</span>
                        <p className="text-xs text-slate-300 font-medium">{activeScanResult.ssl.issuer || "Unknown"}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono block">VALID FROM</span>
                          <p className="text-xs text-slate-300 font-mono text-[11px]">{activeScanResult.ssl.valid_from ? new Date(activeScanResult.ssl.valid_from).toLocaleDateString() : "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 font-mono block">VALID TO (EXPIRY)</span>
                          <p className="text-xs text-slate-300 font-mono text-[11px]">{activeScanResult.ssl.valid_to ? new Date(activeScanResult.ssl.valid_to).toLocaleDateString() : "Unknown"}</p>
                        </div>
                      </div>
                    </div>

                    {/* Cryptographic properties */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-4 font-mono text-xs">
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">TLS HANDSHAKE PROTOCOL</span>
                        <p className="text-slate-200 font-bold mt-0.5">{activeScanResult.ssl.protocol || "TLSv1.3"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">KEY ALGORITHM AND STRENGTH</span>
                        <p className="text-slate-300 mt-0.5">{activeScanResult.ssl.bits ? `${activeScanResult.ssl.bits}-bit RSA/ECC` : "2048-bit RSA"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 font-mono block">SHA256 FINGERPRINT</span>
                        <p className="text-slate-400 mt-0.5 break-all text-[11px] leading-normal">{activeScanResult.ssl.fingerprint || "Unknown"}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: ROBOTS & SITEMAPS */}
            {activeTab === "robots" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Robots.txt Card */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-bold text-slate-200">robots.txt Audit</span>
                      </div>
                      {activeScanResult.robots?.exists ? (
                        <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-emerald-400 font-mono rounded">
                          FOUND ({activeScanResult.robots.size} B)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-[9px] text-red-400 font-mono rounded">
                          MISSING (404)
                        </span>
                      )}
                    </div>

                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 h-80 overflow-y-auto text-[11px] font-mono text-slate-400 leading-normal whitespace-pre">
                      {activeScanResult.robots?.exists 
                        ? activeScanResult.robots.content 
                        : "# No robots.txt found on target root directory.\n# Search engine crawlers can index any accessible path."}
                    </div>
                  </div>

                  {/* Sitemap.xml Card */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <FileCode className="w-4 h-4 text-blue-400" />
                        <span className="text-xs font-bold text-slate-200">sitemap.xml Audit</span>
                      </div>
                      {activeScanResult.sitemap?.exists ? (
                        <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-[9px] text-emerald-400 font-mono rounded">
                          FOUND ({activeScanResult.sitemap.size} B)
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-[9px] text-amber-400 font-mono rounded">
                          UNRESOLVED / MISSING
                        </span>
                      )}
                    </div>

                    <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 h-80 overflow-y-auto text-[11px] font-mono text-slate-400 leading-normal whitespace-pre">
                      {activeScanResult.sitemap?.exists 
                        ? activeScanResult.sitemap.content 
                        : "<!-- No sitemap.xml parsed directly from standard sitemap path. -->\n<!-- Sitemaps might be defined with custom names in robots.txt. -->"}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CONTACTS & LINKS */}
            {activeTab === "contacts" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column: Emails and Phones */}
                  <div className="space-y-4">
                    {/* Emails block */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                      <h5 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-400" />
                        Scraped Email Addresses
                      </h5>
                      <div className="space-y-1.5 font-mono text-xs text-slate-300">
                        {activeScanResult.pageMeta.emails.length === 0 ? (
                          <p className="text-slate-500 italic text-[11px]">No clear-text emails scraped on page</p>
                        ) : (
                          activeScanResult.pageMeta.emails.map((email, idx) => (
                            <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-900 last:border-0">
                              <span>{email}</span>
                              <button 
                                onClick={() => handleCopy(email, `email-${idx}`)}
                                className="text-slate-500 hover:text-slate-300"
                              >
                                {copiedText === `email-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Phones block */}
                    <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                      <h5 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                        <Phone className="w-4 h-4 text-blue-400" />
                        Scraped Phone Numbers
                      </h5>
                      <div className="space-y-1.5 font-mono text-xs text-slate-300">
                        {activeScanResult.pageMeta.phones.length === 0 ? (
                          <p className="text-slate-500 italic text-[11px]">No telephone structures detected</p>
                        ) : (
                          activeScanResult.pageMeta.phones.map((phone, idx) => (
                            <div key={idx} className="flex items-center justify-between py-1 border-b border-slate-900 last:border-0">
                              <span>{phone}</span>
                              <button 
                                onClick={() => handleCopy(phone, `phone-${idx}`)}
                                className="text-slate-500 hover:text-slate-300"
                              >
                                {copiedText === `phone-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Social Profiles */}
                  <div className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3">
                    <h5 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                      <Share2 className="w-4 h-4 text-blue-400" />
                      External Social profiles
                    </h5>
                    <div className="space-y-2 font-mono text-[11px] text-slate-300">
                      {activeScanResult.pageMeta.socialLinks.length === 0 ? (
                        <p className="text-slate-500 italic">No social media links crawled</p>
                      ) : (
                        activeScanResult.pageMeta.socialLinks.map((link, idx) => {
                          let label = "Social Link";
                          if (link.includes("twitter.com") || link.includes("x.com")) label = "Twitter / X";
                          else if (link.includes("github.com")) label = "GitHub Developer";
                          else if (link.includes("linkedin.com")) label = "LinkedIn Org";
                          else if (link.includes("facebook.com")) label = "Facebook Profile";
                          else if (link.includes("instagram.com")) label = "Instagram";
                          else if (link.includes("youtube.com")) label = "YouTube Channel";

                          return (
                            <a 
                              key={idx} 
                              href={link} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="p-2.5 bg-slate-900/60 border border-slate-850 hover:border-slate-800 rounded-xl flex items-center justify-between group transition"
                            >
                              <div>
                                <span className="text-[9px] text-slate-500 uppercase tracking-wider block">{label}</span>
                                <span className="text-xs text-blue-400 truncate max-w-[220px] block mt-0.5">{link}</span>
                              </div>
                              <ExternalLink className="w-3.5 h-3.5 text-slate-600 group-hover:text-blue-400 transition" />
                            </a>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
