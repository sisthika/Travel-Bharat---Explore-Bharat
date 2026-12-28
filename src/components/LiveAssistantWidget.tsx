import { useEffect, useRef, useState } from 'react';
import { Headphones, Languages, Mic, MicOff, Square, X } from 'lucide-react';

interface LiveAssistantWidgetProps {
  regionSlug: string;
  regionName: string;
}

type AssistantMode = 'guide' | 'translate';

const TARGET_LANGUAGES = [
  { code: 'hi', label: 'Hindi' },
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'bn', label: 'Bengali' },
  { code: 'mr', label: 'Marathi' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'fr', label: 'French' },
  { code: 'es', label: 'Spanish' },
  { code: 'ja', label: 'Japanese' },
];

function float32ToPcm16Base64(input: Float32Array): string {
  const buffer = new ArrayBuffer(input.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < input.length; i += 1) {
    const sample = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(i * 2, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToFloat32Pcm(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const sampleCount = Math.floor(bytes.length / 2);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  const out = new Float32Array(new ArrayBuffer(sampleCount * 4));
  for (let i = 0; i < sampleCount; i += 1) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export function LiveAssistantWidget({ regionSlug, regionName }: LiveAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AssistantMode>('guide');
  const [targetLang, setTargetLang] = useState('hi');
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inputLog, setInputLog] = useState<string>('');
  const [outputLog, setOutputLog] = useState<string>('');
  const [quickPrompt, setQuickPrompt] = useState('');

  const wsRef = useRef<WebSocket | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const mountedRef = useRef(true);

  const stopPlaybackQueue = () => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    }
    activeSourcesRef.current = [];
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    }
  };

  const cleanupSession = () => {
    stopPlaybackQueue();
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (inputCtxRef.current) {
      void inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      void outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }
    if (mountedRef.current) {
      setStatus('idle');
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      cleanupSession();
    };
  }, []);

  // Reset session when region or mode changes while open
  useEffect(() => {
    cleanupSession();
    setErrorMsg(null);
    setInputLog('');
    setOutputLog('');
  }, [regionSlug, mode, targetLang]);

  const schedulePcmPlayback = (base64: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;
    const samples = base64ToFloat32Pcm(base64);
    if (samples.length === 0) return;

    const buffer = ctx.createBuffer(1, samples.length, 24000);
    buffer.copyToChannel(samples, 0);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.02, nextStartTimeRef.current);
    src.start(startAt);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.push(src);
    src.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((item) => item !== src);
    };
  };

  const startSession = async () => {
    cleanupSession();
    setErrorMsg(null);
    setInputLog('');
    setOutputLog('');
    setStatus('connecting');

    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const endpoint =
        mode === 'guide'
          ? `${protocol}//${window.location.host}/ws/live-guide?region=${encodeURIComponent(regionSlug)}`
          : `${protocol}//${window.location.host}/ws/live-translate?target=${encodeURIComponent(targetLang)}`;

      const outputCtx = new AudioContext({ sampleRate: 24000 });
      await outputCtx.resume();
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const ws = new WebSocket(endpoint);
      wsRef.current = ws;

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data as string) as {
            ready?: boolean;
            audio?: string;
            inputTranscript?: string;
            outputTranscript?: string;
            interrupted?: boolean;
            error?: string;
            closed?: boolean;
          };

          if (msg.error) {
            setErrorMsg(msg.error);
            setStatus('error');
            return;
          }
          if (msg.ready) {
            setStatus('live');
            const inputCtx = new AudioContext({ sampleRate: 16000 });
            inputCtxRef.current = inputCtx;
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (ev) => {
              const currentWs = wsRef.current;
              if (!currentWs || currentWs.readyState !== WebSocket.OPEN) return;
              const pcmBase64 = float32ToPcm16Base64(ev.inputBuffer.getChannelData(0));
              currentWs.send(JSON.stringify({ audio: pcmBase64 }));
            };

            source.connect(processor);
            processor.connect(inputCtx.destination);
          }
          if (msg.interrupted) {
            stopPlaybackQueue();
          }
          if (msg.audio) {
            schedulePcmPlayback(msg.audio);
          }
          if (msg.inputTranscript) {
            setInputLog((prev) => `${prev}${prev ? ' ' : ''}${msg.inputTranscript}`.slice(-500));
          }
          if (msg.outputTranscript) {
            setOutputLog((prev) => `${prev}${prev ? ' ' : ''}${msg.outputTranscript}`.slice(-700));
          }
          if (msg.closed) {
            cleanupSession();
          }
        } catch {
          // ignore malformed frame
        }
      };

      ws.onerror = () => {
        if (mountedRef.current) {
          setErrorMsg('Unable to connect to the live audio service.');
          setStatus('error');
        }
      };

      ws.onclose = () => {
        if (mountedRef.current && wsRef.current === ws) {
          cleanupSession();
        }
      };
    } catch (err) {
      cleanupSession();
      const msg =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission is required for live audio.'
          : err instanceof Error
            ? err.message
            : 'Unable to start audio session.';
      setErrorMsg(msg);
      setStatus('error');
    }
  };

  const sendTextToGuide = (e: React.FormEvent) => {
    e.preventDefault();
    const text = quickPrompt.trim();
    if (!text || mode !== 'guide') return;
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ text }));
      setInputLog(text);
      setOutputLog('');
      setQuickPrompt('');
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <div
          role="dialog"
          aria-label="Live Voice Guide and Translator"
          className="w-[340px] max-w-[calc(100vw-2.5rem)] rounded-sm border border-outline-variant bg-surface shadow-lg overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3 bg-primary text-on-primary">
            <div className="flex items-center gap-2 min-w-0">
              {mode === 'guide' ? (
                <Headphones className="w-4 h-4 shrink-0 text-antique-gold" aria-hidden="true" />
              ) : (
                <Languages className="w-4 h-4 shrink-0 text-antique-gold" aria-hidden="true" />
              )}
              <span className="font-label text-[13px] font-semibold truncate">
                {mode === 'guide' ? `${regionName} Audio Guide` : 'Live Speech Translator'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                cleanupSession();
                setOpen(false);
              }}
              aria-label="Close voice assistant"
              className="w-7 h-7 inline-flex items-center justify-center rounded-xs hover:bg-on-primary/15 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="p-4 flex flex-col gap-3">
            {/* Mode Switch */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-sm border border-outline-variant bg-surface-container-low">
              <button
                type="button"
                aria-pressed={mode === 'guide'}
                onClick={() => setMode('guide')}
                className={`py-1.5 rounded-xs font-label text-[12px] font-semibold cursor-pointer ${
                  mode === 'guide' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                Voice Guide
              </button>
              <button
                type="button"
                aria-pressed={mode === 'translate'}
                onClick={() => setMode('translate')}
                className={`py-1.5 rounded-xs font-label text-[12px] font-semibold cursor-pointer ${
                  mode === 'translate' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                Live Translate
              </button>
            </div>

            {mode === 'translate' && (
              <label className="flex items-center justify-between gap-2 text-[12px]">
                <span className="font-label font-semibold text-on-surface-variant">Translate speech into</span>
                <select
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="px-2.5 py-1.5 rounded-sm border border-outline-variant bg-surface-container-lowest font-label text-[12px] text-on-surface"
                >
                  {TARGET_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <p className="font-body text-[12px] text-on-surface-variant leading-relaxed">
              {mode === 'guide'
                ? `Speak with the live docent about architecture, routes, cuisine, or seasons in ${regionName}.`
                : 'Speak naturally into your microphone to hear instant speech-to-speech translation.'}
            </p>

            {/* Primary Start / Stop Control */}
            <div className="flex items-center gap-2">
              {status === 'live' || status === 'connecting' ? (
                <button
                  type="button"
                  onClick={cleanupSession}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm border border-primary bg-surface-container-lowest text-primary font-label text-[13px] font-semibold cursor-pointer hover:bg-surface-container"
                >
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                  <span>{status === 'connecting' ? 'Connecting...' : 'Stop Listening'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void startSession()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-on-primary font-label text-[13px] font-semibold cursor-pointer hover:bg-on-primary-container"
                >
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>{mode === 'guide' ? 'Start Voice Guide' : 'Start Translating'}</span>
                </button>
              )}
            </div>

            {mode === 'guide' && status === 'live' && (
              <form onSubmit={sendTextToGuide} className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={quickPrompt}
                  onChange={(e) => setQuickPrompt(e.target.value)}
                  placeholder="Or ask a quick question..."
                  className="flex-1 px-2.5 py-1.5 rounded-sm border border-outline-variant bg-surface-container-lowest text-[12px] text-on-surface"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-sm bg-surface-container border border-outline-variant font-label text-[12px] font-semibold text-primary hover:border-primary cursor-pointer"
                >
                  Ask
                </button>
              </form>
            )}

            {errorMsg && (
              <div className="flex items-start gap-2 rounded-sm border border-primary/30 bg-primary/5 p-2.5 text-[12px] text-primary">
                <MicOff className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            {(inputLog || outputLog) && (
              <div className="rounded-sm border border-outline-variant bg-surface-container-lowest p-3 flex flex-col gap-2 max-h-40 overflow-y-auto text-[12px]">
                {inputLog && (
                  <div>
                    <span className="font-label font-semibold text-on-surface-variant block">Heard</span>
                    <p className="text-on-surface mt-0.5">{inputLog}</p>
                  </div>
                )}
                {outputLog && (
                  <div className={inputLog ? 'pt-2 border-t border-outline-variant/60' : ''}>
                    <span className="font-label font-semibold text-primary block">
                      {mode === 'guide' ? 'Guide' : 'Translation'}
                    </span>
                    <p className="text-on-surface mt-0.5">{outputLog}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Compact Floating Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Open live audio guide and translator"
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-primary text-on-primary border border-antique-gold/50 shadow-md font-label text-[13px] font-semibold whitespace-nowrap cursor-pointer hover:bg-on-primary-container transition-colors"
      >
        <Headphones className="w-4 h-4 text-antique-gold" aria-hidden="true" />
        <span>Voice &amp; Translate</span>
      </button>
    </div>
  );
}
