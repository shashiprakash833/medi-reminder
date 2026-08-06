import React, { useState, useEffect, useRef } from 'react';
import { 
  Sun, 
  SunMedium, 
  Sunset, 
  Moon, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Pill, 
  ChevronRight,
  Mic,
  MicOff,
  Sparkles,
  MessageSquare,
  FileText,
  Send,
  X,
  Volume2,
  Check,
  AlertCircle
} from 'lucide-react';
import { DoseScheduleItem, TimeSlot } from '../../types';
import { TIME_SLOT_CONFIGS, formatTime } from '../../utils/dateUtils';

interface TodayTimelineProps {
  schedule: DoseScheduleItem[];
  timeFormat12h: boolean;
  onMarkTaken: (item: DoseScheduleItem, customNote?: string) => void;
  onMarkSkipped: (item: DoseScheduleItem, skipReason?: string) => void;
  onSaveNote?: (item: DoseScheduleItem, note: string) => void;
  onNavigate: (tab: string) => void;
}

export const TodayTimeline: React.FC<TodayTimelineProps> = ({
  schedule,
  timeFormat12h,
  onMarkTaken,
  onMarkSkipped,
  onSaveNote,
  onNavigate,
}) => {
  const slots: TimeSlot[] = ['morning', 'afternoon', 'evening', 'night'];

  // Voice-to-text Web Speech API state
  const [isListening, setIsListening] = useState(false);
  const [activeMicItemId, setActiveMicItemId] = useState<string | null>(null); // 'global' or specific item id
  const [transcript, setTranscript] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [voiceNoteDrafts, setVoiceNoteDrafts] = useState<Record<string, string>>({});
  const [editingNoteItemId, setEditingNoteItemId] = useState<string | null>(null);
  const [detectedAction, setDetectedAction] = useState<{
    type: 'take' | 'skip' | 'note';
    item: DoseScheduleItem;
    noteText?: string;
  } | null>(null);

  const recognitionRef = useRef<any>(null);

  // Speech Recognition Compatibility Check
  const SpeechRecognition = typeof window !== 'undefined' 
    ? ((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition) 
    : null;
  const isSpeechSupported = !!SpeechRecognition;

  // Stop recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Process transcript to detect medicine intent
  const processSpeechTranscript = (rawText: string, targetItemId: string | null) => {
    if (!rawText.trim()) return;
    const lower = rawText.toLowerCase().trim();

    // If active on a specific medicine item
    if (targetItemId && targetItemId !== 'global') {
      const matched = schedule.find(s => s.id === targetItemId);
      if (matched) {
        setVoiceNoteDrafts(prev => ({ ...prev, [targetItemId]: rawText }));

        if (lower.startsWith('take') || lower.startsWith('took') || lower.includes('mark taken')) {
          setDetectedAction({ type: 'take', item: matched, noteText: rawText });
        } else if (lower.startsWith('skip') || lower.includes('skipped')) {
          setDetectedAction({ type: 'skip', item: matched, noteText: rawText });
        } else {
          setDetectedAction({ type: 'note', item: matched, noteText: rawText });
        }
        return;
      }
    }

    // Global voice command parsing across all schedule items
    let matchedItem: DoseScheduleItem | undefined;

    // Search for medicine name mentioned in speech
    for (const item of schedule) {
      const medNameLower = item.medicineName.toLowerCase();
      const firstWord = medNameLower.split(' ')[0];
      if (lower.includes(medNameLower) || (firstWord.length >= 3 && lower.includes(firstWord))) {
        matchedItem = item;
        break;
      }
    }

    if (matchedItem) {
      if (lower.includes('take') || lower.includes('took') || lower.includes('taken') || lower.includes('done')) {
        setDetectedAction({ type: 'take', item: matchedItem, noteText: rawText });
      } else if (lower.includes('skip') || lower.includes('skipped') || lower.includes('pass')) {
        setDetectedAction({ type: 'skip', item: matchedItem, noteText: rawText });
      } else {
        setDetectedAction({ type: 'note', item: matchedItem, noteText: rawText });
      }
    } else {
      setDetectedAction(null);
    }
  };

  const startListening = (itemId: string = 'global') => {
    if (!isSpeechSupported) {
      setSpeechError('Web Speech API is not supported in this browser environment. You can use the text box below to type voice commands.');
      setActiveMicItemId(itemId);
      return;
    }

    try {
      setSpeechError(null);
      setTranscript('');
      setDetectedAction(null);
      setActiveMicItemId(itemId);

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setTranscript(currentTranscript);
        processSpeechTranscript(currentTranscript, itemId);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError('Microphone permission denied. Please allow microphone access in your browser settings.');
        } else if (event.error === 'no-speech') {
          setSpeechError('No speech detected. Please try speaking again.');
        } else {
          setSpeechError(`Speech error: ${event.error}. You can also type commands below.`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      setSpeechError('Could not initialize microphone. Please check browser permissions.');
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const handleApplyDetectedAction = () => {
    if (!detectedAction) return;

    const { type, item, noteText } = detectedAction;

    if (type === 'take') {
      onMarkTaken(item, noteText);
    } else if (type === 'skip') {
      onMarkSkipped(item, noteText || 'Skipped via voice command');
    } else if (type === 'note' && noteText) {
      if (onSaveNote) {
        onSaveNote(item, noteText);
      }
      setVoiceNoteDrafts(prev => ({ ...prev, [item.id]: noteText }));
    }

    // Reset voice interface state
    setDetectedAction(null);
    setTranscript('');
    setActiveMicItemId(null);
  };

  const handleSaveDraftNote = (item: DoseScheduleItem) => {
    const draft = voiceNoteDrafts[item.id];
    if (draft && onSaveNote) {
      onSaveNote(item, draft);
      setEditingNoteItemId(null);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    setTranscript(manualInput);
    processSpeechTranscript(manualInput, activeMicItemId);
    setManualInput('');
  };

  const getSlotIcon = (slot: TimeSlot) => {
    switch (slot) {
      case 'morning': return Sun;
      case 'afternoon': return SunMedium;
      case 'evening': return Sunset;
      case 'night': return Moon;
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 shadow-xs space-y-6">
      
      {/* Top Header with Voice Command Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            Today's Schedule
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Timeline layout organized by time of day</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Main Voice Command / Voice-to-Text Button */}
          <button
            onClick={() => isListening ? stopListening() : startListening('global')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shadow-2xs cursor-pointer ${
              isListening && activeMicItemId === 'global'
                ? 'bg-rose-500 text-white animate-pulse shadow-rose-200 dark:shadow-none ring-2 ring-rose-400'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:shadow-md active:scale-95'
            }`}
            title="Log dose or add note by speaking"
          >
            {isListening && activeMicItemId === 'global' ? (
              <>
                <MicOff className="w-4 h-4 animate-spin" />
                <span>Stop Listening...</span>
              </>
            ) : (
              <>
                <Mic className="w-4 h-4 text-blue-100" />
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Voice-to-Text Log</span>
              </>
            )}
          </button>

          <button
            onClick={() => onNavigate('schedule')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 px-2 py-1"
          >
            Full View
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Active Voice Assistant Control Banner */}
      {(isListening || transcript || activeMicItemId || speechError) && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/80 to-sky-50/90 dark:from-slate-800 dark:via-slate-800/90 dark:to-slate-800/80 border border-blue-200/80 dark:border-slate-700 space-y-3 transition-all animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${
                isListening 
                  ? 'bg-rose-500 text-white animate-bounce shadow-md shadow-rose-300 dark:shadow-none' 
                  : 'bg-blue-600 text-white'
              }`}>
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  Voice Assistant
                  {isListening && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-300 text-[10px] uppercase tracking-wider font-extrabold animate-pulse">
                      Live Recording
                    </span>
                  )}
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {isListening 
                    ? "Listening... Speak e.g., 'Take Aspirin', 'Skip Metformin', or 'Add note felt good'" 
                    : "Review your voice transcript or detected action below"}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                stopListening();
                setIsListening(false);
                setActiveMicItemId(null);
                setTranscript('');
                setDetectedAction(null);
                setSpeechError(null);
              }}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700"
              title="Close Voice Assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Sound Wave Visualizer Bar when listening */}
          {isListening && (
            <div className="flex items-center gap-1 justify-center py-1.5">
              <span className="w-1.5 h-4 bg-blue-500 rounded-full animate-pulse" />
              <span className="w-1.5 h-7 bg-indigo-500 rounded-full animate-bounce [animation-delay:100ms]" />
              <span className="w-1.5 h-5 bg-sky-500 rounded-full animate-pulse [animation-delay:200ms]" />
              <span className="w-1.5 h-8 bg-blue-600 rounded-full animate-bounce [animation-delay:300ms]" />
              <span className="w-1.5 h-4 bg-indigo-400 rounded-full animate-pulse [animation-delay:150ms]" />
            </div>
          )}

          {/* Live Transcript Display */}
          {transcript && (
            <div className="p-3 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 font-medium">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1">
                <MessageSquare className="w-3 h-3 text-blue-500" /> Speech Transcript:
              </span>
              "{transcript}"
            </div>
          )}

          {/* Recognized Action Card */}
          {detectedAction && (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-extrabold text-[10px] uppercase tracking-wider">
                    Auto-Matched
                  </span>
                  <span className="font-bold text-xs text-slate-800 dark:text-slate-100">
                    {detectedAction.type === 'take' && `Mark "${detectedAction.item.medicineName}" as Taken`}
                    {detectedAction.type === 'skip' && `Skip "${detectedAction.item.medicineName}"`}
                    {detectedAction.type === 'note' && `Add Note to "${detectedAction.item.medicineName}"`}
                  </span>
                </div>
                {detectedAction.noteText && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                    Note: "{detectedAction.noteText}"
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleApplyDetectedAction}
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Confirm Voice Action</span>
                </button>
                <button
                  onClick={() => setDetectedAction(null)}
                  className="px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          {/* Speech Error / Manual Fallback Input */}
          {speechError && (
            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs space-y-2">
              <p className="flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-600" />
                {speechError}
              </p>
            </div>
          )}

          {/* Type Voice Command Fallback Input */}
          <form onSubmit={handleManualSubmit} className="flex items-center gap-2 pt-1">
            <div className="relative flex-1">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Or type voice command e.g., 'Take Aspirin' or 'Felt dizzy after lunch'..."
                className="w-full px-3.5 py-1.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-2xs transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Process</span>
            </button>
          </form>
        </div>
      )}

      {/* Timeline slots */}
      <div className="space-y-6">
        {slots.map((slot) => {
          const config = TIME_SLOT_CONFIGS[slot];
          const SlotIcon = getSlotIcon(slot);
          const items = schedule.filter(s => s.timeSlot === slot);

          if (items.length === 0) return null;

          return (
            <div key={slot} className="relative pl-6 border-l-2 border-slate-200 dark:border-slate-800 space-y-3">
              
              {/* Timeline Header Badge */}
              <div className="absolute -left-3 top-0 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
                <SlotIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
              </div>

              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                  {config.label} <span className="text-xs font-normal text-slate-400">({config.range})</span>
                </span>
                <span className="text-xs text-slate-400 font-mono font-semibold">
                  {items.filter(i => i.status === 'taken').length}/{items.length} Done
                </span>
              </div>

              {/* Items List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((item) => {
                  const isTaken = item.status === 'taken';
                  const isSkipped = item.status === 'skipped';
                  const isMissed = item.status === 'missed';
                  const isRecordingThisItem = isListening && activeMicItemId === item.id;
                  const itemDraftNote = voiceNoteDrafts[item.id] || '';

                  return (
                    <div
                      key={item.id}
                      className={`p-4 rounded-2xl border transition-all space-y-2 ${
                        isRecordingThisItem
                          ? 'bg-blue-50/90 dark:bg-blue-950/40 border-blue-400 ring-2 ring-blue-500/40 shadow-md'
                          : isTaken
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40'
                          : isSkipped
                          ? 'bg-slate-100/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 opacity-75'
                          : isMissed
                          ? 'bg-rose-50/60 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800/40'
                          : 'bg-white dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700 shadow-xs hover:border-blue-500/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-xs"
                            style={{ backgroundColor: item.color || '#2563eb' }}
                          >
                            <Pill className="w-5 h-5" />
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-800 dark:text-white truncate">
                                {item.medicineName}
                              </span>
                              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 font-mono">
                                {formatTime(item.scheduledTime, timeFormat12h)}
                              </span>
                            </div>
                            
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                              {item.dosage}
                            </p>
                          </div>
                        </div>

                        {/* Action buttons or status badge */}
                        <div className="flex items-center gap-2 shrink-0">
                          {/* Per-item Microphone voice-to-text button */}
                          <button
                            onClick={() => {
                              if (isRecordingThisItem) {
                                stopListening();
                              } else {
                                startListening(item.id);
                              }
                            }}
                            className={`p-2 rounded-xl transition-all cursor-pointer ${
                              isRecordingThisItem
                                ? 'bg-rose-500 text-white animate-pulse'
                                : 'bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-blue-100 hover:text-blue-600 dark:hover:bg-slate-600'
                            }`}
                            title="Speak voice note or log dose for this medicine"
                          >
                            <Mic className="w-4 h-4" />
                          </button>

                          {isTaken ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-200 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold text-xs uppercase tracking-wider transition-all duration-300 animate-in fade-in zoom-in-95">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                              Taken
                            </span>
                          ) : isSkipped ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-xs uppercase transition-all duration-300 animate-in fade-in zoom-in-95">
                              <XCircle className="w-3.5 h-3.5" />
                              Skipped
                            </span>
                          ) : (
                            <>
                              <button
                                onClick={() => onMarkTaken(item, itemDraftNote)}
                                title="Mark as Taken"
                                className="px-3.5 py-1.5 bg-blue-600 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-xs hover:shadow-md active:scale-95 transition-all duration-200 ease-in-out flex items-center gap-1 cursor-pointer hover:scale-[1.02]"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Take</span>
                              </button>
                              <button
                                onClick={() => onMarkSkipped(item, itemDraftNote || 'Skipped dose')}
                                title="Skip this dose"
                                className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 dark:hover:border-rose-800 active:scale-95 hover:scale-[1.02] rounded-lg text-xs font-medium transition-all duration-200 ease-in-out cursor-pointer"
                              >
                                Skip
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Item Voice Note or Custom Note Display */}
                      {(item.notes || itemDraftNote || editingNoteItemId === item.id) && (
                        <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                          <div className="flex items-center gap-1.5 font-medium min-w-0">
                            <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                            <span className="italic truncate">
                              "{itemDraftNote || item.notes}"
                            </span>
                          </div>

                          {itemDraftNote && (
                            <button
                              onClick={() => handleSaveDraftNote(item)}
                              className="text-[11px] font-bold text-blue-600 hover:underline shrink-0 ml-2"
                            >
                              Save Note
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
