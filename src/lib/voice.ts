/**
 * Voice engine adapter.
 *
 * Default engine: the browser's Web Speech API. It is the only engine wired in
 * by default because it does not require NyayaMitra to receive or store audio.
 * Note that some browsers (Chromium) perform recognition on the vendor's
 * servers; the app itself never sees an audio blob. This is disclosed in the
 * consent modal and in docs/SECURITY.md.
 *
 * Other engines can be registered by a deployment that has a DPDP-compliant
 * data processing agreement. No vendor endpoint is invented here.
 */

export interface SpeechResultAlternative {
  transcript: string;
  confidence: number;
}

export interface SpeechResult {
  readonly isFinal: boolean;
  readonly length: number;
  readonly [index: number]: SpeechResultAlternative;
}

export interface SpeechResultList {
  readonly length: number;
  readonly [index: number]: SpeechResult;
}

export interface SpeechRecognitionEventLike extends Event {
  readonly resultIndex: number;
  readonly results: SpeechResultList;
}

export interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
  readonly message?: string;
}

export interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((event: Event) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((event: Event) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface SpeechWindow {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export function getSpeechConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const scope = window as unknown as SpeechWindow;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export function speechSupported(): boolean {
  return getSpeechConstructor() !== null;
}

/** Creates a recogniser configured for continuous dictation in one locale. */
export function createRecogniser(locale: string): SpeechRecognitionLike | null {
  const Constructor = getSpeechConstructor();
  if (!Constructor) return null;
  const recogniser = new Constructor();
  recogniser.lang = locale;
  recogniser.continuous = true;
  recogniser.interimResults = true;
  recogniser.maxAlternatives = 1;
  return recogniser;
}

export interface VoiceEngine {
  id: string;
  label: string;
  /** True when the engine keeps audio entirely on-device. */
  onDevice: boolean;
  create: (locale: string) => SpeechRecognitionLike | null;
}

const engines = new Map<string, VoiceEngine>();

export function registerVoiceEngine(engine: VoiceEngine): void {
  engines.set(engine.id, engine);
}

export function getVoiceEngine(id = "web-speech"): VoiceEngine | null {
  return engines.get(id) ?? null;
}

registerVoiceEngine({
  id: "web-speech",
  label: "Browser Web Speech API",
  onDevice: false,
  create: createRecogniser,
});

/** Maps engine error codes to a human message key. */
export function describeSpeechError(code: string): string {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Microphone permission was denied. Allow it in your browser settings, or type instead.";
    case "no-speech":
      return "We did not hear anything. Try again, or type your grievance.";
    case "audio-capture":
      return "No microphone was found. You can still type your grievance.";
    case "network":
      return "Speech recognition needs a network connection in this browser. Type instead if you are offline.";
    case "aborted":
      return "";
    default:
      return "Voice input stopped unexpectedly. You can type instead.";
  }
}
