import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Mic,
  MicOff,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { useI18n } from '../utils/i18n';

const CATEGORIES = [
  { value: 'POTHOLE', label: 'Pothole / Road Damage', short: 'Pothole' },
  { value: 'DRAINAGE', label: 'Blocked Drain / Flooding', short: 'Drainage' },
  { value: 'STREETLIGHT', label: 'Broken Streetlight', short: 'Streetlight' },
  { value: 'FOOTPATH', label: 'Damaged Footpath', short: 'Footpath' },
  { value: 'GARBAGE', label: 'Missed Garbage Collection', short: 'Garbage' },
  { value: 'DUMPING', label: 'Illegal Dumping', short: 'Dumping' },
  { value: 'OTHER', label: 'Other Issues', short: 'Other' },
];

const PRIORITIES = [
  { value: 'LOW', label: 'Low', sla: '15 days left' },
  { value: 'MEDIUM', label: 'Medium', sla: '7 days left' },
  { value: 'HIGH', label: 'High', sla: '3 days left' },
  { value: 'CRITICAL', label: 'Critical', sla: '1 day left' },
];

const CATEGORY_KEYWORDS = [
  { value: 'POTHOLE', words: ['pothole', 'road', 'crack', 'pit', 'asphalt', 'खड्डा', 'खड्डे', 'रस्ता', 'गड्ढा', 'सड़क'] },
  { value: 'DRAINAGE', words: ['drain', 'drainage', 'flood', 'waterlog', 'sewer', 'गटार', 'नाला', 'पाणी', 'तुंबले', 'जलजमाव'] },
  { value: 'STREETLIGHT', words: ['streetlight', 'light', 'lamp', 'pole', 'dark', 'दिवा', 'पथदिवा', 'लाइट', 'बत्ती', 'अंधार'] },
  { value: 'FOOTPATH', words: ['footpath', 'sidewalk', 'pavement', 'pedestrian', 'फूटपाथ', 'पदपथ'] },
  { value: 'GARBAGE', words: ['garbage', 'trash', 'waste', 'bin', 'कचरा', 'कचराकुंडी'] },
  { value: 'DUMPING', words: ['dump', 'dumping', 'debris', 'बेकायदेशीर'] },
];

const KNOWN_ROADS = [
  'Karve Road', 'FC Road', 'JM Road', 'Sinhagad Road', 'Baner Road',
  'Satara Road', 'Paud Road', 'Laxmi Road', 'Tilak Road', 'Kothrud', 'Deccan',
  'कर्वे रोड', 'एफसी रोड', 'जेएम रोड', 'सिंहगड रोड', 'बाणेर रोड', 'सातारा रोड', 'कोथरूड',
];

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, size: file.size, url: reader.result });
    reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export default function SubmitComplaint() {
  const { language, tr } = useI18n();
  const addComplaint = useStore((state) => state.addComplaint);
  const fileInputRef = React.useRef(null);
  const recognitionRef = React.useRef(null);
  const mediaRecorderRef = React.useRef(null);
  const mediaStreamRef = React.useRef(null);
  const audioChunksRef = React.useRef([]);
  const interimRef = React.useRef('');
  const baseTextRef = React.useRef('');
  const latestSpokenRef = React.useRef('');
  const stoppingManuallyRef = React.useRef(false);
  const speechCapturedRef = React.useRef(false);
  const activeTargetRef = React.useRef(null);

  const [form, setForm] = React.useState({
    category: '',
    description: '',
    location: '',
    ward: '',
    priority: 'MEDIUM',
    photos: [],
  });
  const [dragging, setDragging] = React.useState(false);
  const [step, setStep] = React.useState(1);
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedId, setSubmittedId] = React.useState('');
  const [photoError, setPhotoError] = React.useState('');
  const [analyzingPhoto, setAnalyzingPhoto] = React.useState(false);
  const [photoAnalysis, setPhotoAnalysis] = React.useState(null);
  const [voiceLang, setVoiceLang] = React.useState(language === 'mr' ? 'mr-IN' : 'en-IN');
  const [listeningTarget, setListeningTarget] = React.useState(null); // 'description' | 'location' | null
  const [transcribing, setTranscribing] = React.useState(false);
  const [interimText, setInterimText] = React.useState('');
  const [voiceError, setVoiceError] = React.useState('');

  React.useEffect(() => {
    setVoiceLang(language === 'mr' ? 'mr-IN' : 'en-IN');
  }, [language]);

  const cleanupMedia = () => {
    try {
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    } catch {
      // Ignore track stop errors
    }
    mediaStreamRef.current = null;
  };

  React.useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup error
      }
      try {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch {
        // Ignore cleanup error
      }
      cleanupMedia();
    };
  }, []);

  const applySmartDetectionToText = (fullText, target) => {
    const cleaned = (fullText || '').trim();
    if (!cleaned) return;
    const lower = cleaned.toLowerCase();
    setForm((prev) => {
      if (target !== 'description') {
        return { ...prev, location: cleaned };
      }
      let nextCategory = prev.category;
      if (!nextCategory) {
        const matchedCat = CATEGORY_KEYWORDS.find((c) =>
          c.words.some((w) => lower.includes(w.toLowerCase()))
        );
        if (matchedCat) nextCategory = matchedCat.value;
      }
      let nextLocation = prev.location;
      if (!nextLocation) {
        const matchedRoad = KNOWN_ROADS.find((r) => lower.includes(r.toLowerCase()));
        if (matchedRoad) nextLocation = matchedRoad;
      }
      return {
        ...prev,
        category: nextCategory,
        location: nextLocation,
        description: cleaned,
      };
    });
  };

  const commitSpokenText = (target, text) => {
    const cleaned = (text || '').trim();
    if (!cleaned) return;
    speechCapturedRef.current = true;
    const merged = [baseTextRef.current, cleaned].filter(Boolean).join(' ');
    applySmartDetectionToText(merged, target);
  };

  const transcribeRecordedAudio = async (blob, target) => {
    if (!blob || blob.size < 500) {
      setVoiceError(tr('No speech detected. Please try speaking closer to the microphone.'));
      return;
    }
    setTranscribing(true);
    setVoiceError('');
    try {
      const apiBase = import.meta.env.DEV
        ? ''
        : (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/api\/v1\/?$/, '');
      const fd = new FormData();
      fd.append('file', blob, 'complaint-audio.webm');
      const res = await fetch(`${apiBase}/complaints/transcribe-audio?language=${encodeURIComponent(voiceLang)}`, {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) {
        throw new Error(`Transcription failed (${res.status})`);
      }
      const data = await res.json();
      if (data.transcript) {
        commitSpokenText(target, data.transcript);
      } else {
        setVoiceError(tr('No speech detected. Please try speaking closer to the microphone.'));
      }
    } catch (err) {
      setVoiceError(err.message || 'Unable to transcribe audio.');
    } finally {
      setTranscribing(false);
    }
  };

  const finalizeLiveSpeech = (target) => {
    if (latestSpokenRef.current && target) {
      commitSpokenText(target, latestSpokenRef.current);
      latestSpokenRef.current = '';
    }
    interimRef.current = '';
    setInterimText('');
  };

  const stopVoice = () => {
    stoppingManuallyRef.current = true;
    const target = activeTargetRef.current;
    finalizeLiveSpeech(target);
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop error
    }
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      } else {
        cleanupMedia();
      }
    } catch {
      cleanupMedia();
    }
    setListeningTarget(null);
  };

  const toggleVoiceInput = async (target) => {
    setVoiceError('');
    if (listeningTarget === target) {
      stopVoice();
      return;
    }
    if (listeningTarget) {
      stopVoice();
    }

    stoppingManuallyRef.current = false;
    activeTargetRef.current = target;
    baseTextRef.current = (target === 'description' ? form.description : form.location).trim();
    latestSpokenRef.current = '';
    speechCapturedRef.current = false;
    interimRef.current = '';
    audioChunksRef.current = [];
    setInterimText('');

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    // Run live Web Speech API in all modes so words appear immediately as you speak;
    // keep MediaRecorder running as a fallback in case Web Speech captures nothing.
    const speechLang = voiceLang === 'auto' ? (language === 'mr' ? 'mr-IN' : 'en-IN') : voiceLang;
    const useLiveWebSpeech = Boolean(SpeechRecognition);

    // Start MediaRecorder for Gemini AI transcription (primary for auto/mr-IN/hi-IN, fallback for en-IN)
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaStreamRef.current = stream;
        const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
        const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
        mediaRecorderRef.current = recorder;

        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            audioChunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          cleanupMedia();
          if (!speechCapturedRef.current) {
            transcribeRecordedAudio(blob, target);
          }
        };

        recorder.start();
        setListeningTarget(target);
      } catch (micErr) {
        setVoiceError(tr('Microphone permission denied. Please allow mic access in your browser.'));
        setListeningTarget(null);
        return;
      }
    } else if (!SpeechRecognition) {
      setVoiceError(tr('Voice input not supported in this browser. Try Chrome, Edge, or Safari.'));
      return;
    }

    // Also run Web Speech API for live streaming text directly into the input box
    if (useLiveWebSpeech) {
      const recognition = new SpeechRecognition();
      recognition.lang = speechLang;
      recognition.continuous = target === 'description';
      recognition.interimResults = true;
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setListeningTarget(target);
      };

      recognition.onresult = (event) => {
        if (stoppingManuallyRef.current) return;

        // Rebuild full spoken transcript from event.results[0..n] so interim/final edits never duplicate
        let finalAll = '';
        let interimAll = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const transcript = event.results[i][0]?.transcript || '';
          if (event.results[i].isFinal) {
            finalAll += `${transcript} `;
          } else {
            interimAll += `${transcript} `;
          }
        }

        const combinedSpoken = [finalAll.trim(), interimAll.trim()].filter(Boolean).join(' ').trim();
        latestSpokenRef.current = combinedSpoken;
        interimRef.current = combinedSpoken;
        setInterimText(combinedSpoken);
        if (combinedSpoken) {
          speechCapturedRef.current = true;
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceError(tr('Microphone permission denied. Please allow mic access in your browser.'));
          stopVoice();
        }
      };

      recognition.onend = () => {
        if (!stoppingManuallyRef.current && activeTargetRef.current === target) {
          finalizeLiveSpeech(target);
          try {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
              mediaRecorderRef.current.stop();
            } else {
              cleanupMedia();
            }
          } catch {
            cleanupMedia();
          }
          setListeningTarget(null);
        }
      };

      try {
        recognition.start();
      } catch {
        // MediaRecorder fallback remains active
      }
    }
  };

  const analyzePhotoWithAI = async (fileObj, currentCategory = form.category, currentDesc = form.description) => {
    if (!fileObj) return;
    setAnalyzingPhoto(true);
    setPhotoError('');
    try {
      const apiBase = import.meta.env.DEV
        ? ''
        : (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/api\/v1\/?$/, '');
      const fd = new FormData();
      fd.append('file', fileObj);
      fd.append('selected_category', currentCategory || '');
      fd.append('description', currentDesc || '');
      const res = await fetch(`${apiBase}/complaints/analyze-photo`, {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) {
        throw new Error(`Photo verification failed (${res.status})`);
      }
      const data = await res.json();
      setPhotoAnalysis(data);

      // Auto-select detected category/priority if user hasn't picked a category yet
      if (data.is_infrastructure_issue && data.detected_category) {
        const isKnownCat = CATEGORIES.some((c) => c.value === data.detected_category);
        setForm((prev) => ({
          ...prev,
          category: prev.category || (isKnownCat ? data.detected_category : prev.category),
          priority: data.suggested_priority || prev.priority,
        }));
      }
    } catch (err) {
      setPhotoError(err.message || 'Unable to verify photo with AI.');
    } finally {
      setAnalyzingPhoto(false);
    }
  };

  const handleFilesAdded = async (fileList) => {
    setPhotoError('');
    const imageFiles = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setPhotoError('Please select valid image files (PNG, JPG, WEBP).');
      return;
    }
    try {
      const loaded = await Promise.all(
        imageFiles.map(async (f) => {
          const dataUrlObj = await readFileAsDataUrl(f);
          return { ...dataUrlObj, file: f };
        })
      );
      setForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...loaded],
      }));
      // Automatically verify the uploaded image with Gemini AI
      await analyzePhotoWithAI(imageFiles[0], form.category, form.description);
    } catch (err) {
      setPhotoError(err.message || 'Could not read selected image(s).');
    }
  };

  const removePhoto = (index) => {
    setForm((prev) => {
      const nextPhotos = prev.photos.filter((_, i) => i !== index);
      if (nextPhotos.length === 0) {
        setPhotoAnalysis(null);
      }
      return {
        ...prev,
        photos: nextPhotos,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));

    const newId = `PMC-GR-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const categoryMeta = CATEGORIES.find((c) => c.value === form.category);
    const priorityMeta = PRIORITIES.find((p) => p.value === form.priority);

    addComplaint({
      id: newId,
      road: form.location.trim(),
      ward: form.ward.trim() || 'Pune Central',
      category: categoryMeta?.short || form.category,
      status: 'OPEN',
      priority: form.priority,
      sla: priorityMeta?.sla || '7 days left',
      desc: form.description.trim(),
      photos: form.photos.map((p) => p.url),
      ai_classification: photoAnalysis
        ? {
            category: photoAnalysis.detected_label || photoAnalysis.detected_category,
            priority: photoAnalysis.suggested_priority || form.priority,
            confidence: Math.round((photoAnalysis.confidence || 0) * 100),
          }
        : null,
    });

    setSubmittedId(newId);
    setSubmitting(false);
    setStep(3);
  };

  if (step === 1) {
    return (
      <div className="p-6 md:p-8 max-w-2xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Report New Issue')}</h1>
            <p className="text-slate-500 mt-1">{tr("Help us improve Pune's infrastructure")}</p>
          </div>
          <NavLink to="/complaints" className="btn-secondary flex items-center gap-2">
            <ArrowLeft className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
            <span>{tr('Back to Complaints')}</span>
          </NavLink>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="space-y-6">
            <div>
              <p className="label">{tr('Issue Category')}</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    type="button"
                    key={cat.value}
                    onClick={() => setForm((prev) => ({ ...prev, category: cat.value }))}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                      cat.value === 'OTHER' ? 'col-span-2 md:col-span-3' : ''
                    } ${
                      form.category === cat.value
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-2 ring-indigo-500'
                        : 'border-slate-200 text-slate-600 hover:border-indigo-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-medium">{tr(cat.label)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <p className="label mb-0">{tr('Description')}</p>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={tr('Voice language')}
                    value={voiceLang}
                    onChange={(e) => setVoiceLang(e.target.value)}
                    disabled={!!listeningTarget || transcribing}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="mr-IN">मराठी (Marathi)</option>
                    <option value="en-IN">English (India)</option>
                    <option value="hi-IN">हिन्दी (Hindi)</option>
                    <option value="auto">Auto (AI)</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => toggleVoiceInput('description')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      listeningTarget === 'description'
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200/70'
                    }`}
                  >
                    {listeningTarget === 'description' ? (
                      <MicOff className="w-3.5 h-3.5" strokeWidth={1.75} />
                    ) : (
                      <Mic className="w-3.5 h-3.5" strokeWidth={1.75} />
                    )}
                    <span>
                      {listeningTarget === 'description' ? tr('Stop Listening') : tr('Speak Complaint')}
                    </span>
                  </button>
                </div>
              </div>
              <textarea
                value={
                  listeningTarget === 'description' && interimText
                    ? [baseTextRef.current, interimText].filter(Boolean).join(' ')
                    : form.description
                }
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
                rows={4}
                placeholder="e.g., Large pothole near Deccan Gymkhana on Karve Road causing vehicle damage..."
                className="input"
              />
              {listeningTarget === 'description' && (
                <div className="mt-2 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 flex items-center justify-between gap-2">
                  <span className="font-medium inline-flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
                    <span>{tr('Listening... Speak now')}</span>
                  </span>
                </div>
              )}
              {transcribing && (
                <div className="mt-2 px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-200 text-xs text-indigo-700 font-medium">
                  {tr('Transcribing speech...')}
                </div>
              )}
              {voiceError && (
                <p className="text-xs text-red-600 mt-2">{voiceError}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <p className="label mb-0">{tr('Location')}</p>
                  <button
                    type="button"
                    onClick={() => toggleVoiceInput('location')}
                    title={tr('Speak Location')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 transition-colors ${
                      listeningTarget === 'location'
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-100 text-slate-700 border border-slate-200/80 hover:bg-slate-200/70'
                    }`}
                  >
                    {listeningTarget === 'location' ? (
                      <MicOff className="w-3 h-3" strokeWidth={1.75} />
                    ) : (
                      <Mic className="w-3 h-3" strokeWidth={1.75} />
                    )}
                    <span>{listeningTarget === 'location' ? tr('Stop Listening') : tr('Speak Location')}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={
                    listeningTarget === 'location' && interimText
                      ? [baseTextRef.current, interimText].filter(Boolean).join(' ')
                      : form.location
                  }
                  onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                  placeholder="Road / Landmark"
                  className="input"
                />
              </div>
              <div>
                <p className="label">{tr('Ward / Area')}</p>
                <input
                  type="text"
                  value={form.ward}
                  onChange={(e) => setForm((prev) => ({ ...prev, ward: e.target.value }))}
                  placeholder="Ward / Area"
                  className="input"
                />
              </div>
            </div>

            <div>
              <p className="label">{tr('Priority')}</p>
              <div className="flex flex-wrap gap-3">
                {PRIORITIES.map((p) => (
                  <button
                    type="button"
                    key={p.value}
                    onClick={() => setForm((prev) => ({ ...prev, priority: p.value }))}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all border ${
                      form.priority === p.value
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-2 ring-indigo-500 shadow-sm shadow-indigo-200/50'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {tr(p.label)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="label">{tr('Photos (optional)')}</p>
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  handleFilesAdded(e.dataTransfer.files);
                }}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer ${
                  dragging
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                }`}
              >
                <span className="text-sm font-medium text-slate-600 block">
                  {tr('Click to upload or drag & drop photos')}
                </span>
                <span className="text-xs text-slate-400 mt-1 block">PNG, JPG, WEBP</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => {
                    handleFilesAdded(e.target.files);
                    e.target.value = '';
                  }}
                />
              </div>

              {photoError && (
                <p className="text-xs text-red-600 mt-2">{photoError}</p>
              )}

              {form.photos.length > 0 && (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {form.photos.map((photo, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-50 aspect-square">
                        <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          aria-label={`Remove ${photo.name}`}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/75 text-white text-xs flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>

                  {analyzingPhoto && (
                    <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center gap-3 text-xs font-medium text-indigo-700">
                      <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin shrink-0" />
                      <span>{tr('Verifying photo with Gemini AI...')}</span>
                    </div>
                  )}

                  {!analyzingPhoto && photoAnalysis && (() => {
                    const confPct = Math.round((photoAnalysis.confidence || 0) * 100);
                    const isIssue = photoAnalysis.is_infrastructure_issue;
                    const detectedCat = photoAnalysis.detected_category;
                    const matchesCategory = isIssue && (!form.category || form.category === detectedCat);
                    const summaryText = language === 'mr'
                      ? (photoAnalysis.summary_mr || photoAnalysis.summary_en)
                      : photoAnalysis.summary_en;
                    const canSwitchCategory =
                      isIssue &&
                      detectedCat &&
                      detectedCat !== form.category &&
                      CATEGORIES.some((c) => c.value === detectedCat);

                    const cardStyle = !isIssue
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : matchesCategory
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-amber-50 border-amber-200 text-amber-900';

                    const badgeText = !isIssue
                      ? tr('Non-Infrastructure Photo')
                      : matchesCategory
                      ? tr('Photo Verified by AI')
                      : tr('Category Mismatch Detected');

                    return (
                      <div className={`p-4 rounded-xl border ${cardStyle} space-y-2`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold inline-flex items-center gap-1.5">
                              {!isIssue || !matchesCategory ? (
                                <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                              ) : (
                                <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                              )}
                              <span>{badgeText}</span>
                            </span>
                            {photoAnalysis.detected_label && (
                              <span className="px-2 py-0.5 rounded-full bg-white/80 text-xs font-semibold border border-current/20">
                                {photoAnalysis.detected_label} ({confPct}%)
                              </span>
                            )}
                          </div>
                          {form.photos[0]?.file && (
                            <button
                              type="button"
                              onClick={() => analyzePhotoWithAI(form.photos[0].file, form.category, form.description)}
                              className="text-xs font-semibold underline opacity-80 hover:opacity-100"
                            >
                              {tr('Re-verify Photo')}
                            </button>
                          )}
                        </div>
                        {summaryText && (
                          <p className="text-xs opacity-90 leading-relaxed">{summaryText}</p>
                        )}
                        {canSwitchCategory && (
                          <button
                            type="button"
                            onClick={() => setForm((prev) => ({ ...prev, category: detectedCat }))}
                            className="mt-1 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 transition-colors"
                          >
                            {tr('Switch to detected category')}: {tr(CATEGORIES.find((c) => c.value === detectedCat)?.label)}
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="pt-6 flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (form.category && form.description.trim() && form.location.trim()) {
                    setStep(2);
                  }
                }}
                disabled={!form.category || !form.description.trim() || !form.location.trim()}
                className="px-6 py-3 bg-indigo-700 text-white rounded-xl font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
              >
                {tr('Next: Review')}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="p-6 md:p-8 max-w-lg mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{tr('Review & Submit')}</h1>
            <p className="text-slate-500 mt-1">{tr('Please verify your complaint details')}</p>
          </div>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="btn-secondary flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
            <span>{tr('Back')}</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <p className="label">{tr('Category')}</p>
              <p className="text-sm text-slate-800">{tr(CATEGORIES.find((c) => c.value === form.category)?.label)}</p>
              <p className="label mt-4">{tr('Description')}</p>
              <p className="text-sm text-slate-800">{form.description}</p>
              <p className="label mt-4">{tr('Location')}</p>
              <p className="text-sm text-slate-800">
                {form.location}{form.ward ? `, ${form.ward}` : ''}
              </p>
            </div>
            <div className="space-y-3">
              <p className="label">{tr('Priority')}</p>
              <span className="badge border-slate-100 bg-slate-50 text-slate-700">{tr(form.priority)}</span>
              <p className="label mt-4">{tr('Estimated SLA')}</p>
              <p className="text-sm text-slate-800">
                {form.priority === 'CRITICAL' ? '24 hours' : form.priority === 'HIGH' ? '3 days' : form.priority === 'MEDIUM' ? '7 days' : '15 days'}
              </p>
              <p className="label mt-4">{tr('Attached Photos')}</p>
              <p className="text-sm text-slate-800">{form.photos.length} photo(s)</p>
            </div>
          </div>

          {form.photos.length > 0 && (
            <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100">
              {form.photos.map((photo, idx) => (
                <div key={idx} className="rounded-lg overflow-hidden border border-slate-200 aspect-square">
                  <img src={photo.url} alt={photo.name} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="px-6 py-3 bg-white border border-slate-200 rounded-xl font-medium text-slate-700 hover:bg-slate-50"
          >
            {tr('Edit')}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-3 bg-indigo-700 text-white rounded-xl font-medium shadow-sm shadow-indigo-200/50 hover:bg-indigo-800 disabled:opacity-60 transition-all"
          >
            {submitting ? tr('Submitting...') : tr('Submit Complaint')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-lg mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
        <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-7 h-7 text-emerald-600" strokeWidth={1.75} />
        </div>
        <h2 className="text-2xl font-semibold text-slate-900 mb-2">{tr('Complaint Submitted')}</h2>
        <p className="text-slate-500 mb-6">{tr('Your issue has been reported to the municipal department.')}</p>
        <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-200/80">
          <p className="label">{tr('Complaint ID')}</p>
          <p className="text-sm font-mono font-semibold text-slate-900">{submittedId}</p>
        </div>
        <p className="text-sm text-slate-600 mb-6">{tr("You'll receive updates as your complaint is assigned and resolved.")}</p>
        <div className="flex gap-3 justify-center">
          <NavLink to="/complaints" className="btn-secondary flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
            <span>{tr('Track Complaints')}</span>
          </NavLink>
          <NavLink to="/" className="btn-primary flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4" strokeWidth={1.75} />
            <span>{tr('Back to Dashboard')}</span>
          </NavLink>
        </div>
      </div>
    </div>
  );
}
