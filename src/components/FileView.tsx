import React, { useState, useRef } from "react";
import { FileScanResult } from "../types";
import { 
  FileCode2, 
  Upload, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  FileSearch, 
  Copy, 
  Check, 
  Camera, 
  MapPin, 
  Compass, 
  Calendar, 
  BookOpen, 
  Users, 
  Sliders, 
  Archive, 
  Lock, 
  ShieldAlert, 
  FileText, 
  Hash, 
  Terminal,
  Share2,
  Printer,
  Download
} from "lucide-react";

interface FileViewProps {
  onScanCompleted: (result: FileScanResult) => void;
  activeScanResult: FileScanResult | null;
  setActiveScanResult: (result: FileScanResult | null) => void;
}

export default function FileView({ 
  onScanCompleted, 
  activeScanResult, 
  setActiveScanResult 
}: FileViewProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    setError(null);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = async (file: File) => {
    // Validate file size (25MB limit)
    const maxSizeBytes = 25 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setError("File exceeds 25 MB size limit.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setActiveScanResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("lastModified", file.lastModified.toString());

    try {
      const response = await fetch("/api/scan-file", {
        method: "POST",
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }

      const result: FileScanResult = await response.json();
      onScanCompleted(result);
    } catch (err) {
      setError("Analysis failed. Unsupported file encoding or file upload connection interrupted.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const triggerSelectFile = () => {
    fileInputRef.current?.click();
  };

  const exportAsJSON = () => {
    if (!activeScanResult) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activeScanResult, null, 2));
    const dl = document.createElement("a");
    dl.setAttribute("href", dataStr);
    dl.setAttribute("download", `file-osint-${activeScanResult.filename}.json`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
  };

  const exportAsCSV = () => {
    if (!activeScanResult) return;
    const rows = [
      ["Metadata Attribute", "Value"],
      ["File Name", activeScanResult.filename],
      ["Extension", activeScanResult.extension],
      ["File Category", activeScanResult.category || "Generic Binary"],
      ["File Size (Bytes)", activeScanResult.sizeBytes.toString()],
      ["File Size (Friendly)", activeScanResult.sizeFriendly],
      ["Mime Type", activeScanResult.mimeType],
      ["Scan Date", activeScanResult.scanDate],
      ["MD5 Hash", activeScanResult.hashes.md5],
      ["SHA1 Hash", activeScanResult.hashes.sha1],
      ["SHA256 Hash", activeScanResult.hashes.sha256],
      ["Created Date", (activeScanResult as any).createdDate || "N/A"],
      ["Modified Date", (activeScanResult as any).modifiedDate || "N/A"],
      ["Last Accessed Date", (activeScanResult as any).lastAccessedDate || "N/A"]
    ];

    const sec = activeScanResult.details.securityAnalysis;
    if (sec) {
      rows.push(["Security Analysis - Hidden Metadata", sec.hiddenMetadataDetected ? "Detected" : "None Found"]);
      rows.push(["Security Analysis - Password Locked", sec.passwordProtected ? "Yes" : "No"]);
      rows.push(["Security Analysis - Digital Signature", sec.digitalSignatureStatus || "Unsigned"]);
      rows.push(["Security Analysis - Has Macros", sec.hasMacros ? "Yes" : "No"]);
      rows.push(["Security Analysis - Executable", sec.isExecutableWarning ? "Yes" : "No"]);
      rows.push(["Security Analysis - Suspicious Extension", sec.isSuspiciousExtensionWarning ? "Yes" : "No"]);
    }

    const det = activeScanResult.details;
    if (det.cameraMake) rows.push(["Camera Brand", det.cameraMake]);
    if (det.cameraModel) rows.push(["Camera Model", det.cameraModel]);
    if (det.resolution) rows.push(["Image Resolution", det.resolution]);
    if (det.orientation) rows.push(["Image Orientation", det.orientation]);
    if (det.colorSpace) rows.push(["Image Color Space", det.colorSpace]);
    if (det.gps) {
      rows.push(["GPS Latitude", det.gps.latitude.toString()]);
      rows.push(["GPS Longitude", det.gps.longitude.toString()]);
    }
    if (det.pdfVersion) rows.push(["PDF Version", det.pdfVersion]);
    if (det.pageCount) rows.push(["Page Count", det.pageCount]);
    if (det.company) rows.push(["Company", det.company]);
    if (det.manager) rows.push(["Manager", det.manager]);
    if (det.revision) rows.push(["Revision Number", det.revision]);

    if (det.extracted) {
      rows.push(["Extracted Emails", (det.extracted.emails || []).join("; ")]);
      rows.push(["Extracted Phones", (det.extracted.phones || []).join("; ")]);
      rows.push(["Extracted Domains", (det.extracted.domains || []).join("; ")]);
      rows.push(["Extracted IP Addresses", (det.extracted.ips || []).join("; ")]);
      rows.push(["Extracted URLs", (det.extracted.urls || []).join("; ")]);
    }

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(",")).join("\n");
    const dl = document.createElement("a");
    dl.setAttribute("href", encodeURI(csvContent));
    dl.setAttribute("download", `file-osint-${activeScanResult.filename}.csv`);
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
  };

  const exportAsPDF = () => {
    if (!activeScanResult) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow popups to generate the printable PDF report.");
      return;
    }

    const sec = (activeScanResult.details.securityAnalysis || {}) as any;
    const hashes = (activeScanResult.hashes || {}) as any;
    const ext = (activeScanResult.details.extracted || {}) as any;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Forensic OSINT Report: ${activeScanResult.filename}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; padding: 40px; background-color: #ffffff; }
          .header { border-bottom: 2px solid #6366f1; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
          .title { font-size: 24px; font-weight: bold; color: #0f172a; margin: 0; }
          .subtitle { font-size: 12px; font-family: monospace; color: #64748b; margin-top: 4px; }
          .badge { background: #e0e7ff; color: #4338ca; padding: 4px 10px; border-radius: 4px; font-size: 11px; font-weight: bold; font-family: monospace; text-transform: uppercase; }
          .section { margin-bottom: 30px; }
          .section-title { font-size: 14px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; border-bottom: 1px solid #e2e8f0; padding-bottom: 6px; margin-bottom: 15px; font-family: monospace; }
          .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; }
          .meta-item { margin-bottom: 12px; }
          .meta-label { font-size: 10px; color: #64748b; font-weight: bold; text-transform: uppercase; font-family: monospace; }
          .meta-value { font-size: 13px; color: #1e293b; font-weight: 600; margin-top: 2px; word-break: break-all; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { font-size: 11px; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #e2e8f0; padding: 8px 12px; text-align: left; font-family: monospace; }
          td { font-size: 12px; border-bottom: 1px solid #f1f5f9; padding: 8px 12px; color: #334155; }
          .warning { color: #dc2626; font-weight: bold; }
          .safe { color: #16a34a; font-weight: bold; }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
          .print-btn { background: #6366f1; color: white; border: none; padding: 10px 20px; font-size: 13px; font-weight: bold; border-radius: 6px; cursor: pointer; font-family: monospace; text-transform: uppercase; }
          .print-btn:hover { background: #4f46e5; }
        </style>
      </head>
      <body>
        <div class="no-print" style="margin-bottom: 25px; display: flex; justify-content: flex-end;">
          <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
        </div>

        <div class="header">
          <div>
            <div class="title">FORENSIC METADATA REPORT</div>
            <div class="subtitle">AEGIS CYBER SECURITY OSINT ENGINE &bull; CONFIDENTIAL</div>
          </div>
          <span class="badge">${activeScanResult.category || "File"}</span>
        </div>

        <div class="section">
          <div class="section-title">File System Information</div>
          <div class="grid">
            <div class="meta-item">
              <div class="meta-label">File Name</div>
              <div class="meta-value">${activeScanResult.filename}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">File Category</div>
              <div class="meta-value" style="text-transform: uppercase;">${activeScanResult.category || "Generic Binary"}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Extension</div>
              <div class="meta-value" style="text-transform: uppercase;">${activeScanResult.extension}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Mime Type</div>
              <div class="meta-value">${activeScanResult.mimeType}</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">File Size</div>
              <div class="meta-value">${activeScanResult.sizeFriendly} (${activeScanResult.sizeBytes} bytes)</div>
            </div>
            <div class="meta-item">
              <div class="meta-label">Forensics Scan Date</div>
              <div class="meta-value">${new Date(activeScanResult.scanDate).toLocaleString()}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Cryptographic Signatures</div>
          <div class="meta-item">
            <div class="meta-label">MD5 Signature</div>
            <div class="meta-value" style="font-family: monospace;">${hashes.md5}</div>
          </div>
          <div class="meta-item" style="margin-top: 10px;">
            <div class="meta-label">SHA-1 Signature</div>
            <div class="meta-value" style="font-family: monospace;">${hashes.sha1}</div>
          </div>
          <div class="meta-item" style="margin-top: 10px;">
            <div class="meta-label">SHA-256 Signature</div>
            <div class="meta-value" style="font-family: monospace;">${hashes.sha256}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Security Forensic Audit</div>
          <table style="width: 100%;">
            <thead>
              <tr>
                <th style="width: 50%;">Vulnerability Attribute</th>
                <th>Assessment Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Hidden Metadata Identified</td>
                <td class="${sec.hiddenMetadataDetected ? "warning" : "safe"}">
                  ${sec.hiddenMetadataDetected ? "DETECTED (EXPOSURE RISK)" : "NONE DETECTED"}
                </td>
              </tr>
              <tr>
                <td>Password Encryption Block</td>
                <td class="${sec.passwordProtected ? "warning" : "safe"}">
                  ${sec.passwordProtected ? "ENCRYPTED LOCKED" : "UNENCRYPTED / CLEAR"}
                </td>
              </tr>
              <tr>
                <td>Authenticode / Digital Signature</td>
                <td class="${sec.digitalSignatureStatus === "Signed" ? "safe" : ""}">
                  ${sec.digitalSignatureStatus === "Signed" ? "VERIFIED SIGNED" : "UNSIGNED"}
                </td>
              </tr>
              <tr>
                <td>Macro VBA Code Check</td>
                <td class="${sec.hasMacros ? "warning" : "safe"}">
                  ${sec.hasMacros ? "DETECTED (SEVERE DANGER)" : "CLEAN (NO MACROS)"}
                </td>
              </tr>
              <tr>
                <td>Suspicious Extension Markers</td>
                <td class="${sec.isSuspiciousExtensionWarning ? "warning" : "safe"}">
                  ${sec.isSuspiciousExtensionWarning ? "WARNING (HIGH SUSPICION)" : "SAFE"}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        ${ext.emails && ext.emails.length > 0 ? `
          <div class="section">
            <div class="section-title">Extracted Emails</div>
            <table style="width: 100%;">
              <thead>
                <tr>
                  <th>Email Signature</th>
                </tr>
              </thead>
              <tbody>
                ${ext.emails.map(e => `<tr><td style="font-family: monospace;">${e}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : ""}

        ${ext.phones && ext.phones.length > 0 ? `
          <div class="section">
            <div class="section-title">Extracted Phone Numbers</div>
            <table style="width: 100%;">
              <thead>
                <tr>
                  <th>Phone Number</th>
                </tr>
              </thead>
              <tbody>
                ${ext.phones.map(p => `<tr><td style="font-family: monospace;">${p}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : ""}

        ${ext.domains && ext.domains.length > 0 ? `
          <div class="section">
            <div class="section-title">Extracted Hostnames / Domains</div>
            <table style="width: 100%;">
              <thead>
                <tr>
                  <th>Domain Address</th>
                </tr>
              </thead>
              <tbody>
                ${ext.domains.map(d => `<tr><td style="font-family: monospace;">${d}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : ""}

        ${ext.ips && ext.ips.length > 0 ? `
          <div class="section">
            <div class="section-title">Extracted Network IP Endpoints</div>
            <table style="width: 100%;">
              <thead>
                <tr>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                ${ext.ips.map(ip => `<tr><td style="font-family: monospace;">${ip}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        ` : ""}

        <div style="font-size: 10px; font-family: monospace; color: #94a3b8; text-align: center; margin-top: 50px; border-top: 1px solid #f1f5f9; padding-top: 20px;">
          This report is auto-generated by the Aegis Forensic & OSINT Platform.
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Module Title */}
      <div>
        <h2 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
          <FileCode2 className="w-5 h-5 text-purple-400" />
          File OSINT Extractor
        </h2>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Perform digital forensics auditing. Strip and analyze file headers, EXIF tags, ZIP structures, and scan files for private key leaks.
        </p>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={triggerSelectFile}
        className={`p-10 border-2 border-dashed rounded-2xl text-center space-y-4 cursor-pointer transition-all duration-300 ${
          isDragOver 
            ? "border-purple-500 bg-purple-500/5 shadow-lg shadow-purple-500/5" 
            : "border-slate-800 hover:border-slate-700 bg-slate-950/40 backdrop-blur-xl"
        }`}
      >
        <input 
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept=".pdf,.docx,.xlsx,.pptx,.txt,.log,.json,.xml,.csv,.md,.jpg,.jpeg,.png,.zip"
        />

        <div className="w-12 h-12 bg-purple-950/40 border border-purple-500/25 rounded-xl flex items-center justify-center mx-auto text-purple-400">
          <Upload className={`w-6 h-6 transition-transform duration-300 ${isDragOver ? "scale-110 -translate-y-0.5" : ""}`} />
        </div>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-200 uppercase font-mono tracking-wider">
            Drag & Drop File for Forensic Analysis
          </p>
          <p className="text-[11px] text-slate-500 font-mono">
            Or click to select from your directory explorer
          </p>
        </div>

        <p className="text-[10px] text-slate-600 font-mono uppercase tracking-widest leading-relaxed">
          SUPPORTED: PDF · DOCX · TXT · JPG · PNG · JPEG · ZIP (MAX 25MB)
        </p>
      </div>

      {error && (
        <div className="p-3.5 bg-red-950/20 border border-red-500/20 rounded-xl flex items-start gap-2.5 text-xs text-red-400 font-mono">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Analysis Failure</p>
            <p className="text-[11px] opacity-90">{error}</p>
          </div>
        </div>
      )}

      {/* Loading forenisc state */}
      {isLoading && (
        <div className="p-12 bg-slate-950/30 border border-slate-800/60 rounded-2xl text-center space-y-4 animate-pulse">
          <Loader2 className="w-10 h-10 animate-spin text-purple-400 mx-auto" />
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-200 uppercase font-mono tracking-widest">Parsing File Headers & Structural Nodes</p>
            <p className="text-[10px] text-slate-500 font-mono max-w-sm mx-auto">
              Computing MD5, SHA-1, and SHA-256 cryptographic signatures. Scrutinizing segment markers, EXIF directories, XML package files, and text boundaries...
            </p>
          </div>
        </div>
      )}

      {/* Forensics Analysis Report Display */}
      {activeScanResult && (
        <div className="space-y-6">
          {/* File summary bar */}
          <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 bg-purple-950/40 border border-purple-500/25 rounded-xl flex items-center justify-center shrink-0">
                <FileSearch className="w-6 h-6 text-purple-400" />
              </div>
              <div className="min-w-0 space-y-1">
                <h3 className="text-sm font-bold text-slate-200 truncate font-mono">{activeScanResult.filename}</h3>
                <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-400">
                  <span className="uppercase px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded font-semibold">{activeScanResult.extension}</span>
                  <span>Mime: {activeScanResult.mimeType}</span>
                  <span>Size: {activeScanResult.sizeFriendly}</span>
                </div>
              </div>
            </div>

            <div className="text-left md:text-right shrink-0 font-mono">
              <span className="block text-[10px] text-slate-500">FORENSICS TIMESTAMP</span>
              <span className="block text-xs text-slate-300">{new Date(activeScanResult.scanDate).toLocaleString()}</span>
            </div>
          </div>

          {/* Export action bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-950/60 border border-slate-800/80 rounded-2xl font-mono text-xs">
            <span className="text-slate-400 font-bold flex items-center gap-1.5 uppercase">
              <Share2 className="w-4 h-4 text-purple-400" /> Export Scan Report
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button 
                onClick={exportAsJSON}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-300 font-semibold transition cursor-pointer flex items-center gap-1.5"
              >
                <FileCode2 className="w-3.5 h-3.5 text-purple-400" /> JSON Report
              </button>
              <button 
                onClick={exportAsCSV}
                className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-300 font-semibold transition cursor-pointer flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-blue-400" /> CSV Dataset
              </button>
              <button 
                onClick={exportAsPDF}
                className="px-3.5 py-1.5 bg-purple-900/20 hover:bg-purple-900/30 border border-purple-500/20 rounded-lg text-purple-400 font-semibold transition cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> PDF Document
              </button>
            </div>
          </div>

          {/* File Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-4">
              <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-purple-400" /> File System Information
              </h4>
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">File Name</span>
                  <p className="text-slate-200 font-semibold truncate" title={activeScanResult.filename}>{activeScanResult.filename}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">File Category</span>
                  <p className="text-slate-200 font-semibold uppercase">{activeScanResult.category || "Generic Binary"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">File Extension</span>
                  <p className="text-slate-200 font-semibold uppercase">.{activeScanResult.extension}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Mime Type</span>
                  <p className="text-slate-300 truncate" title={activeScanResult.mimeType}>{activeScanResult.mimeType}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">File Size</span>
                  <p className="text-slate-200">{activeScanResult.sizeFriendly} ({activeScanResult.sizeBytes.toLocaleString()} B)</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase">Scan Timestamp</span>
                  <p className="text-slate-300">{new Date(activeScanResult.scanDate).toLocaleString()}</p>
                </div>
              </div>
            </div>

            <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-4">
              <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-purple-400" /> Forensic Timeline
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Created Date</span>
                  <p className="text-slate-200">{(activeScanResult as any).createdDate ? new Date((activeScanResult as any).createdDate).toLocaleString() : "Unavailable"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Modified Date</span>
                  <p className="text-slate-200">{(activeScanResult as any).modifiedDate ? new Date((activeScanResult as any).modifiedDate).toLocaleString() : "Unavailable"}</p>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Last Accessed Date</span>
                  <p className="text-slate-300">{(activeScanResult as any).lastAccessedDate ? new Date((activeScanResult as any).lastAccessedDate).toLocaleString() : "Unavailable"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cryptography Hashes Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
              <Hash className="w-4 h-4 text-purple-400" /> Cryptographic Integrity Hashes
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: "MD5", value: activeScanResult.hashes.md5, id: "hash-md5" },
                { label: "SHA-1", value: activeScanResult.hashes.sha1, id: "hash-sha1" },
                { label: "SHA-256", value: activeScanResult.hashes.sha256, id: "hash-sha256" }
              ].map((hash) => (
                <div key={hash.label} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-2 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">{hash.label}</span>
                    <button 
                      onClick={() => handleCopy(hash.value, hash.id)}
                      className="text-slate-500 hover:text-slate-300 transition"
                      title="Copy Hash"
                    >
                      {copiedKey === hash.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-300 font-mono break-all leading-normal">{hash.value}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Security Forensic Audit */}
          {activeScanResult.details.securityAnalysis && (
            <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-4">
              <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-purple-400" /> Security Forensic Audit
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs font-mono">
                {/* Hidden Metadata */}
                <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase">Hidden Metadata</span>
                  {activeScanResult.details.securityAnalysis.hiddenMetadataDetected ? (
                    <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded font-bold uppercase text-[9px]">DETECTED</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded font-bold uppercase text-[9px]">NONE FOUND</span>
                  )}
                </div>

                {/* Password Protection */}
                <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase">Password Locked</span>
                  {activeScanResult.details.securityAnalysis.passwordProtected ? (
                    <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded font-bold uppercase text-[9px]">PROTECTED</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-400 rounded font-bold uppercase text-[9px]">NO PASSWORD</span>
                  )}
                </div>

                {/* Digital Signature */}
                <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase">Digital Signature</span>
                  {activeScanResult.details.securityAnalysis.digitalSignatureStatus === "Signed" ? (
                    <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded font-bold uppercase text-[9px]">VERIFIED SIGNED</span>
                  ) : activeScanResult.details.securityAnalysis.digitalSignatureStatus === "Unsigned" ? (
                    <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-400 rounded font-bold uppercase text-[9px]">UNSIGNED</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded font-bold uppercase text-[9px]">UNKNOWN</span>
                  )}
                </div>

                {/* Macro Detection */}
                <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase">Active Macros</span>
                  {activeScanResult.details.securityAnalysis.hasMacros ? (
                    <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded font-bold uppercase text-[9px] animate-pulse">DETECTED (RISK)</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded font-bold uppercase text-[9px]">NONE DETECTED</span>
                  )}
                </div>

                {/* Executable Warning */}
                <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase">Executable Format</span>
                  {activeScanResult.details.securityAnalysis.isExecutableWarning ? (
                    <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded font-bold uppercase text-[9px]">WARNING</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 text-slate-400 rounded font-bold uppercase text-[9px]">SAFE TYPE</span>
                  )}
                </div>

                {/* Suspicious Extension Warning */}
                <div className="p-3 bg-slate-900/40 border border-slate-850 rounded-xl flex items-center justify-between">
                  <span className="text-[10px] text-slate-500 uppercase">Suspicious Extension</span>
                  {activeScanResult.details.securityAnalysis.isSuspiciousExtensionWarning ? (
                    <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded font-bold uppercase text-[9px]">DANGEROUS EXT</span>
                  ) : (
                    <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded font-bold uppercase text-[9px]">SAFE EXT</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Format-Specific OSINT Details */}
          <div className="p-6 bg-slate-950/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl">
            <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider mb-4 border-b border-slate-900 pb-2.5">
              Metadata Forensics Segment Viewer
            </h4>

            {/* CASE 1: IMAGE EXIF */}
            {["jpg", "jpeg", "png"].includes(activeScanResult.extension) && (
              <div className="space-y-6">
                {activeScanResult.details.error ? (
                  <p className="text-xs font-mono text-slate-500 italic">{activeScanResult.details.error}</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Camera Make & properties */}
                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4">
                      <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                        <Camera className="w-4 h-4 text-purple-400" /> Camera & Image Properties
                      </h5>
                      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                        <div>
                          <span className="text-[10px] text-slate-500 block">CAMERA BRAND</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.cameraMake || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">CAMERA MODEL</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.cameraModel || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">DEVICE MANUFACTURER</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.deviceManufacturer || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">DEVICE MODEL</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.deviceModel || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">RESOLUTION</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.resolution || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">DATE TAKEN</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.creationDate || "Unknown"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">ORIENTATION</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.orientation || "Normal"}</p>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">SOFTWARE USED</span>
                          <p className="text-slate-200 font-semibold truncate" title={activeScanResult.details.software}>{activeScanResult.details.software || "Unknown"}</p>
                        </div>
                        <div className="col-span-2">
                          <span className="text-[10px] text-slate-500 block">COLOR SPACE</span>
                          <p className="text-slate-200 font-semibold">{activeScanResult.details.colorSpace || "Unknown"}</p>
                        </div>
                      </div>
                    </div>

                    {/* GPS Coordinates & Interactive Map */}
                    <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 flex flex-col justify-between">
                      <div>
                        <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                          <MapPin className="w-4 h-4 text-red-400 animate-bounce" /> Geolocation Metadata (EXIF)
                        </h5>
                        <p className="text-[10px] text-slate-500 font-mono mt-1 leading-normal">
                          Embedded latitude/longitude coordinates extracted from EXIF tags.
                        </p>
                      </div>

                      {activeScanResult.details.gps ? (
                        <div className="space-y-4 pt-2">
                          <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                            <div>
                              <span className="text-[10px] text-slate-500 block">LATITUDE</span>
                              <span className="text-slate-200 font-semibold">{activeScanResult.details.gps.latitude.toFixed(6)}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block">LONGITUDE</span>
                              <span className="text-slate-200 font-semibold">{activeScanResult.details.gps.longitude.toFixed(6)}</span>
                            </div>
                            <div>
                              <span className="text-[10px] text-slate-500 block">ALTITUDE</span>
                              <span className="text-slate-200 font-semibold">
                                {activeScanResult.details.altitude !== null && activeScanResult.details.altitude !== undefined
                                  ? `${activeScanResult.details.altitude.toFixed(1)}m`
                                  : "N/A"}
                              </span>
                            </div>
                          </div>

                          {/* Small Interactive Map */}
                          <div className="w-full h-[150px] rounded-xl overflow-hidden border border-slate-800">
                            <iframe 
                              width="100%" 
                              height="100%" 
                              src={`https://maps.google.com/maps?q=${activeScanResult.details.gps.latitude},${activeScanResult.details.gps.longitude}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                              frameBorder="0" 
                              scrolling="no" 
                              marginHeight={0} 
                              marginWidth={0}
                              className="filter invert contrast-125 brightness-90 grayscale opacity-85 hover:opacity-100 transition duration-300"
                            />
                          </div>

                          <a 
                            href={activeScanResult.details.gps.mapsLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 bg-red-900/10 hover:bg-red-900/20 border border-red-500/25 rounded-xl text-center text-xs font-semibold text-red-400 flex items-center justify-center gap-1.5 transition"
                          >
                            <Compass className="w-3.5 h-3.5" /> Locate on Google Maps
                          </a>
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-900/40 border border-dashed border-slate-850 rounded-xl text-center flex-1 flex flex-col justify-center items-center">
                          <MapPin className="w-6 h-6 text-slate-600 mb-1.5 opacity-40" />
                          <p className="text-[11px] font-mono text-slate-500">No embedded GPS tags identified in this image.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* CASE 2: PDF METADATA */}
            {activeScanResult.extension === "pdf" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 text-xs font-mono">
                  <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                    <BookOpen className="w-4 h-4 text-purple-400" /> Document Properties
                  </h5>
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block">DOCUMENT TITLE</span>
                      <p className="text-slate-200 font-semibold font-sans">{activeScanResult.details.title || "No Title tag defined"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">AUTHOR IDENTITY</span>
                      <p className="text-slate-200 font-semibold font-sans">{activeScanResult.details.author || "Unknown/Anonymous"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">SUBJECT / DESCRIPTION</span>
                      <p className="text-slate-300 font-medium font-sans">{activeScanResult.details.subject || "Not defined"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">TAG KEYWORDS</span>
                      <p className="text-slate-400 text-[11px]">{activeScanResult.details.keywords || "None declared"}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block">PAGE COUNT</span>
                        <p className="text-slate-200 font-bold">{activeScanResult.details.pageCount || "Unknown"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">PDF VERSION</span>
                        <p className="text-slate-200 font-bold">v{activeScanResult.details.pdfVersion || "1.4"}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 text-xs font-mono">
                  <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                    <Sliders className="w-4 h-4 text-purple-400" /> Creator Tools & Timestamps
                  </h5>
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block">CREATION UTILITY (CREATOR)</span>
                      <p className="text-slate-300 truncate">{activeScanResult.details.creator || "Unknown Builder"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">PRODUCER ENGINE</span>
                      <p className="text-slate-300 truncate">{activeScanResult.details.producer || "Unknown Engine"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">CREATION TIMESTAMP</span>
                      <p className="text-slate-300">{activeScanResult.details.creationDate || "Unknown"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">MODIFICATION TIMESTAMP</span>
                      <p className="text-slate-300">{activeScanResult.details.modificationDate || "Unknown"}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CASE 3: DOCX / OFFICE METADATA */}
            {["docx", "xlsx", "pptx"].includes(activeScanResult.extension) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 text-xs font-mono">
                  <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                    <FileText className="w-4 h-4 text-purple-400" /> Office Document Properties
                  </h5>
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block">TITLE</span>
                      <p className="text-slate-200 font-semibold font-sans">{activeScanResult.details.title || "Untitled Document"}</p>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">AUTHOR / CREATOR</span>
                      <p className="text-slate-200 font-semibold font-sans">{activeScanResult.details.author || "Unknown Creator"}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block">COMPANY</span>
                        <p className="text-slate-300 font-sans">{activeScanResult.details.company || "None declared"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">MANAGER</span>
                        <p className="text-slate-300 font-sans">{activeScanResult.details.manager || "None declared"}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block">CATEGORY</span>
                        <p className="text-slate-300 font-sans uppercase text-[11px]">{activeScanResult.details.category || "General"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">SUBJECT</span>
                        <p className="text-slate-300 font-sans">{activeScanResult.details.subject || "None declared"}</p>
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">KEYWORDS</span>
                      <p className="text-slate-400 text-[11px]">{activeScanResult.details.keywords || "None declared"}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 text-xs font-mono">
                  <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                    <Sliders className="w-4 h-4 text-purple-400" /> Office Structural Telemetry
                  </h5>
                  <div className="space-y-3">
                    <div>
                      <span className="text-[10px] text-slate-500 block">APPLICATION PLATFORM</span>
                      <p className="text-slate-200 font-semibold">{activeScanResult.details.application || "Microsoft Office"}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[10px] text-slate-500 block">REVISION NUMBER</span>
                        <p className="text-slate-300">{activeScanResult.details.revision || "1"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">LAST MODIFIED BY</span>
                        <p className="text-slate-300 font-sans truncate">{activeScanResult.details.lastModifiedBy || "N/A"}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono">
                      <div>
                        <span className="text-[10px] text-slate-500 block">CREATION DATE</span>
                        <p className="text-slate-300 text-[11px] truncate">{activeScanResult.details.creationDate ? new Date(activeScanResult.details.creationDate).toLocaleString() : "Unknown"}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">LAST MODIFIED DATE</span>
                        <p className="text-slate-300 text-[11px] truncate">{activeScanResult.details.modificationDate ? new Date(activeScanResult.details.modificationDate).toLocaleString() : "Unknown"}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-1 text-[11px] pt-1">
                      <div>
                        <span className="text-[9px] text-slate-500 block">PAGES</span>
                        <p className="text-slate-200 font-bold">{activeScanResult.details.pages || "1"}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block">WORDS</span>
                        <p className="text-slate-200 font-bold">{activeScanResult.details.words || "0"}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block">CHARS</span>
                        <p className="text-slate-200 font-bold">{activeScanResult.details.characters || "0"}</p>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-500 block">LINES</span>
                        <p className="text-slate-200 font-bold">{activeScanResult.details.lines || "0"}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CASE 4: ZIP ARCHIVES */}
            {activeScanResult.extension === "zip" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center font-mono text-xs">
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 block uppercase">Total Files</span>
                    <span className="text-sm font-bold text-slate-200">{activeScanResult.details.fileCount || 0}</span>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 block uppercase">Folder Count</span>
                    <span className="text-sm font-bold text-slate-200">{activeScanResult.details.folderCount || 0}</span>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 block uppercase">Total Size</span>
                    <span className="text-sm font-bold text-slate-200">
                      {activeScanResult.details.totalUncompressedSize && activeScanResult.details.totalUncompressedSize > 1024 * 1024 
                        ? `${(activeScanResult.details.totalUncompressedSize / (1024 * 1024)).toFixed(2)} MB` 
                        : `${((activeScanResult.details.totalUncompressedSize || 0) / 1024).toFixed(2)} KB`}
                    </span>
                  </div>
                  <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl">
                    <span className="text-[10px] text-slate-500 block uppercase">Suspicious Files</span>
                    <span className={`text-sm font-bold ${activeScanResult.details.suspiciousFilesCount ? "text-red-400 animate-pulse" : "text-emerald-400"}`}>
                      {activeScanResult.details.suspiciousFilesCount || 0}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
                  {/* Additional ZIP metadata */}
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4">
                    <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                      <Archive className="w-4 h-4 text-purple-400" /> Structure Summary
                    </h5>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase">Embedded File Types</span>
                        <p className="text-slate-300 font-semibold truncate" title={activeScanResult.details.fileTypes?.join(", ")}>
                          {activeScanResult.details.fileTypes?.join(", ") || "None"}
                        </p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block uppercase font-bold">Largest File</span>
                        {activeScanResult.details.largestFile ? (
                          <div className="space-y-0.5 mt-0.5">
                            <p className="text-slate-200 font-semibold truncate" title={activeScanResult.details.largestFile.name}>
                              {activeScanResult.details.largestFile.name}
                            </p>
                            <p className="text-[10px] text-slate-500">
                              Size: {activeScanResult.details.largestFile.size > 1024 * 1024 
                                ? `${(activeScanResult.details.largestFile.size / (1024 * 1024)).toFixed(2)} MB` 
                                : `${(activeScanResult.details.largestFile.size / 1024).toFixed(2)} KB`}
                            </p>
                          </div>
                        ) : (
                          <p className="text-slate-500 italic">None</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Suspicious Files List inside Zip */}
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
                    <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
                      <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse" /> Suspicious Payloads Scan
                    </h5>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Passive scan detects file extensions known to contain executable shell script payloads or macro vectors.
                    </p>
                    <div className="space-y-1.5 max-h-24 overflow-y-auto pt-1">
                      {activeScanResult.details.suspiciousFiles && activeScanResult.details.suspiciousFiles.length > 0 ? (
                        activeScanResult.details.suspiciousFiles.map((f: string, i: number) => (
                          <div key={i} className="flex items-center gap-2 p-1.5 bg-red-950/20 border border-red-500/20 text-red-400 rounded text-[11px] truncate">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{f}</span>
                          </div>
                        ))
                      ) : (
                        <div className="flex items-center gap-2 p-1.5 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 rounded text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>No suspicious files identified in archive.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] text-slate-500 font-mono block uppercase">Archived Contents Listing</span>
                  <div className="bg-slate-950 border border-slate-850 rounded-xl p-3.5 max-h-60 overflow-y-auto">
                    <table className="w-full text-left font-mono text-[10px] border-collapse">
                      <thead>
                        <tr className="border-b border-slate-900 text-slate-500">
                          <th className="pb-1.5 w-1/2">File Path</th>
                          <th className="pb-1.5 text-right">Size</th>
                          <th className="pb-1.5 text-right">Compressed Size</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-900/60 text-slate-400">
                        {activeScanResult.details.filesList?.map((f: any, idx: number) => (
                          <tr key={idx} className="hover:bg-slate-900/40">
                            <td className="py-2 truncate max-w-[280px] font-sans text-slate-300">{f.name}</td>
                            <td className="py-2 text-right">{f.size > 1024 ? `${(f.size/1024).toFixed(1)} KB` : `${f.size} B`}</td>
                            <td className="py-2 text-right">{f.compressedSize > 1024 ? `${(f.compressedSize/1024).toFixed(1)} KB` : `${f.compressedSize} B`}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* CASE 5: TXT FORENSIC SEARCH FOR SECRETS / EMAILS */}
            {["txt", "log", "json", "xml", "csv", "md"].includes(activeScanResult.extension) && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Vulnerability Summary Card */}
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4">
                    <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-purple-400" /> Sensitive Leak Assessment
                    </h5>
                    
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg">
                        <span>EMAILS DISCOVERED:</span>
                        <span className={`font-bold ${activeScanResult.details.leakAnalysis?.emailsFound ? "text-amber-400 animate-pulse" : "text-slate-400"}`}>{activeScanResult.details.leakAnalysis?.emailsFound}</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg">
                        <span>IP ENDPOINTS FOUND:</span>
                        <span className="font-bold text-slate-400">{activeScanResult.details.leakAnalysis?.ipsFound}</span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-slate-900/50 rounded-lg">
                        <span>URL LINKS SCRAPED:</span>
                        <span className="font-bold text-slate-400">{activeScanResult.details.leakAnalysis?.urlsFound}</span>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-900 space-y-2 text-[10px] font-mono">
                      <div className="flex items-center justify-between">
                        <span>RSA PRIVATE KEY BANNER:</span>
                        {activeScanResult.details.leakAnalysis?.hasPrivateKey ? (
                          <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded">LEAK IDENTIFIED</span>
                        ) : (
                          <span className="text-slate-600">NOT FOUND</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span>AWS SECRETS BANNERS:</span>
                        {activeScanResult.details.leakAnalysis?.hasAwsSecret ? (
                          <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded">LEAK IDENTIFIED</span>
                        ) : (
                          <span className="text-slate-600">NOT FOUND</span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span>GENERAL STRINGS (PASSWD):</span>
                        {activeScanResult.details.leakAnalysis?.hasApiKey ? (
                          <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded">FLAGGED SUSPICIOUS</span>
                        ) : (
                          <span className="text-slate-600">NOT FOUND</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Lines count and quick stats */}
                  <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4 text-xs font-mono">
                    <h5 className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-purple-400" /> Document Metrics
                    </h5>
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-500 block">TOTAL LINES</span>
                        <p className="text-slate-200 font-bold text-sm">{activeScanResult.details.linesCount || 0}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-500 block">WORD COUNT</span>
                        <p className="text-slate-200 font-bold text-sm">{activeScanResult.details.wordsCount || 0}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* CASE 6: GENERIC */}
            {!["jpg", "jpeg", "png", "pdf", "docx", "xlsx", "pptx", "zip", "txt", "log", "json", "xml", "csv", "md"].includes(activeScanResult.extension) && (
              <div className="p-4 bg-slate-900/40 border border-dashed border-slate-800 rounded-xl text-center">
                <p className="text-xs font-mono text-slate-400">{activeScanResult.details.message}</p>
              </div>
            )}

          </div>

          {/* UNIFIED OSINT EXTRACTION VIEW (For any file that contains extracted targets) */}
          {activeScanResult.details.extracted && (
            <div className="p-5 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-4">
              <h4 className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-purple-400" /> OSINT Scraped Entity Extraction
              </h4>
              <p className="text-[10px] text-slate-500 font-mono">
                The scanner auto-scraped the binary or text content of this file to extract key indicators of compromise and contact signatures.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
                {/* Emails & Phones */}
                <div className="space-y-4">
                  {/* Email Addresses */}
                  <div className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Email Addresses ({activeScanResult.details.extracted.emails?.length || 0})</span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {activeScanResult.details.extracted.emails && activeScanResult.details.extracted.emails.length > 0 ? (
                        activeScanResult.details.extracted.emails.map((e: string, idx: number) => (
                          <div key={idx} className="p-2 bg-slate-950 border border-slate-900 rounded flex items-center justify-between gap-2">
                            <span className="text-slate-300 truncate">{e}</span>
                            <button onClick={() => handleCopy(e, `ext-email-${idx}`)} className="text-slate-500 hover:text-slate-300 transition cursor-pointer">
                              {copiedKey === `ext-email-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-600 italic py-2 text-center text-[11px]">No email targets discovered</p>
                      )}
                    </div>
                  </div>

                  {/* Phone Numbers */}
                  <div className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Phone Numbers ({activeScanResult.details.extracted.phones?.length || 0})</span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {activeScanResult.details.extracted.phones && activeScanResult.details.extracted.phones.length > 0 ? (
                        activeScanResult.details.extracted.phones.map((p: string, idx: number) => (
                          <div key={idx} className="p-2 bg-slate-950 border border-slate-900 rounded flex items-center justify-between gap-2">
                            <span className="text-slate-300 truncate">{p}</span>
                            <button onClick={() => handleCopy(p, `ext-phone-${idx}`)} className="text-slate-500 hover:text-slate-300 transition cursor-pointer">
                              {copiedKey === `ext-phone-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-600 italic py-2 text-center text-[11px]">No phone signatures discovered</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Domains & IP Addresses */}
                <div className="space-y-4">
                  {/* Domains */}
                  <div className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Domains Extracted ({activeScanResult.details.extracted.domains?.length || 0})</span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {activeScanResult.details.extracted.domains && activeScanResult.details.extracted.domains.length > 0 ? (
                        activeScanResult.details.extracted.domains.map((d: string, idx: number) => (
                          <div key={idx} className="p-2 bg-slate-950 border border-slate-900 rounded flex items-center justify-between gap-2">
                            <span className="text-slate-300 truncate">{d}</span>
                            <button onClick={() => handleCopy(d, `ext-domain-${idx}`)} className="text-slate-500 hover:text-slate-300 transition cursor-pointer">
                              {copiedKey === `ext-domain-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-600 italic py-2 text-center text-[11px]">No domain hostnames discovered</p>
                      )}
                    </div>
                  </div>

                  {/* IP Endpoints */}
                  <div className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">IP Endpoints ({activeScanResult.details.extracted.ips?.length || 0})</span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {activeScanResult.details.extracted.ips && activeScanResult.details.extracted.ips.length > 0 ? (
                        activeScanResult.details.extracted.ips.map((ip: string, idx: number) => (
                          <div key={idx} className="p-2 bg-slate-950 border border-slate-900 rounded flex items-center justify-between gap-2">
                            <span className="text-slate-300 truncate">{ip}</span>
                            <button onClick={() => handleCopy(ip, `ext-ip-${idx}`)} className="text-slate-500 hover:text-slate-300 transition cursor-pointer">
                              {copiedKey === `ext-ip-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-600 italic py-2 text-center text-[11px]">No IP endpoints discovered</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* URLs & Social Media Links */}
                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* URLs */}
                  <div className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">URLs Crawled ({activeScanResult.details.extracted.urls?.length || 0})</span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {activeScanResult.details.extracted.urls && activeScanResult.details.extracted.urls.length > 0 ? (
                        activeScanResult.details.extracted.urls.map((u: string, idx: number) => (
                          <div key={idx} className="p-2 bg-slate-950 border border-slate-900 rounded flex items-center justify-between gap-2">
                            <span className="text-slate-300 truncate break-all">{u}</span>
                            <button onClick={() => handleCopy(u, `ext-url-${idx}`)} className="text-slate-500 hover:text-slate-300 transition cursor-pointer">
                              {copiedKey === `ext-url-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-600 italic py-2 text-center text-[11px]">No URL links discovered</p>
                      )}
                    </div>
                  </div>

                  {/* Social Media Links */}
                  <div className="p-4 bg-slate-900/30 border border-slate-850 rounded-xl space-y-2">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase">Social Media Profiles ({activeScanResult.details.extracted.socialLinks?.length || 0})</span>
                    <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                      {activeScanResult.details.extracted.socialLinks && activeScanResult.details.extracted.socialLinks.length > 0 ? (
                        activeScanResult.details.extracted.socialLinks.map((s: string, idx: number) => (
                          <div key={idx} className="p-2 bg-slate-950 border border-slate-900 rounded flex items-center justify-between gap-2">
                            <span className="text-slate-300 truncate break-all">{s}</span>
                            <button onClick={() => handleCopy(s, `ext-social-${idx}`)} className="text-slate-500 hover:text-slate-300 transition cursor-pointer">
                              {copiedKey === `ext-social-${idx}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-slate-600 italic py-2 text-center text-[11px]">No social media links discovered</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
