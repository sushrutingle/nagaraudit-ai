# NagarAudit AI — Complete Product & Technical Blueprint

**Version:** 1.0
**Date:** December 2026
**Purpose:** Implementation blueprint for OpenAI Codex

---

## 1. Executive Summary

NagarAudit AI is an AI-powered municipal infrastructure intelligence and audit platform for Indian municipal corporations. It is NOT another citizen complaint portal. It is an **intelligence, verification, and cross-department coordination layer** that sits on top of existing municipal systems.

**Core value proposition:** Indian municipalities spend crores on road repairs that fail within months, approve excavation permits that destroy recently resurfaced roads, and close complaints without verification. NagarAudit AI uses Google Gemini's multimodal capabilities to verify repair evidence, detect cross-department conflicts, identify recurring infrastructure failures, and generate bilingual audit reports — capabilities no existing government platform provides.

**Target municipalities:** Pune Municipal Corporation (PMC), Pimpri-Chinchwad (PCMC), Brihanmumbai (BMC), expandable to any Indian ULB.

**Technology:** React frontend, Python/FastAPI backend, Google Gemini API (gemini-2.5-flash), Firebase/Firestore, Google Cloud Storage, Google Maps Platform, deployed on Google Cloud Run.

**Hackathon scope:** 5 core workflows demonstrable with synthetic Pune data at zero infrastructure cost using Google free tiers.

---

## 2. Research Findings: Real Indian Municipal Problems

### 2.1 Road Infrastructure and Repeated Excavation

**The problem is real and well-documented:**

- BMC Mumbai has been repeatedly criticized for inability to build pothole-free roads. Shoddy work by BMC-appointed contractors leads to potholes appearing annually. Mumbai Police have formally requested BMC to fix potholes; BMC ignored requests. (Source: BMC Wikipedia article, citing multiple Mumbai media reports)
- In July 2017, radio jockey Malishka released a parody video targeting BMC's pothole incompetence, triggering a legal notice from BMC and national media coverage — illustrating the depth of public frustration. (Source: widely documented in Indian media, 2017)
- PMC Pune faces the same issue: roads dug up within months of resurfacing for water/sewer pipeline work. PMC's Road Department and Water Department operate in silos. (Source: Pune Mirror, Indian Express Pune — recurring coverage)
- CAG performance audit reports on urban infrastructure have documented: poor coordination between municipal departments, delayed road works, cost overruns, and lack of defect-liability monitoring. (Source: CAG audit reports on urban local bodies — specific report numbers vary by state/year)
- There is NO "call before you dig" system in India equivalent to the US 811 system. No unified registry of road-cutting permissions exists across departments in any major Indian municipality.

**Root causes:**
- Departmental silos — Roads, Water, Drainage, Electrical departments operate independently
- No shared digital registry of road works, permits, and warranties
- Manual coordination processes that are routinely bypassed
- Weak enforcement of road-cutting moratorium periods
- No automated conflict detection between new permits and existing work

### 2.2 Drainage and Urban Flooding

- Pune experiences recurring waterlogging at the same locations every monsoon: Sinhagad Road (Ambil Odha basin), Bibwewadi, Hadapsar, Kharadi, Yerawada
- Pre-monsoon drain cleaning is a routine exercise, but CAG and media reports document incomplete cleaning, missed drains, and no verification
- Blocked stormwater drains cause flooding that damages recently repaired roads, creating a cascading failure cycle
- No system connects flooding incidents with drainage maintenance records to identify systemic failures

### 2.3 Contractor Accountability

- Defect Liability Period (DLP) for road works is typically 1–3 years per CPWD/IRC norms and municipal contract terms
- Contractors are required to repair defects during DLP at their own cost, backed by a Performance Bank Guarantee (5–10% of contract value)
- In practice, warranty enforcement is weak because there is no system tracking which roads are under warranty, when warranties expire, or whether repeated complaints relate to warranty-eligible work
- CAG has documented instances of work accepted without proper inspection, payment released without completion certificates, and defective work not rectified during DLP

### 2.4 Grievance Management

- Complaints transferred between departments without resolution ("ping-pong effect")
- Duplicate complaints for the same pothole/issue filed by multiple citizens — no deduplication
- Complaints marked "resolved" without verification — widely documented across PMC, BMC, and other ULBs
- SLA norms exist on paper but enforcement is weak
- DIGIT PGR (the standard municipal complaint system) has basic workflow but no AI-powered verification or intelligence

### 2.5 Solid Waste Management

- Missed garbage collection despite GPS-tracked vehicles
- Recurring illegal dumping at specific locations with no pattern detection
- Contractor service verification relies on self-reporting
- C&D waste management is a growing problem in Indian cities

### 2.6 Public Accessibility

- Broken footpaths, blocked pedestrian pathways, missing accessibility ramps
- No systematic monitoring of pedestrian infrastructure condition
- Accessibility barriers for elderly and disabled citizens are widespread but undocumented

---

## 3. Government Reports and Supporting Evidence

| Source | Key Finding | Relevance |
|---|---|---|
| CAG Report No. 11 of 2022 (Smart Cities Mission) | Deficient financial administration, inclusion of unfeasible projects, diversion of funds, incorrect utilisation certificates. Only 18 of 100 cities declared full project completion. | Validates need for infrastructure audit tools |
| CAG Report No. 21 of 2020 (SBM-Urban) | Complaints closed without adequate verification | Core NagarAudit use case |
| BMC Budget Documents + media reports | Repeated pothole failures, contractor accountability gaps, road-digging conflicts | Direct problem NagarAudit addresses |
| DARPG Annual Reports | High pendency rates in CPGRAMS, quality of resolution not monitored | Grievance management gaps |
| 15th Finance Commission | Tied grants require ULBs to publish audited accounts and demonstrate service delivery improvement | Creates institutional demand for audit platforms |
| NITI Aayog #AIForAll Strategy | Smart cities/infrastructure explicitly listed as AI priority sector | Policy alignment |
| Maharashtra Municipal Corporations Act, 1949 | Legal framework for PMC/PCMC operations, Municipal Commissioner powers | Governance context |
| PMC Standing Committee Minutes | Road repair expenditure discussions, contractor performance concerns | Validates problem for Pune specifically |

---

## 4. Existing Platforms and Competitor Gap Analysis

### 4.1 Platforms Examined

| Platform | Type | AI Capabilities | Infrastructure Audit | Cross-Dept Coordination | Repair Verification |
|---|---|---|---|---|---|
| CPGRAMS | National grievance portal | None | None | None | None |
| Swachhata App | Sanitation complaints | Minimal | None | None | None |
| DIGIT/UPYOG | Municipal services platform | None | None | None | None |
| PMC Portal | Pune citizen services | None | None | None | None |
| BMC Portal | Mumbai citizen services | None | None | None | None |
| Smart Cities ICCC | Real-time operations | Basic (traffic/CCTV) | None | None | None |
| UMANG | Service aggregator | Chatbot only | None | None | None |
| FixMyStreet (UK) | Citizen reporting | Minimal | None | None | None |
| SeeClickFix (US) | Municipal workflow | Auto-categorization | None | None | None |

### 4.2 Critical Gaps No Platform Addresses

1. **AI-powered work completion verification** — No platform uses vision AI to verify before/after repair photos
2. **Cross-department infrastructure conflict detection** — No platform detects when excavation conflicts with recent road work
3. **Contractor warranty/DLP tracking** — No geospatially-indexed warranty records with violation flagging
4. **Recurring failure pattern detection** — No platform connects repeated complaints at the same location
5. **AI-generated bilingual audit reports** — No platform generates structured audit findings in English + Marathi
6. **Evidence integrity verification** — No platform checks if uploaded repair photos actually match the reported location

### 4.3 Positioning

**NagarAudit AI is a COMPLEMENT, not a competitor.** It does NOT replace complaint registration (DIGIT/municipal portals already do that). It adds an intelligence and audit layer that makes existing systems smarter.

**Key framing:** "NagarAudit AI doesn't replace your complaint system — it makes your complaint system accountable."

---

## 5. Recommended Product Direction

### Primary Focus: Municipal Infrastructure Intelligence Platform

**Target users:** Municipal officers, department heads, audit staff, and infrastructure engineers — NOT primarily citizens.

**Core capability:** Cross-reference infrastructure data (repairs, permits, complaints, warranties, photos) using AI to surface conflicts, verify work quality, detect patterns, and generate audit reports.

### Six Product Modules

| # | Module | Description | Priority |
|---|---|---|---|
| M1 | **Infrastructure Conflict Detector** | Detect excavation-vs-repair conflicts, warranty violations, overlapping permits | MVP |
| M2 | **AI Repair Verification** | Compare before/after photos using Gemini to flag incomplete or suspicious repairs | MVP |
| M3 | **Recurring Failure Analyzer** | Connect repeated complaints at the same location with repair history | MVP |
| M4 | **Bilingual Audit Report Generator** | Generate structured audit summaries in English and Marathi | MVP |
| M5 | **Contractor Performance Intelligence** | Evidence-based contractor scoring from repair history, repeat failures, delays | MVP |
| M6 | **Municipal Audit Copilot** | Natural-language querying of infrastructure records | Phase 2 |

---

## 6. Unique Features and Innovation Opportunities

### 6.1 Infrastructure Conflict Detector (Core Innovation)

When a new excavation permit or work order is submitted, the system:
1. Geocodes the location
2. Searches for all previous work within a configurable radius (default 50m)
3. Checks if any nearby road is under warranty/DLP
4. Checks if any nearby road was resurfaced within the last N months
5. Checks for other pending permits at overlapping locations
6. Generates a conflict report with severity (HIGH/MEDIUM/LOW)
7. Recommends coordination actions

This is the **"call before you dig" system that India doesn't have.**

### 6.2 AI Repair Verification

Gemini analyzes before/after photographs:
- Identifies visible remaining damage (potholes, cracks, uneven surfaces)
- Checks if repair area matches complaint location
- Detects photo quality issues (blurry, wrong angle, insufficient coverage)
- Flags mismatched GPS coordinates between complaint and completion photos
- Generates structured findings with confidence scores
- Routes to human officer for final approval/rejection

**What AI CAN reliably detect:** Visible surface damage, gross incompleteness, photo quality issues, location mismatches
**What AI CANNOT reliably detect:** Subsurface work quality, material specifications, structural integrity — these require physical inspection

### 6.3 Recurring Failure Analyzer

For any location with 3+ complaints or 2+ repairs within 12 months:
- Builds a timeline of all infrastructure events
- Identifies the pattern (same failure type? same contractor? drainage-related?)
- Checks if previous repairs were under warranty
- Calculates total expenditure on repeated repairs
- Recommends: re-repair, deeper technical inspection, or root-cause investigation

### 6.4 Contractor Performance Intelligence

Builds contractor profiles from:
- Number of works completed
- Average delay (planned vs actual completion)
- Repeat repair rate (repairs that fail within warranty)
- AI quality flag rate (percentage of work flagged by Gemini)
- SLA compliance rate
- Warranty claims against their work

**Important:** The system does NOT label contractors as "fraudulent." It presents factual performance metrics and flags patterns for human review.

### 6.5 Bilingual Audit Reports

Gemini generates structured reports in English and Marathi covering:
- Complaint summary and resolution timeline
- Inspection findings with photo evidence
- Conflict analysis results
- Contractor performance summary
- SLA compliance status
- Recommended actions

### 6.6 Municipal Audit Copilot (Phase 2)

Natural-language interface for municipal officers:
- "Which roads in Kothrud ward have warranty expiring this month?"
- "Show me all complaints on Karve Road in the last 6 months"
- "Which contractors have the highest repeat-repair rate?"
- "Are there any excavation permits conflicting with recent road work?"

Uses Gemini function calling to query Firestore and generate answers with supporting data.

---

## 7. Detailed Functional Requirements

### 7.1 Complaint Management

| ID | Requirement | Priority |
|---|---|---|
| FR-C01 | Register infrastructure complaint with category, description, location, photos | MVP |
| FR-C02 | Auto-geocode complaint location using Google Maps | MVP |
| FR-C03 | AI-classify complaint category and priority using Gemini | MVP |
| FR-C04 | Detect potential duplicate complaints within 100m radius and same category | MVP |
| FR-C05 | Assign complaint to appropriate department based on category | MVP |
| FR-C06 | Track complaint status: OPEN → ASSIGNED → IN_PROGRESS → WORK_COMPLETED → VERIFIED → CLOSED | MVP |
| FR-C07 | Calculate and enforce SLA deadlines per category | MVP |
| FR-C08 | Escalate overdue complaints automatically | MVP |

### 7.2 Work Order Management

| ID | Requirement | Priority |
|---|---|---|
| FR-W01 | Create work order linked to complaint(s) | MVP |
| FR-W02 | Record contractor assignment, planned dates, cost | MVP |
| FR-W03 | Upload before/after photos with GPS and timestamp | MVP |
| FR-W04 | AI-verify completion photos using Gemini | MVP |
| FR-W05 | Calculate and store warranty/DLP period | MVP |
| FR-W06 | Track work status through lifecycle | MVP |
| FR-W07 | Link work orders to excavation permits | MVP |

### 7.3 Excavation Permit Management

| ID | Requirement | Priority |
|---|---|---|
| FR-E01 | Submit excavation permit request with location, purpose, dates | MVP |
| FR-E02 | Auto-detect conflicts with nearby recent works and active warranties | MVP |
| FR-E03 | Generate conflict report with severity assessment | MVP |
| FR-E04 | Route high-severity conflicts for officer review | MVP |
| FR-E05 | Track permit status: SUBMITTED → CONFLICT_CHECK → APPROVED/REJECTED | MVP |

### 7.4 Dashboard and Analytics

| ID | Requirement | Priority |
|---|---|---|
| FR-D01 | Municipal dashboard with KPI tiles | MVP |
| FR-D02 | Map view showing complaints, works, permits, conflicts | MVP |
| FR-D03 | Department-wise complaint and workload breakdown | MVP |
| FR-D04 | Contractor performance ranking table | MVP |
| FR-D05 | SLA compliance overview | MVP |
| FR-D06 | Recurring failure hotspot map | MVP |
| FR-D07 | Warranty expiration timeline | Phase 2 |

### 7.5 Audit Reports

| ID | Requirement | Priority |
|---|---|---|
| FR-A01 | Generate per-complaint audit report (English) | MVP |
| FR-A02 | Generate per-complaint audit report (Marathi) | MVP |
| FR-A03 | Generate contractor performance report | MVP |
| FR-A04 | Generate conflict analysis report | MVP |
| FR-A05 | Export reports as PDF | Phase 2 |

---

## 8. User Roles and User Journeys

### 8.1 User Roles

| Role | Description | Access |
|---|---|---|
| **Municipal Administrator** | Commissioner/Deputy Commissioner level. Full platform access. | All modules, all wards, all data, settings |
| **Department Officer** | Executive Engineer, Asst Engineer level. Manages department's complaints and works. | Own department's complaints, work orders, permits, reports |
| **Road Inspector** | Junior Engineer or field inspector. Conducts physical inspections, uploads evidence. | Assigned work orders, photo upload, inspection forms |
| **Contractor** | Registered contractor. Views assigned works, uploads completion evidence. | Own assigned works, photo upload, completion submission |
| **Citizen** | Public user. Submits complaints, tracks status. | Complaint submission, own complaint tracking |

### 8.2 Key User Journeys

**Journey 1: Citizen submits a pothole complaint**
1. Citizen opens NagarAudit AI web app
2. Selects "Report Infrastructure Issue"
3. Chooses category: Road → Pothole
4. Takes/uploads photo, confirms GPS location on map
5. Adds description
6. System auto-classifies priority using Gemini
7. System checks for duplicates within 100m
8. If duplicate found: links to existing complaint, notifies citizen
9. If new: creates complaint, assigns to Road Department, sets SLA
10. Citizen receives complaint ID and tracking link

**Journey 2: AI verifies contractor's repair completion**
1. Contractor completes pothole repair
2. Contractor uploads "after" photos via app
3. System retrieves original complaint photos (before)
4. System sends before + after photos to Gemini with structured prompt
5. Gemini returns: damage_still_visible (bool), repair_quality (1-5), evidence_quality (1-5), findings (list), confidence (0-1)
6. If confidence < 0.7 OR damage_still_visible: flags for officer review
7. If good: routes to officer for approval
8. Officer reviews AI findings + photos, approves or rejects
9. If rejected: work order returns to contractor with feedback
10. If approved: complaint moves to VERIFIED, then CLOSED

**Journey 3: Excavation conflict detection**
1. Water Department submits excavation permit for Karve Road
2. System geocodes the location
3. System queries all work orders within 50m in last 36 months
4. Finds: Road resurfacing completed 3 months ago, warranty active for 9 more months
5. System flags HIGH severity conflict
6. Generates conflict report: "Karve Road resurfaced May 2024 by Sahyadri Infrastructure. Warranty active until May 2025. Proposed excavation would void warranty. Estimated wasted expenditure: Rs 18.5 lakh."
7. Report sent to Road Department officer and Water Department officer
8. Officers coordinate: either delay excavation, modify route, or accept warranty void with documentation
9. Decision logged in audit trail

**Journey 4: Recurring failure detection**
1. System runs periodic analysis (or on-demand)
2. Identifies Karve Road near Deccan Gymkhana has 5 complaints in 6 months
3. Builds timeline: complaint → repair → complaint → repair → complaint
4. Notes same contractor did both repairs
5. Notes total expenditure: Rs 32 lakh on repeated repairs
6. Generates insight: "Recurring pothole formation at this location suggests underlying cause (possibly drainage issue or sub-base failure). Same contractor (Sahyadri Infrastructure) repaired twice — repeat-repair rate at this location is 100%. Recommend: independent technical inspection before next repair."
7. Routes to department head for action

---

## 9. Google Technology and Gemini Architecture

### 9.1 Technology Stack

| Layer | Technology | Specific Version/Product | MVP Essential |
|---|---|---|---|
| Frontend | React | React 18+ with Vite | YES |
| Backend | Python + FastAPI | Python 3.11+, FastAPI 0.100+ | YES |
| AI Engine | Google Gemini API | `gemini-2.5-flash` (free tier) | YES |
| AI Fallback | Google Gemini API | `gemini-2.0-flash` | Nice-to-have |
| Database | Firebase Firestore | Spark (free) plan | YES |
| Auth | Firebase Authentication | Email/password + Google sign-in | YES |
| Image Storage | Google Cloud Storage | Standard, asia-south1 | YES |
| Maps | Google Maps Platform | Maps JavaScript API ($200/mo credit) | YES |
| Deployment | Google Cloud Run | asia-south1 (Mumbai) region | YES |
| Secrets | Environment variables (MVP) / Secret Manager (prod) | — | MVP: env vars |

### 9.2 Gemini Integration Details

**Primary model: `gemini-2.5-flash`**
- Free tier available with rate limits
- Multimodal: text + image natively
- Structured JSON output via schema definition
- Function calling for Audit Copilot
- 1M token context window
- Supports Marathi language generation

**SDK: `google-genai` Python package**

**Usage by feature:**

| Feature | Gemini Task | Input | Output Schema |
|---|---|---|---|
| Complaint Classification | Text classification | Complaint text + photo | `{category, subcategory, priority, confidence}` |
| Duplicate Detection | Similarity analysis | New complaint + nearby complaints | `{is_duplicate, duplicate_of, similarity_score, reasoning}` |
| Repair Verification | Image comparison | Before photo + after photo + complaint context | `{damage_still_visible, repair_quality, evidence_quality, findings[], confidence}` |
| Conflict Detection Reasoning | Structured reasoning | Permit details + nearby work records | `{conflicts[], severity, recommendation, explanation}` |
| Audit Report Generation | Text generation | Complaint data + findings + photos | `{summary_en, summary_mr, findings[], recommendations[]}` |
| Audit Copilot (Phase 2) | Function calling + text | Natural language query | `{answer, supporting_data[], source_records[]}` |

### 9.3 Why Each Google Service Is Needed

**Gemini API** — Core intelligence engine. No other Google service provides multimodal image analysis + structured reasoning + multilingual generation in one API.

**Firestore** — Document database with real-time listeners (dashboard updates without polling), built-in security rules (department-level access control), and generous free tier. NoSQL fits flexible civic data schemas better than relational for a prototype.

**Firebase Auth** — User authentication with custom claims for RBAC. Free tier supports email/password, Google sign-in, and phone auth (10k SMS/month free — useful for Indian users).

**Cloud Storage** — Secure image storage with signed URLs for time-limited access. Integrates with Gemini via the Files API.

**Maps JavaScript API** — Interactive maps for complaint locations, infrastructure hotspots, excavation conflicts. $200/month free credit covers ~28,000 map loads.

**Cloud Run** — Serverless deployment of FastAPI backend. Auto-scales to zero when idle (cost-effective). Free tier: 2M requests/month, 50 vCPU-hours.

### 9.4 Services NOT Needed for MVP

| Service | Why Skipped | When to Add |
|---|---|---|
| BigQuery | Firestore handles MVP query needs | Phase 2 for historical analytics |
| Cloud Scheduler | Manual triggers for MVP | Phase 2 for SLA cron jobs |
| Pub/Sub | Synchronous API calls simpler for MVP | Phase 3 for event-driven pipelines |
| Cloud Vision API | Gemini handles image analysis natively | Never — Gemini supersedes it |
| Secret Manager | Env vars sufficient for hackathon | Production deployment |

### 9.5 Cost Estimate

**Hackathon: $0** — All services within free tiers.

**Production (~1,000 daily users):**
- Gemini API: ~$50–150/month
- Firestore: ~$25–75/month
- Cloud Storage: ~$5–20/month
- Maps: Covered by $200 credit
- Cloud Run: ~$10–30/month
- **Total: ~$90–275/month**

---

## 10. Data Sources and Data Availability

### 10.1 Available Public Data

| Source | Data Available | Format | Usable for MVP |
|---|---|---|---|
| OpenStreetMap | Pune road network, building footprints | GeoJSON via Overpass API | YES — map base layer |
| DIGIT/UPYOG (open source) | PGR complaint data model, API schemas | GitHub source code | YES — schema reference |
| DataMeet GitHub | PMC ward names and numbers | CSV | YES — reference data |
| PMC GIS Portal | Ward boundaries, road network (view-only) | ArcGIS layers | PARTIAL — visual reference |
| IUDX (iudx.org.in) | IoT sensor data (weather, air quality) | JSON API | Phase 2 |
| data.gov.in | Aggregate urban statistics | CSV, API | LOW — too aggregate |

### 10.2 Data NOT Publicly Available

All core operational data must be **synthetic** for the hackathon:
- Road repair records
- Excavation permits
- Contractor records
- Citizen complaint details
- Infrastructure photographs
- Warranty/DLP records
- Drainage maintenance records

### 10.3 Synthetic Data Specifications

**Volume for hackathon demo:**

| Data Type | Records | Purpose |
|---|---|---|
| Complaints | 150–200 | Show patterns, duplicates, clusters |
| Road repair work orders | 80–100 | Conflicts and history per road |
| Excavation permits | 40–50 | Overlap with repair locations |
| Contractors | 15–20 | Performance variance |
| Drainage/flooding incidents | 30–40 | Multiple per flood-prone location |
| SLA definitions | 15 categories | Cover complaint types |
| Wards | 15 | All PMC administrative wards |
| Road reference data | 50+ roads | Major Pune roads with coordinates |
| Photo pairs | 15–20 pairs | Before/after for repair verification |

**Pune-specific reference data for realistic synthetic records:**

PMC Administrative Wards: Aundh-Baner, Kothrud-Bavdhan, Warje-Karvenagar, Dhankawadi-Sahakarnagar, Hadapsar-Mundhwa, Kondhwa-Yewalewadi, Bibwewadi, Kasba-Vishrambaug Wada, Shivajinagar-Ghole Road, Nagar Road-Wadgaon Sheri, Dhanori-Lohegaon, Yerawada-Kalas, Kharadi-Chandannagar, Wanowrie-Ramtekdi, Sinhagad Road

Major Pune Roads: FC Road, JM Road, Laxmi Road, MG Road, Tilak Road, Karve Road, Senapati Bapat Road, Baner Road, Pashan Road, University Road, Sinhagad Road, Satara Road, Solapur Road, Pune-Nagar Road, DP Road, Paud Road, Law College Road, NIBM Road, Kondhwa Road, Hadapsar Road

Flood-Prone Areas: Sinhagad Road (Ambil Odha basin), Bibwewadi, Hadapsar, Kharadi, Yerawada, Dhanori, Baner-Pashan Link Road underpass

PMC Departments (English / Marathi):
- Road Department / रस्ते विभाग
- Water Supply Department / पाणी पुरवठा विभाग
- Drainage Department / निचरा विभाग
- Electrical Department / विद्युत विभाग
- Solid Waste Management / घनकचरा व्यवस्थापन

---

## 11. Database Schema

### Firestore Collections

#### `complaints`
```json
{
  "complaint_id": "PMC-GR-2024-00847",
  "category": "ROAD_POTHOLE",
  "subcategory": "MAJOR_POTHOLE",
  "description": "Large pothole on Karve Road near Deccan Gymkhana",
  "priority": "HIGH",
  "status": "ASSIGNED",
  "location": {
    "lat": 18.5134,
    "lng": 73.8407,
    "address": "Karve Road, near Deccan Gymkhana, Pune 411004",
    "road_name": "Karve Road",
    "ward": "Kothrud-Bavdhan",
    "geohash": "tep3ybk"
  },
  "citizen": {
    "uid": "user_abc123",
    "name": "Ramesh Kulkarni",
    "phone": "+919823XXXXXX"
  },
  "photos": ["gs://nagaraudit-photos/complaints/PMC-GR-2024-00847/img1.jpg"],
  "assigned_department": "ROAD_DEPT",
  "assigned_officer_uid": "officer_xyz",
  "sla_deadline": "2024-07-22T23:59:59+05:30",
  "is_duplicate": false,
  "duplicate_of": null,
  "related_complaints": ["PMC-GR-2024-00512"],
  "related_work_ids": ["PMC-RW-2024-00156"],
  "ai_classification": {
    "category": "ROAD_POTHOLE",
    "priority": "HIGH",
    "confidence": 0.92
  },
  "created_at": "2024-07-15T09:30:00+05:30",
  "updated_at": "2024-07-15T10:15:00+05:30"
}
```

#### `work_orders`
```json
{
  "work_id": "PMC-RW-2024-00156",
  "type": "ROAD_RESURFACING",
  "road_name": "Karve Road",
  "location": {
    "lat": 18.5134,
    "lng": 73.8407,
    "from_landmark": "Deccan Gymkhana",
    "to_landmark": "Garware Bridge",
    "length_meters": 450,
    "ward": "Kothrud-Bavdhan",
    "geohash": "tep3ybk"
  },
  "contractor_id": "CONT-PMC-2023-087",
  "contractor_name": "Sahyadri Infrastructure Pvt. Ltd.",
  "sanctioned_amount": 1850000,
  "dates": {
    "work_order_date": "2024-04-10",
    "planned_start": "2024-04-15",
    "actual_start": "2024-04-18",
    "planned_completion": "2024-05-15",
    "actual_completion": "2024-05-20",
    "warranty_start": "2024-05-20",
    "warranty_end": "2025-05-20",
    "dlp_months": 12
  },
  "status": "COMPLETED",
  "before_photos": ["gs://nagaraudit-photos/works/PMC-RW-2024-00156/before_1.jpg"],
  "after_photos": ["gs://nagaraudit-photos/works/PMC-RW-2024-00156/after_1.jpg"],
  "ai_verification": {
    "status": "FLAGGED",
    "damage_still_visible": true,
    "repair_quality": 3,
    "evidence_quality": 4,
    "findings": ["Visible patch inconsistency", "Road marking not restored"],
    "confidence": 0.78,
    "verified_at": "2024-05-22T14:30:00+05:30"
  },
  "officer_review": {
    "status": "PENDING",
    "reviewed_by": null,
    "reviewed_at": null,
    "decision": null,
    "remarks": null
  },
  "related_complaint_ids": ["PMC-GR-2024-00234"],
  "created_at": "2024-04-10T10:00:00+05:30",
  "updated_at": "2024-05-22T14:30:00+05:30"
}
```

#### `excavation_permits`
```json
{
  "permit_id": "PMC-EXC-2024-00432",
  "requesting_department": "WATER_SUPPLY",
  "purpose": "Water pipeline repair - 300mm main line leak",
  "road_name": "Karve Road",
  "location": {
    "lat": 18.5138,
    "lng": 73.8412,
    "from_landmark": "Deccan Corner",
    "to_landmark": "SNDT Junction",
    "length_meters": 25,
    "width_meters": 2.5,
    "ward": "Kothrud-Bavdhan",
    "geohash": "tep3ybk"
  },
  "dates": {
    "application_date": "2024-08-05",
    "planned_start": "2024-08-10",
    "planned_end": "2024-08-15",
    "restoration_deadline": "2024-08-20"
  },
  "status": "CONFLICT_DETECTED",
  "conflicts": [
    {
      "type": "WARRANTY_CONFLICT",
      "conflicting_work_id": "PMC-RW-2024-00156",
      "severity": "HIGH",
      "description": "Road resurfaced 2024-05-20, warranty active until 2025-05-20",
      "wasted_expenditure_estimate": 1850000
    }
  ],
  "ai_analysis": {
    "summary": "High-severity conflict detected. Excavation would void active warranty on recently resurfaced road.",
    "recommendation": "Coordinate with Road Department. Consider trenchless pipeline repair or delay until warranty expires.",
    "analyzed_at": "2024-08-05T11:00:00+05:30"
  },
  "officer_decision": null,
  "created_at": "2024-08-05T10:30:00+05:30"
}
```

#### `contractors`
```json
{
  "contractor_id": "CONT-PMC-2023-087",
  "name": "Sahyadri Infrastructure Pvt. Ltd.",
  "registration_no": "PMC/RC/2023/087",
  "category": "CLASS_A",
  "specialization": ["ROAD_CONSTRUCTION", "ROAD_RESURFACING"],
  "contact_phone": "+919890XXXXXX",
  "performance": {
    "total_works": 23,
    "completed": 19,
    "in_progress": 3,
    "delayed": 1,
    "total_value": 45800000,
    "avg_delay_days": 8.2,
    "warranty_claims": 4,
    "repeat_repair_rate": 0.21,
    "sla_compliance_rate": 0.82,
    "ai_flag_rate": 0.15,
    "overall_score": 72.5
  },
  "active_warranties": [
    {
      "work_id": "PMC-RW-2024-00156",
      "road": "Karve Road",
      "warranty_end": "2025-05-20"
    }
  ]
}
```

#### `flooding_incidents`
```json
{
  "incident_id": "PMC-FLD-2024-00067",
  "type": "WATERLOGGING",
  "severity": "HIGH",
  "location": {
    "lat": 18.4830,
    "lng": 73.8550,
    "address": "Sinhagad Road near Anand Nagar",
    "road_name": "Sinhagad Road",
    "ward": "Sinhagad Road",
    "geohash": "tep3xxx"
  },
  "date": "2024-07-20",
  "water_depth_cm": 45,
  "cause": "BLOCKED_STORMWATER_DRAIN",
  "related_drain_id": "SD-SINHAGAD-012",
  "photos": ["gs://nagaraudit-photos/floods/PMC-FLD-2024-00067/img1.jpg"],
  "related_complaints": ["PMC-GR-2024-01234"],
  "previous_incidents_at_location": 3,
  "last_drain_cleaning": "2024-05-10"
}
```

#### `users`
```json
{
  "uid": "firebase_auth_uid",
  "name": "Priya Deshmukh",
  "email": "priya.deshmukh@pmc.gov.in",
  "phone": "+919822XXXXXX",
  "role": "DEPARTMENT_OFFICER",
  "department": "ROAD_DEPT",
  "ward": "Kothrud-Bavdhan",
  "designation": "Executive Engineer",
  "created_at": "2024-01-15T10:00:00+05:30"
}
```

#### `audit_reports`
```json
{
  "report_id": "RPT-2024-00089",
  "type": "REPAIR_VERIFICATION",
  "related_work_id": "PMC-RW-2024-00156",
  "related_complaint_ids": ["PMC-GR-2024-00234"],
  "summary_en": "Repair verification for pothole work on Karve Road...",
  "summary_mr": "कर्वे रस्त्यावरील खड्डा दुरुस्तीचे सत्यापन...",
  "findings": [
    {"finding": "Patch inconsistency visible", "severity": "MEDIUM"},
    {"finding": "Road markings not restored", "severity": "LOW"}
  ],
  "recommendations": [
    "Contractor should re-do road marking",
    "Schedule follow-up inspection in 30 days"
  ],
  "generated_at": "2024-05-22T15:00:00+05:30",
  "generated_by": "GEMINI_AI",
  "reviewed_by": "officer_xyz",
  "review_status": "APPROVED"
}
```

#### `sla_config` (reference collection)
```json
{
  "category": "ROAD_POTHOLE",
  "subcategories": {
    "MAJOR_POTHOLE": {
      "max_resolution_days": 7,
      "escalation_1_days": 3,
      "escalation_1_role": "ASSISTANT_ENGINEER",
      "escalation_2_days": 5,
      "escalation_2_role": "EXECUTIVE_ENGINEER",
      "escalation_3_days": 7,
      "escalation_3_role": "SUPERINTENDENT_ENGINEER"
    },
    "MINOR_POTHOLE": {
      "max_resolution_days": 15,
      "escalation_1_days": 7,
      "escalation_1_role": "JUNIOR_ENGINEER",
      "escalation_2_days": 10,
      "escalation_2_role": "ASSISTANT_ENGINEER"
    }
  }
}
```

### Firestore Indexes Required

| Collection | Fields | Type |
|---|---|---|
| complaints | status, assigned_department, created_at | Composite |
| complaints | location.ward, status | Composite |
| complaints | location.geohash, category | Composite |
| work_orders | location.geohash, dates.warranty_end | Composite |
| work_orders | contractor_id, status | Composite |
| excavation_permits | status, location.geohash | Composite |
| complaints | sla_deadline, status | Composite |

### Geohash Strategy

Use geohashes for proximity queries (Firestore doesn't support native geo-queries):
- Store a geohash field (precision 7 = ~150m x150m) on all location-bearing documents
- For conflict detection: query work_orders where geohash starts with the same prefix (precision 5 = ~5km x5km) then filter by distance in application code
- Library: use `geofire-common` or Python `pygeohash`

---

## 12. Backend API Specification

### Base URL: `/api/v1`

### Authentication
All endpoints except `/auth/*` require a Firebase ID token in the `Authorization: Bearer <token>` header.

### Endpoints

#### Auth
| Method | URL | Purpose | Auth |
|---|---|---|---|
| POST | `/auth/register` | Register new user | None |
| POST | `/auth/login` | Exchange Firebase token for session | None |
| GET | `/auth/me` | Get current user profile | Required |

#### Complaints
| Method | URL | Purpose | Auth | Roles |
|---|---|---|---|---|
| POST | `/complaints` | Create new complaint | Required | Citizen, Officer, Admin |
| GET | `/complaints` | List complaints (filtered) | Required | Officer, Admin |
| GET | `/complaints/{id}` | Get complaint detail | Required | All (own or officer) |
| PATCH | `/complaints/{id}` | Update complaint status | Required | Officer, Admin |
| POST | `/complaints/{id}/photos` | Upload complaint photo | Required | Citizen, Officer |
| GET | `/complaints/duplicates` | Check for nearby duplicates | Required | All |
| GET | `/complaints/overdue` | List SLA-breached complaints | Required | Officer, Admin |
| GET | `/complaints/recurring` | Get recurring failure locations | Required | Officer, Admin |

**POST `/complaints` — Request:**
```json
{
  "category": "ROAD_POTHOLE",
  "subcategory": "MAJOR_POTHOLE",
  "description": "Large pothole on Karve Road",
  "location": {
    "lat": 18.5134,
    "lng": 73.8407,
    "address": "Karve Road, near Deccan Gymkhana"
  },
  "photo_urls": ["gs://nagaraudit-photos/complaints/temp/img1.jpg"]
}
```

**POST `/complaints` — Response:**
```json
{
  "complaint_id": "PMC-GR-2024-00847",
  "status": "OPEN",
  "assigned_department": "ROAD_DEPT",
  "sla_deadline": "2024-07-22T23:59:59+05:30",
  "ai_classification": {
    "category": "ROAD_POTHOLE",
    "priority": "HIGH",
    "confidence": 0.92
  },
  "duplicate_check": {
    "is_duplicate": false,
    "similar_complaints": []
  }
}
```

#### Work Orders
| Method | URL | Purpose | Auth | Roles |
|---|---|---|---|---|
| POST | `/work-orders` | Create work order | Required | Officer, Admin |
| GET | `/work-orders` | List work orders (filtered) | Required | Officer, Admin, Contractor |
| GET | `/work-orders/{id}` | Get work order detail | Required | Officer, Admin, Contractor |
| PATCH | `/work-orders/{id}` | Update work order | Required | Officer, Admin |
| POST | `/work-orders/{id}/completion` | Submit completion evidence | Required | Contractor, Officer |
| POST | `/work-orders/{id}/verify` | Trigger AI verification | Required | Officer, Admin |
| POST | `/work-orders/{id}/review` | Officer approves/rejects | Required | Officer, Admin |

**POST `/work-orders/{id}/completion` — Request:**
```json
{
  "after_photo_urls": [
    "gs://nagaraudit-photos/works/PMC-RW-2024-00156/after_1.jpg",
    "gs://nagaraudit-photos/works/PMC-RW-2024-00156/after_2.jpg"
  ],
  "completion_date": "2024-05-20",
  "remarks": "Pothole repaired with hot-mix asphalt"
}
```

**POST `/work-orders/{id}/verify` — Response:**
```json
{
  "verification_status": "FLAGGED",
  "damage_still_visible": true,
  "repair_quality": 3,
  "evidence_quality": 4,
  "findings": [
    "Visible patch inconsistency in after photo — edges not properly sealed",
    "Road marking not restored at repair location"
  ],
  "confidence": 0.78,
  "recommendation": "OFFICER_REVIEW_REQUIRED"
}
```

#### Excavation Permits
| Method | URL | Purpose | Auth | Roles |
|---|---|---|---|---|
| POST | `/permits/excavation` | Submit permit request | Required | Officer, Admin |
| GET | `/permits/excavation` | List permits (filtered) | Required | Officer, Admin |
| GET | `/permits/excavation/{id}` | Get permit detail | Required | Officer, Admin |
| POST | `/permits/excavation/{id}/conflict-check` | Run conflict detection | Required | Officer, Admin |
| PATCH | `/permits/excavation/{id}` | Approve/reject permit | Required | Officer, Admin |

**POST `/permits/excavation/{id}/conflict-check` — Response:**
```json
{
  "conflicts": [
    {
      "type": "WARRANTY_CONFLICT",
      "severity": "HIGH",
      "conflicting_work_id": "PMC-RW-2024-00156",
      "road_name": "Karve Road",
      "work_type": "ROAD_RESURFACING",
      "completed": "2024-05-20",
      "warranty_end": "2025-05-20",
      "contractor": "Sahyadri Infrastructure Pvt. Ltd.",
      "wasted_expenditure": 1850000,
      "description": "Road resurfaced 3 months ago. Warranty active for 9 more months."
    }
  ],
  "ai_analysis": {
    "summary": "High-severity warranty conflict. Excavation would void Rs 18.5 lakh road resurfacing warranty.",
    "recommendation": "Coordinate with Road Dept. Consider trenchless repair or reschedule.",
    "confidence": 0.95
  },
  "nearby_works_count": 3,
  "nearby_pending_permits": 1
}
```

#### Dashboard
| Method | URL | Purpose | Auth | Roles |
|---|---|---|---|---|
| GET | `/dashboard/stats` | KPI summary tiles | Required | Officer, Admin |
| GET | `/dashboard/map-data` | Complaint/work/permit locations for map | Required | Officer, Admin |
| GET | `/dashboard/department-workload` | Per-department complaint counts | Required | Officer, Admin |
| GET | `/dashboard/sla-overview` | SLA compliance summary | Required | Officer, Admin |
| GET | `/dashboard/contractor-ranking` | Contractor performance table | Required | Officer, Admin |
| GET | `/dashboard/hotspots` | Recurring failure hotspots | Required | Officer, Admin |

**GET `/dashboard/stats` — Response:**
```json
{
  "total_complaints": 1247,
  "open_complaints": 342,
  "overdue_complaints": 67,
  "complaints_resolved_this_month": 189,
  "active_work_orders": 45,
  "ai_flagged_repairs": 12,
  "active_conflicts": 8,
  "warranties_expiring_30d": 15,
  "recurring_failure_locations": 23,
  "avg_resolution_days": 11.3,
  "sla_compliance_rate": 0.78
}
```

#### Contractors
| Method | URL | Purpose | Auth | Roles |
|---|---|---|---|---|
| GET | `/contractors` | List contractors with performance | Required | Officer, Admin |
| GET | `/contractors/{id}` | Contractor detail + history | Required | Officer, Admin |
| GET | `/contractors/{id}/works` | Contractor's work orders | Required | Officer, Admin, Contractor |

#### Reports
| Method | URL | Purpose | Auth | Roles |
|---|---|---|---|---|
| POST | `/reports/generate` | Generate audit report | Required | Officer, Admin |
| GET | `/reports/{id}` | Get report | Required | Officer, Admin |
| GET | `/reports` | List reports | Required | Officer, Admin |

**POST `/reports/generate` — Request:**
```json
{
  "type": "REPAIR_VERIFICATION",
  "work_order_id": "PMC-RW-2024-00156",
  "language": "both"
}
```

#### Photos
| Method | URL | Purpose | Auth | Roles |
|---|---|---|---|---|
| POST | `/photos/upload-url` | Get signed upload URL for GCS | Required | All |
| GET | `/photos/{id}/view-url` | Get signed view URL | Required | All (authorized) |

---

## 13. AI Workflows and Decision Logic

### 13.1 Decision Framework

| Decision Type | Method | Human Required |
|---|---|---|
| Complaint categorization | Gemini AI | No (auto-assign, officer can override) |
| Priority assignment | Gemini AI + rules | No (auto, officer can override) |
| Duplicate detection | Geohash proximity + Gemini similarity | No (auto-link, officer can unlink) |
| Department routing | Rule-based (category → department map) | No |
| SLA deadline calculation | Deterministic (category → SLA config) | No |
| SLA escalation | Deterministic (deadline comparison) | No |
| Repair quality assessment | Gemini AI (image analysis) | YES — AI flags, officer decides |
| Permit conflict detection | Geospatial query + date comparison | YES — system flags, officer decides |
| Conflict severity | Deterministic rules + Gemini reasoning | YES — officer reviews |
| Contractor score | Deterministic (weighted formula) | No (factual metrics) |
| Recurring failure detection | Geospatial + temporal query | YES — officer reviews recommendations |
| Audit report generation | Gemini AI | YES — officer reviews before publication |
| Payment approval | NOT IN SCOPE | Always human |
| Fraud determination | NOT IN SCOPE | Always human |
| Permit approval/rejection | NOT IN SCOPE for AI | Always human |

### 13.2 Repair Verification Pipeline

```
1. Contractor uploads after-photos via POST /work-orders/{id}/completion
2. Backend validates:
   - Photos exist and are valid images
   - GPS metadata present (extract from EXIF)
   - GPS is within 200m of work order location
   - Timestamp is after work start date
3. Backend retrieves before-photos from complaint
4. Backend sends to Gemini:
   - System prompt: structured repair verification instructions
   - Input: before photo(s) + after photo(s) + work order context (type, location, description)
   - Output schema: RepairVerificationResult (structured JSON)
5. Gemini returns structured result
6. Backend applies rules:
   - IF damage_still_visible == true → status = FLAGGED
   - IF repair_quality < 3 → status = FLAGGED
   - IF evidence_quality < 3 → status = FLAGGED
   - IF confidence < 0.6 → status = NEEDS_MANUAL_REVIEW
   - ELSE → status = AI_APPROVED (still needs officer confirmation)
7. Result stored in work_orders.ai_verification
8. Notification sent to assigned officer
9. Officer reviews: APPROVE or REJECT with remarks
```

### 13.3 Gemini Prompt Templates

**Repair Verification Prompt:**
```
You are a municipal infrastructure inspection assistant for Pune Municipal Corporation.

Analyze the before and after photographs of a road repair work.

Work details:
- Type: {work_type}
- Road: {road_name}
- Description: {description}

Before photos show the original infrastructure damage.
After photos show the contractor's completed repair.

Analyze and return a JSON response with:
1. damage_still_visible: boolean — Is the original damage (pothole, crack, etc.) still visible in the after photos?
2. repair_quality: integer 1-5 — Overall repair quality (1=very poor, 5=excellent)
3. evidence_quality: integer 1-5 — Quality of photographic evidence (1=unusable, 5=comprehensive)
4. findings: string[] — List of specific observations
5. location_match: boolean — Do the before and after photos appear to show the same location?
6. confidence: float 0-1 — Your confidence in this assessment

Be conservative. When uncertain, flag for human review. Do NOT make accusations — report observations only.
```

**Conflict Detection Prompt:**
```
You are a municipal infrastructure coordination assistant.

A new excavation permit has been submitted:
- Department: {requesting_department}
- Purpose: {purpose}
- Location: {road_name}, {location_details}
- Planned dates: {start_date} to {end_date}

Nearby existing infrastructure records:
{nearby_works_json}

Analyze potential conflicts and return JSON:
1. conflicts: array of {type, severity, description, recommendation}
2. summary: string — Brief explanation of the situation
3. recommendation: string — Suggested course of action
4. coordination_needed_with: string[] — Departments that should coordinate

Types of conflicts to check:
- WARRANTY_CONFLICT: Excavation on road under active warranty
- RECENT_WORK: Excavation on road repaired within last 6 months
- CONCURRENT_PERMIT: Another excavation permit pending at same location
- DRAINAGE_RISK: Excavation near known flooding area during monsoon

Severity: HIGH (warranty violation or major waste), MEDIUM (coordination needed), LOW (informational)
```

**Audit Report Prompt:**
```
You are a bilingual municipal audit report generator for Pune Municipal Corporation.

Generate a structured audit report for the following infrastructure case.

Data:
{complaint_data}
{work_order_data}
{verification_results}
{contractor_data}

Generate the report in BOTH English and Marathi (मराठी).

Include:
1. Case summary
2. Timeline of events
3. Inspection findings
4. SLA compliance assessment
5. Contractor performance note
6. Recommendations

The report should be factual and evidence-based. Do not make accusations. Present findings clearly for a municipal officer to review.
```

### 13.4 Contractor Performance Scoring

Deterministic weighted formula (not AI — pure calculation):

```
overall_score = (
  completion_rate × 25 +
  on_time_rate × 25 +
  (1 - repeat_repair_rate) × 20 +
  sla_compliance_rate × 15 +
  (1 - ai_flag_rate) × 15
) / 100 × 100

Where:
  completion_rate = completed_works / total_works
  on_time_rate = on_time_works / completed_works
  repeat_repair_rate = warranty_claims / completed_works
  sla_compliance_rate = sla_compliant_works / completed_works
  ai_flag_rate = ai_flagged_works / completed_works
```

---

## 14. Frontend Screens and Dashboard Specification

### 14.1 Screen List

| Screen | URL Path | Role Access |
|---|---|---|
| Login | `/login` | All |
| Municipal Dashboard | `/dashboard` | Officer, Admin |
| Complaint List | `/complaints` | Officer, Admin |
| Complaint Detail | `/complaints/:id` | All (own or officer) |
| Submit Complaint | `/complaints/new` | Citizen, Officer |
| Work Order List | `/work-orders` | Officer, Admin, Contractor |
| Work Order Detail | `/work-orders/:id` | Officer, Admin, Contractor |
| Repair Verification Review | `/work-orders/:id/review` | Officer, Admin |
| Excavation Permits | `/permits` | Officer, Admin |
| Permit Detail | `/permits/:id` | Officer, Admin |
| Conflict Report | `/permits/:id/conflicts` | Officer, Admin |
| Contractor List | `/contractors` | Officer, Admin |
| Contractor Profile | `/contractors/:id` | Officer, Admin |
| Map View | `/map` | Officer, Admin |
| Audit Reports | `/reports` | Officer, Admin |
| Report Detail | `/reports/:id` | Officer, Admin |
| Recurring Failures | `/analytics/recurring` | Officer, Admin |
| Settings | `/settings` | Admin |

### 14.2 Municipal Dashboard Layout

```
+------------------------------------------------------------------+
| NagarAudit AI                    [Ward Filter] [Dept Filter] [👤] |
+------------------------------------------------------------------+
|                                                                    |
| [Total       ] [Open        ] [Overdue     ] [AI Flagged   ]     |
| [Complaints  ] [Complaints  ] [SLA Breach  ] [Repairs      ]     |
| [1,247       ] [342         ] [67 ⚠️       ] [12 🔍        ]     |
|                                                                    |
| [Active      ] [Conflicts   ] [Warranties  ] [Avg Resolution]    |
| [Work Orders ] [Detected    ] [Expiring 30d] [Days         ]     |
| [45          ] [8 ⚠️        ] [15          ] [11.3         ]     |
|                                                                    |
+----------------------------+---------------------------------------+
|                            |                                       |
|  Complaint Map             |  Department Workload                  |
|  [Interactive Google Map   |  [Horizontal bar chart]               |
|   with clustered markers   |  Roads: ████████████ 142              |
|   color-coded by status]   |  Water: ████████ 98                   |
|                            |  Drainage: ██████ 67                  |
|                            |  Electrical: ████ 45                  |
|                            |  SWM: ██ 23                           |
+----------------------------+---------------------------------------+
|                            |                                       |
|  Recurring Failure         |  Top Contractors                      |
|  Hotspots                  |  (by performance score)               |
|  [Map with heatmap         |  [Table: name, score, works,          |
|   overlay of locations     |   repeat rate, avg delay]             |
|   with 3+ complaints]      |                                       |
|                            |                                       |
+----------------------------+---------------------------------------+
|                                                                    |
|  Recent AI Alerts                                                  |
|  [List of recent AI findings: flagged repairs, conflicts detected] |
|                                                                    |
+------------------------------------------------------------------+
```

### 14.3 Key UI Components

**Complaint Detail Page:**
- Status badge with timeline (OPEN → ASSIGNED → IN_PROGRESS → WORK_COMPLETED → VERIFIED → CLOSED)
- Location map pin
- Complaint photos (carousel)
- AI classification result
- Linked work orders
- Related/duplicate complaints
- SLA countdown timer
- Action buttons (Assign, Escalate, Close)
- Audit trail / activity log

**Repair Verification Review Page:**
- Side-by-side: before photos | after photos
- AI findings panel with confidence score
- Approve / Reject buttons with remarks field
- Repair quality score visualization
- Contractor info summary

**Conflict Report Page:**
- Map showing permit location + conflicting work locations
- Timeline visualization (road repaired → warranty period → excavation request)
- Conflict details with severity badges
- Financial impact (wasted expenditure estimate)
- AI recommendation
- Approve / Reject / Coordinate buttons

---

## 15. Hackathon MVP Scope

### What to Build

| Feature | Implementation Level | Data |
|---|---|---|
| Login/Auth | Full (Firebase Auth) | Real |
| Municipal Dashboard | Full (all KPI tiles + map) | Synthetic |
| Complaint Submission | Full (with photo upload) | Synthetic seed + live demo |
| AI Complaint Classification | Full (Gemini) | Live API calls |
| Repair Evidence Upload | Full (GCS upload) | Sample photos |
| AI Repair Verification | Full (Gemini image analysis) | Live API calls on sample photos |
| Officer Review (approve/reject) | Full | Live interaction |
| Excavation Permit Submission | Full | Synthetic |
| Conflict Detection | Full (geohash queries + Gemini) | Synthetic + live API |
| Bilingual Audit Report | Full (Gemini English + Marathi) | Live API calls |
| Contractor Performance Table | Read-only display | Synthetic pre-calculated |
| Recurring Failure View | Read-only display | Synthetic |
| Map View | Full (Google Maps) | Synthetic locations |

### What to Skip for MVP

- PDF export of reports (show HTML/screen version instead)
- Citizen complaint tracking portal (focus on officer/admin view)
- Push notifications / email alerts
- Phone number OTP authentication
- Full RBAC (use simplified role system)
- Audit Copilot natural language queries
- Real-time Firestore listeners (use polling or manual refresh)
- Drainage/flooding module (mention in roadmap only)
- Mobile-responsive design (desktop-first for demo)

### Synthetic Data Seeding

Build a seeding script that populates Firestore with:
- 150 complaints across all Pune wards
- 80 work orders (some completed, some in progress)
- 40 excavation permits (some with conflicts)
- 15 contractors with varied performance
- 15 SLA category definitions
- 30 flooding incidents

Include deliberate patterns:
- 5 locations with 3+ complaints (recurring failures)
- 3 excavation permits conflicting with recent road work
- 5 work orders with AI-flagged repair verification
- 10 overdue SLA complaints
- 2 contractors with high repeat-repair rates

---

## 16. End-to-End Demonstration Script

### Demo Flow (10–12 minutes)

**Act 1: The Dashboard (2 min)**
1. Log in as Municipal Administrator
2. Show dashboard: 1,247 complaints, 67 overdue, 8 active conflicts
3. Show map with complaint clusters
4. Point out Karve Road has multiple red markers — recurring failures

**Act 2: Excavation Conflict Detection (3 min)**
1. Show incoming excavation permit from Water Supply Department for Karve Road
2. Click "Run Conflict Check"
3. System finds: Karve Road was resurfaced 3 months ago, warranty active
4. Shows conflict report: "HIGH severity — Rs 18.5 lakh warranty at risk"
5. Gemini generates explanation and coordination recommendation
6. Officer has clear decision context — approve with documentation or reject/reschedule

**Act 3: AI Repair Verification (3 min)**
1. Navigate to a work order marked "WORK_COMPLETED"
2. Show before photo: deep pothole on road
3. Show after photo: partially repaired, visible patch edges
4. Click "Verify with AI"
5. Gemini returns: "damage_still_visible: true, repair_quality: 3/5"
6. Findings: "Patch inconsistency visible, road marking not restored"
7. Officer reviews and clicks "Reject — contractor must redo road marking"
8. Contrast with another work order where AI gives 5/5 quality — officer approves

**Act 4: Bilingual Audit Report (2 min)**
1. Generate audit report for the flagged repair
2. Show English version: structured findings, timeline, contractor info, recommendations
3. Switch to Marathi: same report in मराठी
4. Point out: this took seconds, not hours of manual report writing

**Act 5: Recurring Failure & Contractor Intelligence (2 min)**
1. Show recurring failure view: Karve Road near Deccan Gymkhana has 5 complaints in 6 months
2. Show timeline: complaint → repair → complaint → repair → complaint
3. Show contractor performance: Sahyadri Infrastructure — 21% repeat-repair rate
4. System recommendation: "Underlying cause suspected. Recommend independent technical inspection."
5. Close with contractor ranking table showing performance variance

**Closing Statement:**
"NagarAudit AI doesn't replace your complaint system — it makes it intelligent. It catches the conflicts that waste crores, verifies the repairs that contractors claim are done, and identifies the locations that keep failing. No existing government platform does this."

---

## 17. Long-Term Product Roadmap

### Phase 1: MVP (Hackathon — 2 days)
- Dashboard, complaint management, AI repair verification
- Conflict detection, bilingual reports
- Contractor performance display
- Synthetic Pune data

### Phase 2: Enhanced Intelligence (Months 1–3)
- Municipal Audit Copilot (natural language queries via Gemini function calling)
- Drainage/flooding module with pre-monsoon readiness
- SLA automated escalation with Cloud Scheduler
- PDF report export
- Mobile-responsive design
- Citizen complaint tracking portal
- Notification system (email/SMS)
- BigQuery integration for historical analytics

### Phase 3: Integration Ready (Months 3–6)
- DIGIT/UPYOG API integration (ingest PGR complaints)
- ICCC dashboard widgets
- Pub/Sub event pipeline for real-time processing
- OpenStreetMap road network integration for precise routing
- Bulk data import for historical municipal records
- Advanced geospatial analytics
- IoT sensor integration (IUDX — flooding sensors)

### Phase 4: Production Municipal Deployment (Months 6–12)
- Formal PMC/PCMC pilot partnership
- Real municipal data ingestion
- Multi-tenancy for multiple ULBs
- Compliance certification (DPDP Act)
- Performance and security audits
- Training and onboarding materials
- API marketplace for third-party integration

---

## 18. Security and Governance

### 18.1 Role-Based Access Control

| Role | Complaints | Work Orders | Permits | Contractors | Reports | Settings |
|---|---|---|---|---|---|---|
| Admin | CRUD all | CRUD all | CRUD all | Read all | CRUD all | Full |
| Dept Officer | Read all, Update own dept | CRUD own dept | CRUD own dept | Read all | Read/Generate | None |
| Inspector | Read assigned | Update assigned | None | None | Read assigned | None |
| Contractor | None | Read own, Submit completion | None | Read own | None | None |
| Citizen | Create, Read own | None | None | None | None | None |

Implementation: Firebase Auth custom claims with `role` and `department` fields. Firestore security rules enforce document-level access.

### 18.2 Data Protection (DPDP Act Compliance)

| Requirement | Implementation |
|---|---|
| Consent | Consent checkbox at complaint submission; stored in user record |
| Data minimization | Collect only: name, phone, location, description, photos |
| Purpose limitation | Data used only for infrastructure management |
| Security safeguards | HTTPS, encrypted storage, signed URLs, RBAC |
| Data retention | Auto-archive complaints older than 3 years (configurable) |
| Right to access | Citizen can view all their complaint data |
| Right to erasure | Citizen can request deletion (admin reviews) |
| Breach notification | Incident response plan required for production |
| Indian data residency | All data in asia-south1 (Mumbai) region |

### 18.3 AI Safety Guardrails

- AI never independently approves payments, rejects permits, or accuses contractors
- All AI findings require human officer review before action
- Confidence scores displayed alongside all AI outputs
- "AI-generated" label on all Gemini outputs
- Audit trail logs: prompt sent, response received, model version, timestamp
- Fallback: if Gemini fails or returns low-confidence, route to manual review

### 18.4 Evidence Integrity

- Photos stored immutably in GCS (versioned bucket)
- EXIF metadata preserved and validated (GPS, timestamp)
- GPS plausibility check: photo GPS must be within 200m of claimed location
- Hash stored at upload time for tamper detection
- Officer sign-off recorded with timestamp for every verification decision

---

## 19. Technical Risks and Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Gemini rate limits on free tier | Medium | High | Use flash-lite for classification; batch requests; cache results |
| Gemini image analysis inaccuracy | Medium | Medium | Human-in-the-loop for all decisions; confidence thresholds |
| Marathi generation quality | Medium | Low | Test extensively in AI Studio; have bilingual reviewer |
| Firestore query limitations | Low | Medium | Denormalize data; use geohash for geo-queries; composite indexes |
| GCS image upload from browser | Low | Low | Use signed upload URLs; chunked upload for large images |
| Cold start on Cloud Run | Medium | Low | Accept for hackathon; min-instances=1 for production |
| Photo GPS spoofing | Medium | Medium | Cross-reference with device metadata; flag inconsistencies |
| Synthetic data not realistic enough | Medium | Medium | Use real Pune locations, roads, ward names; realistic complaint text |
| Firestore free tier limits | Low | Medium | 50k reads/day sufficient for demo; upgrade for production |
| Maps API billing | Low | Low | $200 free credit covers demo and months of light usage |

---

## 20. Implementation Sequence for OpenAI Codex

### Step 1: Project Setup
1. Initialize React app with Vite
2. Initialize Python FastAPI project
3. Set up Firebase project (Firestore + Auth + Storage)
4. Configure environment variables (Gemini API key, Firebase config)
5. Set up Google Cloud Storage bucket
6. Set up Google Maps API key

### Step 2: Backend Foundation
1. FastAPI app structure with routers (complaints, work_orders, permits, dashboard, contractors, reports, photos, auth)
2. Firebase Admin SDK initialization
3. Firestore client setup
4. GCS client setup
5. Gemini client setup (google-genai SDK)
6. Auth middleware (Firebase token verification)
7. CORS configuration for React frontend

### Step 3: Database Seeding
1. Create seed_data.py with synthetic Pune data
2. Generate 150 complaints, 80 work orders, 40 permits, 15 contractors
3. Include deliberate patterns (recurring failures, conflicts, flagged repairs)
4. Upload sample before/after photos to GCS
5. Run seeder to populate Firestore

### Step 4: Core Backend APIs
1. Complaint CRUD endpoints
2. Work order CRUD endpoints
3. Excavation permit CRUD endpoints
4. Photo upload (signed URL generation)
5. Dashboard stats aggregation endpoint
6. Contractor listing endpoint

### Step 5: AI Integration
1. Complaint classification (Gemini text analysis)
2. Duplicate detection (geohash proximity + Gemini comparison)
3. Repair verification (Gemini multimodal — before/after photos)
4. Conflict detection (geospatial query + Gemini reasoning)
5. Audit report generation (Gemini bilingual — English + Marathi)

### Step 6: Frontend — Layout and Auth
1. App shell with sidebar navigation
2. Login page with Firebase Auth
3. Role-based route guards
4. Dashboard layout with KPI tile components

### Step 7: Frontend — Dashboard
1. KPI stat tiles (complaints, overdue, flagged, conflicts)
2. Google Maps integration with complaint markers
3. Department workload bar chart
4. Contractor ranking table
5. Recent AI alerts list

### Step 8: Frontend — Complaints
1. Complaint list with filters (status, department, ward, date)
2. Complaint detail page with photos, timeline, AI classification
3. New complaint form with photo upload and map location picker

### Step 9: Frontend — Work Orders and Verification
1. Work order list and detail pages
2. Completion evidence upload form
3. AI verification trigger and results display
4. Side-by-side before/after photo comparison
5. Officer review panel (approve/reject with remarks)

### Step 10: Frontend — Permits and Conflicts
1. Excavation permit list and submission form
2. Conflict detection trigger and report display
3. Conflict visualization (map + timeline)
4. Officer decision panel

### Step 11: Frontend — Reports and Analytics
1. Audit report generation trigger
2. Report display (English and Marathi tabs)
3. Recurring failure locations view
4. Contractor performance profiles

### Step 12: Integration Testing and Demo Prep
1. End-to-end workflow testing
2. Demo script rehearsal with synthetic data
3. Edge case testing (low confidence, missing photos, no conflicts)
4. Performance check on free-tier Gemini
5. Deploy to Cloud Run

---

## 21. Acceptance Criteria and Testing Checklist

### Core Functionality

- [ ] User can register and log in with email/password
- [ ] Dashboard loads with all KPI tiles showing correct aggregated data
- [ ] Google Map displays complaint locations with color-coded markers
- [ ] User can submit a new complaint with photo, location, and description
- [ ] Gemini correctly classifies complaint category and priority
- [ ] System detects duplicate complaints within 100m radius
- [ ] Complaint is auto-assigned to correct department based on category
- [ ] SLA deadline is calculated and displayed correctly
- [ ] Overdue complaints appear in overdue list when SLA breached
- [ ] Contractor can submit completion evidence (after photos)
- [ ] AI repair verification analyzes before/after photos and returns structured result
- [ ] Flagged repairs show findings with confidence score
- [ ] Officer can approve or reject repair with remarks
- [ ] Excavation permit can be submitted with location details
- [ ] Conflict detection finds nearby recent work orders and active warranties
- [ ] Conflict report shows severity, financial impact, and recommendation
- [ ] Audit report generates in both English and Marathi
- [ ] Contractor list shows performance metrics (score, repeat rate, delays)
- [ ] Recurring failure view shows locations with 3+ complaints
- [ ] All actions logged in audit trail

### AI Quality

- [ ] Gemini correctly identifies visible damage in infrastructure photos
- [ ] Gemini correctly flags incomplete repairs (at least 4 out of 5 test cases)
- [ ] Gemini correctly identifies location mismatches in photo pairs
- [ ] Conflict detection correctly flags warranty violations
- [ ] Marathi report generation is readable and accurate
- [ ] All AI outputs include confidence scores
- [ ] Low-confidence results route to manual review

### Security

- [ ] Unauthenticated users cannot access API endpoints
- [ ] Citizens cannot access officer-only endpoints
- [ ] Contractors can only see their own work orders
- [ ] Photo URLs are signed and time-limited
- [ ] No PII exposed in dashboard aggregate views

---

## 22. Research References and Documentation Links

### Government Sources
- CAG Reports: https://cag.gov.in/en/audit-report
- CAG Report No. 11 of 2022 (Smart Cities Mission Performance Audit)
- CAG Report No. 21 of 2020 (SBM-Urban)
- MoHUA: https://mohua.gov.in/
- Smart Cities Mission: https://smartcities.gov.in/ (Mission closed March 2025)
- AMRUT 2.0: https://amrut.gov.in/
- SBM Urban: https://sbmurban.org/
- NITI Aayog #AIForAll: https://niti.gov.in/
- Digital Personal Data Protection Act, 2023 (Gazette of India, August 2023)
- Maharashtra Municipal Corporations Act, 1949
- Bombay Municipal Corporation Act, 1888
- 15th Finance Commission Report

### Municipal Portals
- PMC Pune: https://pmc.gov.in/
- PCMC: https://www.pcmcindia.gov.in/
- BMC Mumbai: https://portal.mcgm.gov.in/
- PMC GIS: https://gis.pmc.gov.in/

### Platforms Analyzed
- CPGRAMS: https://pgportal.gov.in/
- Swachhata: https://swachhata.mohua.gov.in/
- DIGIT/UPYOG: https://egov.org.in/digit, https://docs.digit.org/
- UMANG: https://web.umang.gov.in/
- MyGov: https://www.mygov.in/
- IUDX: https://iudx.org.in/
- Janaagraha: https://www.janaagraha.org/
- FixMyStreet: https://www.fixmystreet.com/
- SeeClickFix: https://seeclickfix.com/

### Open Data
- data.gov.in: https://data.gov.in/
- DataMeet Pune Wards: https://github.com/ideodhar/Pune-Census-ward-names
- OpenStreetMap: https://www.openstreetmap.org/
- DIGIT PGR Source: https://github.com/egovernments/DIGIT-OSS

### Google Technology Documentation
- Gemini API: https://ai.google.dev/gemini-api/docs
- Google AI Studio: https://aistudio.google.com
- Firebase/Firestore: https://firebase.google.com/docs/firestore
- Firebase Auth: https://firebase.google.com/docs/auth
- Google Cloud Storage: https://cloud.google.com/storage/docs
- Google Maps JavaScript API: https://developers.google.com/maps/documentation/javascript
- Google Cloud Run: https://cloud.google.com/run/docs
- Google Cloud Secret Manager: https://cloud.google.com/secret-manager/docs

### Indian Media / Investigative References
- BMC pothole controversy and Malishka incident (July 2017) — covered by Mumbai Mirror, Times of India, Indian Express
- PMC road-digging coordination failures — covered by Pune Mirror, Indian Express Pune (recurring)
- Mumbai flooding and drainage failures — annual monsoon coverage by all major Indian media outlets

---

*End of Blueprint. This document provides sufficient detail for an implementation agent to build the complete NagarAudit AI platform.*
