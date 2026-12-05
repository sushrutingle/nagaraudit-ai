import { create } from 'zustand';

const DEMO_USER_STORAGE_KEY = 'nagaraudit_demo_user';
const COMPLAINTS_STORAGE_KEY = 'nagaraudit_complaints';
const LANGUAGE_STORAGE_KEY = 'nagaraudit_language';
const REPORTS_STORAGE_KEY = 'nagaraudit_reports';

const INITIAL_COMPLAINTS = [
  { id: 'PMC-GR-2024-0142', road: 'Karve Road', ward: 'Kothrud-Bavdhan', category: 'Pothole', status: 'IN_PROGRESS', priority: 'HIGH', sla: '3 days left', desc: 'Large pothole near Deccan Gymkhana', photos: [] },
  { id: 'PMC-GR-2024-0151', road: 'Sinhagad Road', ward: 'Sinhagad Road', category: 'Drainage', status: 'OPEN', priority: 'CRITICAL', sla: '1 day left', desc: 'Blocked stormwater drain causing waterlogging', photos: [] },
  { id: 'PMC-GR-2024-0145', road: 'FC Road', ward: 'Shivajinagar', category: 'Streetlight', status: 'ASSIGNED', priority: 'MEDIUM', sla: '12 days left', desc: 'Streetlight not working for 3 nights', photos: [] },
  { id: 'PMC-GR-2024-0138', road: 'JM Road', ward: 'Shivajinagar', category: 'Footpath', status: 'VERIFIED', priority: 'LOW', sla: 'Completed', desc: 'Broken footpath slab repaired', photos: [] },
  { id: 'PMC-GR-2024-0167', road: 'Baner Road', ward: 'Aundh-Baner', category: 'Pothole', status: 'OPEN', priority: 'MEDIUM', sla: '5 days left', desc: 'Multiple cracks near Baner Hill', photos: [] },
];

const INITIAL_REPORTS = [
  {
    id: 'RPT-DEMO-METRO-001',
    type: 'Metro Access & Parking Obstruction (Synthetic Demo)',
    work: 'PMC-RW-DEMO-M001',
    status: 'PENDING',
    lang: 'EN/MR',
    generated: 'Synthetic Demo',
    summary_en: '[Synthetic Demo] Recurring audit generated from 2 passenger footpath obstruction reports outside Vanaz Metro Gate B (OBS-DEMO-001, OBS-DEMO-002). Requires municipal officer verification of signage and pedestrian bollard spacing.',
    summary_mr: '[प्रात्यक्षिक नमुना] वनाझ मेट्रो गेट B बाहेरील पादचारी मार्ग अडथळ्याच्या २ प्रवासी अहवालांवरून (OBS-DEMO-001, OBS-DEMO-002) हा लेखापरीक्षण अहवाल तयार केला आहे. महापालिका अधिकाऱ्यांची क्षेत्रीय पडताळणी आवश्यक आहे.',
    findings: [
      { finding_en: '2 clustered passenger reports indicate recurring two-wheeler spillover on Gate B pedestrian footpath', finding_mr: 'गेट B पादचारी मार्गावर दुचाकी पार्किंगच्या २ एकत्रित तक्रारी आढळल्या', severity: 'HIGH' },
      { finding_en: 'Single-frame photographs require human verification of no-parking signage and permit limits', finding_mr: 'केवळ छायाचित्रांवरून कायदेशीर उल्लंघन ठरवता येत नाही; अधिकारी तपासणी आवश्यक', severity: 'MEDIUM' },
    ],
    recommendations: [
      { en: 'Inspect Gate B pedestrian ramp and evaluate reflective bollards + clearer two-wheeler bay directional signage.', mr: 'गेट B पादचारी रॅम्पची तपासणी करून बोलार्ड्स आणि स्पष्ट पार्किंग दिशादर्शक फलक लावावेत.' },
    ],
  },
  {
    id: 'RPT-2024-001',
    type: 'Repair Verification',
    work: 'PMC-RW-2024-045',
    status: 'PENDING',
    lang: 'EN/MR',
    generated: 'Jul 22, 2024',
    summary_en: 'The road repair work on Karve Road near Deccan Gymkhana has been inspected using AI-powered image analysis. The before and after photographs show that while the pothole has been filled, there are visible patch inconsistencies and the road markings have not been restored. The repair quality is rated 3 out of 5 with 78% confidence.',
    summary_mr: 'कर्वे रस्त्यावर डेक्कन जिमखाणा जवळील रस्ता दुरुस्ती कामाची AI-चालित प्रतिमा विश्लेषणाद्वारे तपासणी करण्यात आली आहे. आधी आणि नंतरच्या छायाचित्रांवरून खड्डा भरला गेला असला तरी पृष्ठभागावर पॅचची असमानता दिसून येते आणि रस्त्यावरील पट्टे अद्याप पुन्हा आखलेले नाहीत. दुरुस्तीच्या गुणवत्तेस ५ पैकी ३ गुण (७८% अचूकता) देण्यात आले आहेत.',
    findings: [
      { finding_en: 'Patch edges not properly sealed', finding_mr: 'पॅचच्या कडा योग्य प्रकारे सील केलेल्या नाहीत', severity: 'MEDIUM' },
      { finding_en: 'Road markings not restored', finding_mr: 'रस्त्यावरील पांढरे पट्टे पुन्हा आखलेले नाहीत', severity: 'LOW' },
      { finding_en: 'Surface unevenness visible', finding_mr: 'पृष्ठभागावर उंच-सखलपणा दिसत आहे', severity: 'MEDIUM' },
    ],
    recommendations: [
      { en: 'Contractor should re-do patch sealing', mr: 'कंत्राटदाराने पॅच सीलिंगचे काम पुन्हा करावे' },
      { en: 'Restore road markings within 7 days', mr: '७ दिवसांच्या आत रस्त्यावरील पट्टे पुन्हा आखावेत' },
      { en: 'Schedule follow-up inspection in 30 days', mr: '३० दिवसांत पुन्हा तपासणी नियोजित करावी' },
    ],
  },
  {
    id: 'RPT-2024-002',
    type: 'Conflict Analysis',
    work: 'PMC-EXC-2024-089',
    status: 'APPROVED',
    lang: 'EN/MR',
    generated: 'Jul 21, 2024',
    summary_en: 'Excavation permit PMC-EXC-2024-089 on FC Road overlaps with an active 24-month defect liability warranty from recent resurfacing. Immediate coordination between the Water Supply Department and Road Department is advised to prevent warranty invalidation and ₹14.5 lakh avoidable expenditure.',
    summary_mr: 'एफ.सी. रोडवरील खोदकाम परवाना PMC-EXC-2024-089 हा अलीकडील रस्ता डांबरीकरणाच्या २४ महिन्यांच्या सक्रिय हमी (Warranty) कालावधीशी संघर्ष करतो. हमी रद्द होणे आणि ₹१४.५ लाखांचा अनावश्यक खर्च टाळण्यासाठी पाणीपुरवठा विभाग व रस्ते विभाग यांच्यात तात्काळ समन्वय साधणे आवश्यक आहे.',
    findings: [
      { finding_en: 'Active road resurfacing warranty valid until Nov 2025', finding_mr: 'रस्ता डांबरीकरणाची सक्रिय हमी नोव्हेंबर २०२५ पर्यंत वैध आहे', severity: 'HIGH' },
      { finding_en: 'Estimated trench restoration cost ₹14.5 lakh', finding_mr: 'अंदाजित खोदकाम दुरुस्ती खर्च ₹१४.५ लाख आहे', severity: 'MEDIUM' },
    ],
    recommendations: [
      { en: 'Use trenchless horizontal directional drilling instead of open cut', mr: 'उघड्या खोदकामाऐवजी ट्रेंचलेस ड्रिलिंग पद्धतीचा वापर करावा' },
      { en: 'Obtain joint sign-off from Road Dept executive engineer', mr: 'रस्ते विभागाच्या कार्यकारी अभियंत्यांची संयुक्त मंजुरी घ्यावी' },
    ],
  },
  {
    id: 'RPT-2024-003',
    type: 'Contractor Performance',
    work: 'CONT-001',
    status: 'PENDING',
    lang: 'EN/MR',
    generated: 'Jul 20, 2024',
    summary_en: 'Quarterly audit of Sahyadri Infrastructure across 23 work orders shows a 21% repeat complaint rate within 90 days of completion and an average delay of 8.2 days beyond SLA deadlines.',
    summary_mr: 'सह्याद्री इन्फ्रास्ट्रक्चरच्या २३ कामांच्या त्रैमासिक लेखापरीक्षणात काम पूर्ण झाल्यानंतर ९० दिवसांत २१% पुनरावृत्त तक्रारी आढळल्या असून SLA मुदतीपेक्षा सरासरी ८.२ दिवसांचा विलंब झाला आहे.',
    findings: [
      { finding_en: '21% repeat failure rate on pothole patches', finding_mr: 'खड्डे दुरुस्तीच्या कामांत २१% वारंवार बिघाड दर', severity: 'HIGH' },
      { finding_en: 'Average schedule overrun of 8.2 days', finding_mr: 'कामाच्या वेळापत्रकात सरासरी ८.२ दिवसांचा विलंब', severity: 'MEDIUM' },
    ],
    recommendations: [
      { en: 'Withhold 10% retention deposit until rectification is verified', mr: 'दुरुस्ती प्रमाणित होईपर्यंत १०% सुरक्षा ठेव राखीव ठेवावी' },
      { en: 'Mandate high-resolution geotagged after-repair photos', mr: 'दुरुस्तीनंतर जिओ-टॅग केलेल्या स्पष्ट छायाचित्रांची सक्ती करावी' },
    ],
  },
  {
    id: 'RPT-2024-004',
    type: 'Recurring Failures',
    work: 'Multiple',
    status: 'APPROVED',
    lang: 'EN/MR',
    generated: 'Jul 18, 2024',
    summary_en: 'Geospatial clustering identified 5 recurring infrastructure hotspots across Kothrud and Sinhagad Road where pothole and drainage complaints repeated 3+ times over 6 months due to clogged roadside stormwater inlets.',
    summary_mr: 'भू-स्थानिक विश्लेषणात कोथरूड आणि सिंहगड रोड परिसरात ५ वारंवार बिघाड होणारी ठिकाणे आढळली आहेत, जिथे तुंबलेल्या पावसाळी गटारांमुळे ६ महिन्यांत ३ पेक्षा जास्त वेळा खड्डे व पाणी साचण्याच्या तक्रारी आल्या आहेत.',
    findings: [
      { finding_en: 'Blocked stormwater outlets causing sub-base erosion', finding_mr: 'तुंबलेल्या पावसाळी गटारांमुळे रस्त्याच्या खालच्या थराची धूप होत आहे', severity: 'HIGH' },
      { finding_en: 'Surface patching alone fails within one monsoon cycle', finding_mr: 'केवळ वरवरची मलमपट्टी एकाच पावसाळ्यात खराब होते', severity: 'MEDIUM' },
    ],
    recommendations: [
      { en: 'Clear roadside drainage chambers before re-asphalting', mr: 'डांबरीकरणापूर्वी रस्त्यालगतची पावसाळी गटारे स्वच्छ करावीत' },
      { en: 'Upgrade hotspot stretches with concrete paver blocks', mr: 'वारंवार बिघाड होणाऱ्या भागात काँक्रीट पेव्हर ब्लॉक बसवावेत' },
    ],
  },
];

const ROLE_CONFIG = {
  ADMIN: { label: 'Municipal Administrator', color: 'bg-indigo-600', icon: '🏛️' },
  DEPARTMENT_OFFICER: { label: 'Department Officer', color: 'bg-blue-600', icon: '👷' },
  ROAD_INSPECTOR: { label: 'Road Inspector', color: 'bg-emerald-600', icon: '🔍' },
  CONTRACTOR: { label: 'Contractor', color: 'bg-amber-600', icon: '🏗️' },
  CITIZEN: { label: 'Citizen', color: 'bg-slate-600', icon: '👤' },
};

function loadInitialUser() {
  try {
    const raw = localStorage.getItem(DEMO_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function loadInitialComplaints() {
  try {
    const raw = localStorage.getItem(COMPLAINTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_COMPLAINTS;
}

function loadInitialLanguage() {
  try {
    const lang = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return lang === 'mr' ? 'mr' : 'en';
  } catch {
    return 'en';
  }
}

function loadInitialReports() {
  try {
    const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_REPORTS;
}

const initialUser = loadInitialUser();
const initialRoleKey = initialUser?.role || 'ADMIN';

export const useStore = create((set) => ({
  user: initialUser,
  isAuthenticated: !!initialUser,
  isLoading: false,
  roleConfig: ROLE_CONFIG[initialRoleKey] || ROLE_CONFIG.ADMIN,
  language: loadInitialLanguage(),
  setLanguage: (language) => {
    const normalized = language === 'mr' ? 'mr' : 'en';
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
    set({ language: normalized });
  },
  setUser: (user) => {
    const roleKey = user?.role || 'CITIZEN';
    try {
      if (user) {
        localStorage.setItem(DEMO_USER_STORAGE_KEY, JSON.stringify(user));
      } else {
        localStorage.removeItem(DEMO_USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
      roleConfig: ROLE_CONFIG[roleKey] || ROLE_CONFIG.CITIZEN,
    });
  },
  logout: () => {
    try {
      localStorage.removeItem(DEMO_USER_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
  setLoading: (loading) => set({ isLoading: loading }),
  complaints: loadInitialComplaints(),
  addComplaint: (complaint) =>
    set((state) => {
      const updated = [complaint, ...state.complaints];
      try {
        localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
      return { complaints: updated };
    }),
  reports: loadInitialReports(),
  addReport: (report) =>
    set((state) => {
      const updated = [report, ...state.reports];
      try {
        localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      return { reports: updated };
    }),
  activeWard: null,
  activeDepartment: null,
  setFilters: (ward, department) => set({ activeWard: ward, activeDepartment: department }),
  offlineQueue: [],
  addToOfflineQueue: (action) =>
    set((state) => ({ offlineQueue: [...state.offlineQueue, { ...action, timestamp: Date.now() }] })),
  removeFromOfflineQueue: (id) =>
    set((state) => ({ offlineQueue: state.offlineQueue.filter((a) => a.id !== id) })),
  clearOfflineQueue: () => set({ offlineQueue: [] }),
}));
