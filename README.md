# Aegis OSINT - Website Metadata & File Extractor

A professional, production-ready full-stack cybersecurity application designed for B.Tech Cybersecurity academic presentations and defensive demonstrations. Aegis OSINT enables digital profiling, metadata extraction, DNS interrogation, SSL handshake audits, WHOIS tracking, and file EXIF/text leakage auditing.

---

## 🚀 Key Features

### 1. Website Metadata Analyzer
- **Executive Summary Scraper**: Title, description, keywords, canonical URLs, language, charset, and favicon resolver.
- **Header Scraper**: Scrapes page links (internal/external counts), images, script elements, stylesheets, and forms.
- **Technologies Profiler**: Scans script bundles and HTTP headers to discover tech stacks (React, WordPress, Cloudflare, Nginx, etc.).
- **Security Headers Auditor**: Assesses the deployment state of security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, etc.).
- **DNS Zone Queries**: Automated DNS server resolution returning A (IPv4), AAAA (IPv6), MX (Mail routes), TXT (records/validations), and NS (Nameservers).
- **SSL Cryptographic Handshake Audit**: Inspects cryptographic handshakes to retrieve TLS protocol version, cipher strength, Fingerprints, issuing CA, and validity timers.
- **WHOIS Registry Tracker**: Direct raw WHOIS TCP socket client querying registrar records, creation times, and expiration timers.
- **Sitemaps & Robots Scrubber**: Validates and displays contents of `robots.txt` and `sitemap.xml`.
- **Scraped Contacts**: Deep regular expression crawls of HTML bodies for clear-text emails, telephone structures, and external social profiles (Twitter, GitHub, LinkedIn).

### 2. File OSINT Extractor
- **Cryptographic Signatures**: Instantly calculates MD5, SHA-1, and SHA-256 integrity hashes on file uploads.
- **Image EXIF Auditor (JPG/JPEG)**: Extracts device manufacture, camera models, processing software, resolutions, and embedded GPS location coordinates, integrating a direct Google Maps coordinates visualizer.
- **PDF Document Inspector**: Crawls PDF binary dictionaries to parse titles, subjects, keywords, page counts, original author signatures, creator utilities, and modification times.
- **DOCX Office Inspector**: Unzips and crawls XML files (`core.xml`, `app.xml`) to retrieve word counts, character counts, template names, authors, and modification timestamps.
- **ZIP Archive Indexer**: Deep-scrapes archive directories returning overall uncompressed sizing, directories counts, and lists of nested files along with compression metrics.
- **Text Leakage Forensics Auditor (TXT/LOG/Config)**: Scans files for structural risk exposures, listing embedded email patterns, IP endpoints, private key tags (`-----BEGIN RSA PRIVATE KEY-----`), or AWS tokens.

---

## 🛠️ Technical Architecture

- **Frontend**: React + TypeScript, Vite compiler, Tailwind CSS styling, Lucide React icon registries, and CSS transitions.
- **Backend**: Node.js + Express + TypeScript compiler (`tsx`), Cheerio HTML parsing, Multer buffer handlers, Exif-parser, and Adm-zip archiving reader.
- **Database**: Zero-dependency offline history persistence utilizing browser **localStorage** structures.
- **Sandbox Resilience**: Incorporates fallback sample generators. If presenting in air-gapped zones without active internet access, Aegis automatically returns highly structured, realistic mock reports to maintain flawless demonstrations.

---

## 📦 Getting Started

To spin up this application locally:

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Boot development server**:
   ```bash
   npm run dev
   ```

3. **Production build**:
   ```bash
   npm run build
   ```

4. **Production start**:
   ```bash
   npm run start
   ```

---

## 🎓 Academic Defense Personalization

Under the **Settings** tab, students can input their **Name**, **Enrollment ID**, and **Branch/Specialization**. Once saved, this data persists inside browser registers and populates a custom, authorized investigator badge inside the master control header—adding an incredibly polished, professional touch for examiners.
