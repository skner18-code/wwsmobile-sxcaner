import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Menu,
  Settings,
  Send,
  Cpu,
  Search,
  Sparkles,
  Layers,
  Check,
  Copy,
  Trash2,
  ExternalLink,
  Globe,
  Mail,
  Mic,
  MicOff,
  Smartphone,
} from 'lucide-react';
import { SistemobileMark } from './components/BrandLogos';
import {
  MatrixBackdrop,
  BACKGROUND_OPTIONS,
  BACKGROUND_STORAGE_KEY,
  BackgroundPreset,
  isValidBackgroundPreset,
} from './components/MatrixBackdrop';
import { GiaAiPanel } from './components/GiaAiPanel';
import { SxcanerPitchPanel } from './components/SxcanerPitchPanel';
import { SxcanerSimulatorPanel } from './components/SxcanerSimulatorPanel';
import { SxcanerSearchPanel } from './components/SxcanerSearchPanel';
import { DEFAULT_PHONE, DESIGN_TEMPLATES, OFFICIAL_HOME_URL, MSN_DIGITAL_URL } from './data/ecosystemData';

type WorkspaceTab = 'sxcaner-pitch' | 'gia-ai' | 'sxcaner-sim' | 'sxcaner-search';

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

function readSavedBackground(): BackgroundPreset {
  if (typeof window === 'undefined') return 'matrix';
  try {
    const saved = window.localStorage.getItem(BACKGROUND_STORAGE_KEY);
    return isValidBackgroundPreset(saved) ? saved : 'matrix';
  } catch {
    return 'matrix';
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('sxcaner-pitch');
  const [menuOpen, setMenuOpen] = useState(false);

  const [matrixEnabled, setMatrixEnabled] = useState(true);
  const [backgroundPreset, setBackgroundPreset] = useState<BackgroundPreset>(readSavedBackground);
  const [aiConfigured, setAiConfigured] = useState<boolean | null>(null);

  const [audience, setAudience] = useState<'soporte' | 'usuario'>('soporte');
  const [designName, setDesignName] = useState<string>(DESIGN_TEMPLATES[0].designName);
  const [includePortalUrl, setIncludePortalUrl] = useState<boolean>(true);
  const [phoneNumber, setPhoneNumber] = useState<string>(DEFAULT_PHONE);
  const [messageText, setMessageText] = useState<string>(DESIGN_TEMPLATES[0].message);
  const [simulatorTestUri, setSimulatorTestUri] = useState<string | undefined>(undefined);

  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');

  const menuRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data) => {
        setAiConfigured(Boolean(data?.aiConfigured));
      })
      .catch(() => {
        setAiConfigured(false);
      });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BACKGROUND_STORAGE_KEY, backgroundPreset);
    } catch {
      // Ignore storage quota / iframe privacy restrictions
    }
  }, [backgroundPreset]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const showTimedNotice = (text: string) => {
    setStatusNotice(text);
    setTimeout(() => {
      setStatusNotice((curr) => (curr === text ? null : curr));
    }, 3200);
  };

  const sanitizedPhone = useMemo(() => phoneNumber.replace(/[^\d]/g, ''), [phoneNumber]);

  const finalPayloadText = useMemo(() => {
    if (!includePortalUrl) return messageText;
    if (messageText.includes(OFFICIAL_HOME_URL)) return messageText;
    return `${messageText}\n\nPortal: ${OFFICIAL_HOME_URL}`;
  }, [messageText, includePortalUrl]);

  const waMeUrl = useMemo(() => {
    const encoded = encodeURIComponent(finalPayloadText);
    return sanitizedPhone
      ? `https://wa.me/${sanitizedPhone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;
  }, [sanitizedPhone, finalPayloadText]);

  const nativeSchemeUrl = useMemo(() => {
    const encoded = encodeURIComponent(finalPayloadText);
    return sanitizedPhone
      ? `whatsapp://send?phone=${sanitizedPhone}&text=${encoded}`
      : `whatsapp://send?text=${encoded}`;
  }, [sanitizedPhone, finalPayloadText]);

  const handleSelectBackground = (preset: BackgroundPreset) => {
    setBackgroundPreset(preset);
    if (!matrixEnabled) {
      setMatrixEnabled(true);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(waMeUrl);
      setCopiedLink(true);
      showTimedNotice('Enlace de mensajería copiado al portapapeles.');
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      showTimedNotice('No se pudo copiar automáticamente el enlace.');
    }
  };

  const handleClearMessage = () => {
    setMessageText('');
    setMenuOpen(false);
    showTimedNotice('Mensaje limpiado.');
  };

  const handleToggleVoice = () => {
    if (voiceListening) {
      recognitionRef.current?.stop();
      setVoiceListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      showTimedNotice('El dictado por voz no está disponible en este navegador.');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = 'es-ES';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event) => {
        const lastIdx = event.results.length - 1;
        const transcript = event.results[lastIdx]?.[0]?.transcript?.trim();
        if (transcript) {
          if (activeTab === 'gia-ai') {
            setVoiceTranscript(transcript);
          } else {
            setMessageText((prev) => (prev ? `${prev} ${transcript}` : transcript));
          }
          showTimedNotice(`Voz capturada: "${transcript}"`);
        }
      };

      recognition.onerror = () => {
        setVoiceListening(false);
        showTimedNotice('No se pudo capturar audio desde el micrófono.');
      };

      recognition.onend = () => {
        setVoiceListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
      setVoiceListening(true);
      showTimedNotice('Escuchando micrófono en español...');
    } catch {
      setVoiceListening(false);
      showTimedNotice('Permiso de micrófono no disponible.');
    }
  };

  const handleUseAiTextInMain = (text: string) => {
    setMessageText(text);
    setActiveTab('sxcaner-pitch');
  };

  const sectionSubtitle =
    activeTab === 'sxcaner-pitch'
      ? 'Sistemobile DC'
      : activeTab === 'gia-ai'
        ? 'Asistente IA · Gameta/GIA'
        : activeTab === 'sxcaner-sim'
          ? 'Simulador SXcaner - Sistemobile DC'
          : 'Buscador SXcaner';

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-[#090d0b] text-[#e6edf0]">
      <MatrixBackdrop enabled={matrixEnabled} preset={backgroundPreset} />

      {/* Encabezado limpio con botón único de Ajustes */}
      <header className="sticky top-0 z-30 border-b border-[#1c2922] bg-[#0b100d]/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1260px] items-center justify-between gap-4 px-4 py-3 lg:px-6">
          <button
            type="button"
            onClick={() => setActiveTab('sxcaner-pitch')}
            className="flex min-w-0 items-center gap-3 text-left"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#24382d] bg-[#121c16]">
              <SistemobileMark className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-tight text-white">
                wwsmobile sxcaner
              </h1>
              <p className="truncate text-[11px] text-[#8ea197]">{sectionSubtitle}</p>
            </div>
          </button>

          {/* Single Unified Tools & Settings Menu (☰ / ⚙) */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Menú y ajustes de wwsmobile sxcaner"
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition whitespace-nowrap ${
                menuOpen
                  ? 'border-[#3ddc84] bg-[#15261d] text-white'
                  : 'border-[#24382d] bg-[#111714] text-[#e6edf0] hover:border-[#3ddc84]/60 hover:text-white'
              }`}
            >
              <Menu className="h-4 w-4 text-[#3ddc84]" />
              <Settings className="h-4 w-4 text-[#22D3EE]" />
              <span>Ajustes</span>
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Herramientas y ajustes de wwsmobile sxcaner"
                className="absolute right-0 mt-2 w-[330px] max-w-[90vw] max-h-[82vh] overflow-y-auto rounded-xl border border-[#24382d] bg-[#0d1410]/98 p-2.5 shadow-2xl backdrop-blur-xl space-y-3"
              >
                {/* Section 1: Herramientas y Navegación */}
                <div>
                  <div className="px-2 pb-1.5 text-[11px] font-semibold text-[#8ea197]">
                    Herramientas · Sistemobile DC
                  </div>
                  <div className="space-y-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setActiveTab('sxcaner-pitch');
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                        activeTab === 'sxcaner-pitch'
                          ? 'border border-[#2e523e] bg-[#15261d] text-white'
                          : 'text-[#c5d4cc] hover:bg-[#141e18] hover:text-white'
                      }`}
                    >
                      <Send className="h-3.5 w-3.5 text-[#3ddc84]" />
                      <span>Pantalla principal (Envío)</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setActiveTab('gia-ai');
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                        activeTab === 'gia-ai'
                          ? 'border border-[#2e523e] bg-[#15261d] text-white'
                          : 'text-[#c5d4cc] hover:bg-[#141e18] hover:text-white'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
                      <span>Asistente IA · Gameta/GIA</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setSimulatorTestUri(waMeUrl);
                        setActiveTab('sxcaner-sim');
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                        activeTab === 'sxcaner-sim'
                          ? 'border border-[#2e523e] bg-[#15261d] text-white'
                          : 'text-[#c5d4cc] hover:bg-[#141e18] hover:text-white'
                      }`}
                    >
                      <Cpu className="h-3.5 w-3.5 text-[#3ddc84]" />
                      <span>Simulador SXcaner - Sistemobile DC</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setActiveTab('sxcaner-search');
                        setMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition ${
                        activeTab === 'sxcaner-search'
                          ? 'border border-[#2e523e] bg-[#15261d] text-white'
                          : 'text-[#c5d4cc] hover:bg-[#141e18] hover:text-white'
                      }`}
                    >
                      <Search className="h-3.5 w-3.5 text-[#22D3EE]" />
                      <span>Buscador SXcaner</span>
                    </button>
                  </div>
                </div>

                {/* Section 2: Mensajería y Voz */}
                <div className="border-t border-[#1d2b23] pt-2.5">
                  <div className="px-2 pb-1.5 text-[11px] font-semibold text-[#8ea197]">
                    Mensajería y Voz
                  </div>
                  <div className="space-y-1">
                    <a
                      href={nativeSchemeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-[#c5d4cc] transition hover:bg-[#141e18] hover:text-white"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <Smartphone className="h-3.5 w-3.5 text-[#3ddc84]" />
                        <span>Abrir enlace de mensajería</span>
                      </span>
                      <ExternalLink className="h-3 w-3 text-[#7c9086]" />
                    </a>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleCopyLink}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#c5d4cc] transition hover:bg-[#141e18] hover:text-white"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {copiedLink ? (
                          <Check className="h-3.5 w-3.5 text-[#3ddc84]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-[#22D3EE]" />
                        )}
                        <span>{copiedLink ? 'Enlace copiado' : 'Copiar enlace'}</span>
                      </span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleClearMessage}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#c5d4cc] transition hover:bg-[#141e18] hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-amber-300" />
                      <span>Limpiar mensaje</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        handleToggleVoice();
                        setMenuOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[#c5d4cc] transition hover:bg-[#141e18] hover:text-white"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {voiceListening ? (
                          <MicOff className="h-3.5 w-3.5 text-[#3ddc84]" />
                        ) : (
                          <Mic className="h-3.5 w-3.5 text-[#3ddc84]" />
                        )}
                        <span>{voiceListening ? 'Detener dictado (voz)' : 'Dictar por voz (Micrófono)'}</span>
                      </span>
                    </button>
                  </div>
                </div>

                {/* Section 3: Fondos */}
                <div className="border-t border-[#1d2b23] pt-2.5">
                  <div className="flex items-center justify-between px-2 pb-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8ea197]">
                      <Layers className="h-3 w-3 text-[#3ddc84]" />
                      Fondos
                    </span>
                    <button
                      type="button"
                      onClick={() => setMatrixEnabled((prev) => !prev)}
                      className="font-mono text-[11px] text-[#3ddc84] hover:underline"
                    >
                      {matrixEnabled ? 'Pausar' : 'Activar'}
                    </button>
                  </div>
                  <div className="space-y-1">
                    {BACKGROUND_OPTIONS.map((option) => {
                      const isActive = backgroundPreset === option.id && matrixEnabled;
                      const isSelected = backgroundPreset === option.id;
                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          onClick={() => handleSelectBackground(option.id)}
                          className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left transition ${
                            isSelected
                              ? 'border border-[#2e523e] bg-[#15261d] text-white'
                              : 'border border-transparent text-[#c5d4cc] hover:bg-[#141e18] hover:text-white'
                          }`}
                        >
                          <span
                            className="h-5 w-5 shrink-0 rounded border border-white/15"
                            style={{
                              backgroundImage: `linear-gradient(135deg, ${option.swatch[0]}, ${option.swatch[1]})`,
                            }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-medium text-white">
                              {option.label}
                            </div>
                          </div>
                          {isActive ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#3ddc84]" />
                          ) : isSelected ? (
                            <span className="text-[10px] font-mono text-[#8ea197]">Off</span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section 4: Ajustes & Página principal */}
                <div className="border-t border-[#1d2b23] pt-2.5 space-y-2">
                  <div className="px-2 text-[11px] font-semibold text-[#8ea197]">
                    Ajustes · wwsmobile sxcaner
                  </div>
                  <a
                    href={OFFICIAL_HOME_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center justify-between gap-2.5 rounded-lg bg-[#22D3EE] px-3 py-2.5 text-left text-xs font-semibold text-[#061318] transition hover:bg-[#52e0f5]"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <Globe className="h-4 w-4 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate">Entrar a página principal</span>
                        <span className="block truncate font-mono text-[10px] font-medium text-[#0c2730]">
                          {OFFICIAL_HOME_URL}
                        </span>
                      </span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>

                  <a
                    href={MSN_DIGITAL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex w-full items-center justify-between gap-2.5 rounded-lg bg-[#22D3EE] px-3 py-2.5 text-left text-xs font-semibold text-[#061318] transition hover:bg-[#52e0f5]"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2">
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="min-w-0">
                        <span className="block truncate">Entrar a MSN correo digital</span>
                        <span className="block truncate font-mono text-[10px] font-medium text-[#0c2730]">
                          {MSN_DIGITAL_URL}
                        </span>
                      </span>
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Vista principal limpia */}
      <main className="relative z-10 mx-auto w-full max-w-[1260px] flex-1 p-4 lg:p-6">
        {activeTab === 'sxcaner-pitch' && (
          <SxcanerPitchPanel
            audience={audience}
            onChangeAudience={setAudience}
            designName={designName}
            onChangeDesignName={setDesignName}
            includePortalUrl={includePortalUrl}
            onChangeIncludePortalUrl={setIncludePortalUrl}
            messageText={messageText}
            onChangeMessageText={setMessageText}
            phoneNumber={phoneNumber}
            onChangePhoneNumber={setPhoneNumber}
            finalPayloadText={finalPayloadText}
            waMeUrl={waMeUrl}
            statusNotice={statusNotice}
          />
        )}

        {activeTab === 'gia-ai' && (
          <GiaAiPanel
            onSendTextToPitch={handleUseAiTextInMain}
            onBackToMain={() => setActiveTab('sxcaner-pitch')}
            aiConfigured={aiConfigured}
            voiceListening={voiceListening}
            onToggleVoice={handleToggleVoice}
            voiceTranscript={voiceTranscript}
          />
        )}

        {activeTab === 'sxcaner-sim' && (
          <SxcanerSimulatorPanel
            externalUri={simulatorTestUri}
            onJumpToCodeSearch={() => setActiveTab('sxcaner-search')}
            onBackToMain={() => setActiveTab('sxcaner-pitch')}
          />
        )}

        {activeTab === 'sxcaner-search' && (
          <SxcanerSearchPanel onBackToMain={() => setActiveTab('sxcaner-pitch')} />
        )}
      </main>
    </div>
  );
}
