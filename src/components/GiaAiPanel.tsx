import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  RotateCcw,
  Copy,
  Check,
  Send,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  ArrowLeft,
  Mic,
  MicOff,
} from 'lucide-react';
import { GiaSparkMark, SistemobileMark, SxcanerChatMark } from './BrandLogos';

export interface GiaChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}

interface GiaAiPanelProps {
  onSendTextToPitch: (text: string) => void;
  onBackToMain: () => void;
  aiConfigured: boolean | null;
  voiceListening: boolean;
  onToggleVoice: () => void;
  voiceTranscript: string;
}

const SUGGESTED_PROMPTS = [
  'Redacta una oferta profesional para presentar nuestro diseño Matrix de wwsmobile sxcaner a soporte',
  'Crea un mensaje atractivo para ofrecer Sistemobile DC y SXcaner a un usuario',
  'Explica cómo Simulador SXcaner - Sistemobile DC valida enlaces wa.me y whatsapp://send con Gadrael',
  'Diseña una estructura de menú de mensajería para MSN Correo Digital y Minomus✹',
];

function renderSimpleMarkdown(text: string): React.ReactNode {
  const blocks = text.split(/(```[\s\S]*?```)/g);
  return blocks.map((block, idx) => {
    if (block.startsWith('```') && block.endsWith('```')) {
      const inner = block.replace(/^```\w*\n?/, '').replace(/```$/, '');
      return (
        <pre
          key={idx}
          className="my-3 overflow-x-auto rounded-lg border border-[#23332a] bg-[#0a0e0c] p-3 font-mono text-xs leading-relaxed text-[#b7f4cf]"
        >
          <code>{inner}</code>
        </pre>
      );
    }

    const lines = block.split('\n');
    return (
      <div key={idx} className="space-y-1.5">
        {lines.map((line, lIdx) => {
          const trimmed = line.trim();
          if (!trimmed) return <div key={lIdx} className="h-1.5" />;

          const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
          const formatted = parts.map((part, pIdx) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <strong key={pIdx} className="font-semibold text-white">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith('*') && part.endsWith('*')) {
              return (
                <em key={pIdx} className="italic text-[#22D3EE]">
                  {part.slice(1, -1)}
                </em>
              );
            }
            if (part.startsWith('`') && part.endsWith('`')) {
              return (
                <code
                  key={pIdx}
                  className="rounded bg-[#1a241f] px-1.5 py-0.5 font-mono text-[12px] text-[#3ddc84]"
                >
                  {part.slice(1, -1)}
                </code>
              );
            }
            return part;
          });

          if (trimmed.startsWith('- ') || trimmed.startsWith('• ')) {
            return (
              <div key={lIdx} className="flex gap-2 pl-1 text-[13.5px] leading-relaxed text-[#d7e2dc]">
                <span className="text-[#3ddc84] select-none">•</span>
                <span>{formatted.slice(0)}</span>
              </div>
            );
          }

          return (
            <p key={lIdx} className="text-[13.5px] leading-relaxed text-[#d7e2dc]">
              {formatted}
            </p>
          );
        })}
      </div>
    );
  });
}

export function GiaAiPanel({
  onSendTextToPitch,
  onBackToMain,
  aiConfigured,
  voiceListening,
  onToggleVoice,
  voiceTranscript,
}: GiaAiPanelProps) {
  const [systemInstruction, setSystemInstruction] = useState(
    'Eres Gameta/GIA, el motor de inteligencia de wwsmobile sxcaner y Sistemobile DC junto a Gadrael, MSN Correo Digital y Minomus✹. Responde siempre en español claro y genera textos listos para enviar por mensajería directa.'
  );
  const [showSystem, setShowSystem] = useState(false);
  const [thinkingLevel, setThinkingLevel] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('LOW');
  const [prompt, setPrompt] = useState('');
  const [messages, setMessages] = useState<GiaChatMessage[]>([
    {
      id: 'init-1',
      role: 'model',
      content:
        'Hola, soy **Gameta/GIA** en **wwsmobile sxcaner** (**Sistemobile DC**). Integro capacidades de **SXcaner**, **MSN Correo Digital**, **Gadrael** y **Minomus✹** con estética Matrix.\n\nPuedo redactar tu propuesta de diseño lista para enviar a soporte o usuarios, o ayudarte a validar rutas en `Simulador SXcaner - Sistemobile DC`. Escribe tu consulta abajo y pulsa **Ejecutar**.',
      timestamp: 'Inicio',
    },
  ]);
  const [streamingContent, setStreamingContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  useEffect(() => {
    if (voiceTranscript) {
      setPrompt((prev) => (prev ? `${prev} ${voiceTranscript}` : voiceTranscript));
    }
  }, [voiceTranscript]);

  const handleCopy = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Omitir fallo de portapapeles
    }
  };

  const handleReset = () => {
    setMessages([
      {
        id: Date.now().toString(),
        role: 'model',
        content:
          'Sesión reiniciada. Soy **Gameta/GIA** de **wwsmobile sxcaner**. Indica qué diseño o mensaje deseas preparar para enviar.',
        timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
    setPrompt('');
    setStreamingContent('');
    setErrorMsg(null);
  };

  const handleRun = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || isLoading) return;

    setErrorMsg(null);
    const userMessage: GiaChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }),
    };

    const nextHistory = [...messages, userMessage];
    setMessages(nextHistory);
    setPrompt('');
    setIsLoading(true);
    setStreamingContent('');

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          systemInstruction,
          thinkingLevel,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Error del servidor (${response.status})`);
      }

      if (!response.body) {
        throw new Error('No se recibió flujo de respuesta del servidor.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() ?? '';

        for (const evt of events) {
          const line = evt.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const parsed = JSON.parse(jsonStr);
            if (parsed.error) {
              throw new Error(parsed.error);
            }
            if (parsed.text) {
              accumulated += parsed.text;
              setStreamingContent(accumulated);
            }
          } catch (innerErr) {
            if (innerErr instanceof Error && innerErr.message !== 'Unexpected end of JSON input') {
              throw innerErr;
            }
          }
        }
      }

      if (accumulated.trim()) {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'model',
            content: accumulated,
            timestamp: new Date().toLocaleTimeString('es-ES', {
              hour: '2-digit',
              minute: '2-digit',
            }),
          },
        ]);
      }
      setStreamingContent('');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Error al conectar con Gameta/GIA · SXcaner.';
      setErrorMsg(message);
      setStreamingContent('');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Panel izquierdo de configuración y prompt Gameta/GIA */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        <div className="rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <GiaSparkMark className="h-5 w-5 shrink-0" />
              <div>
                <h2 className="text-[15px] font-semibold tracking-tight text-white">
                  Asistente IA · Gameta/GIA
                </h2>
                <p className="text-xs text-[#8ea197]">
                  Motor activo: GIA / SXcaner · Respuesta en tiempo real
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onBackToMain}
                className="inline-flex items-center gap-1 rounded-lg border border-[#24362c] bg-[#161f1a] px-2.5 py-1.5 text-xs font-medium text-[#c5d4cc] transition hover:border-[#344e3f] hover:text-white whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Inicio
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#24362c] bg-[#161f1a] px-2.5 py-1.5 text-xs font-medium text-[#c5d4cc] transition hover:border-[#344e3f] hover:text-white whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar
              </button>
            </div>
          </div>

          {aiConfigured === false && (
            <div className="mt-3 flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                <strong>Modo demo local activo (GIA / SXcaner):</strong> la clave del motor
                externo no está configurada en el entorno. Puedes seguir generando propuestas y
                plantillas locales sin bloqueo.
              </span>
            </div>
          )}

          {/* Instrucciones del sistema */}
          <div className="mt-4 border-t border-[#1e2b24] pt-3">
            <button
              type="button"
              onClick={() => setShowSystem((prev) => !prev)}
              className="flex w-full items-center justify-between text-left text-xs font-medium text-[#b5c7bd] transition hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#22D3EE]" />
                Instrucciones del sistema y nivel de análisis
              </span>
              {showSystem ? (
                <ChevronUp className="h-4 w-4 text-[#7c9086]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#7c9086]" />
              )}
            </button>

            {showSystem && (
              <div className="mt-3 space-y-3">
                <div>
                  <div className="mb-1 flex items-center justify-between text-[11px] text-[#83978c]">
                    <span>Directiva de Gameta/GIA</span>
                    <span className="font-mono tabular-nums">{systemInstruction.length} chars</span>
                  </div>
                  <textarea
                    value={systemInstruction}
                    onChange={(e) => setSystemInstruction(e.target.value)}
                    rows={4}
                    className="w-full resize-none rounded-lg border border-[#24352c] bg-[#0b0f0d] p-2.5 text-xs leading-relaxed text-[#d9e5de] outline-none focus:border-[#22D3EE]"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-[11px] text-[#83978c]">
                    Nivel de análisis (GIA / SXcaner)
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[#223229] bg-[#0b0f0d] p-1">
                    {(['LOW', 'MEDIUM', 'HIGH'] as const).map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setThinkingLevel(level)}
                        className={`rounded-md py-1.5 text-xs font-medium transition whitespace-nowrap ${
                          thinkingLevel === level
                            ? 'bg-[#22D3EE] text-[#090d0b]'
                            : 'text-[#8ea197] hover:text-white'
                        }`}
                      >
                        {level === 'LOW' ? 'Rápido' : level === 'MEDIUM' ? 'Equilibrado' : 'Profundo'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Prompt */}
        <div className="flex flex-1 flex-col rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center justify-between">
            <label htmlFor="gia-sxcaner-prompt" className="text-xs font-medium text-[#b5c7bd]">
              Prompt para Gameta/GIA · wwsmobile sxcaner
            </label>
            <div className="flex items-center gap-2 text-[11px] text-[#7c9086]">
              <SistemobileMark className="h-3.5 w-3.5" />
              <span>/</span>
              <SxcanerChatMark className="h-3.5 w-3.5" />
            </div>
          </div>

          <textarea
            id="gia-sxcaner-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                handleRun();
              }
            }}
            placeholder="Ej: Redacta un mensaje persuasivo para presentar nuestro diseño Matrix de wwsmobile sxcaner a soporte..."
            rows={6}
            className="w-full flex-1 resize-none rounded-lg border border-[#24352c] bg-[#0b0f0d] p-3 text-sm leading-relaxed text-[#e6edf0] placeholder-[#586b61] outline-none focus:border-[#00e676]"
          />

          <div className="mt-3 space-y-2">
            <span className="block text-[11px] text-[#7c9086]">Sugerencias rápidas</span>
            <div className="flex flex-col gap-1.5">
              {SUGGESTED_PROMPTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPrompt(item)}
                  className="truncate rounded-lg border border-[#1e2b24] bg-[#0e1411] px-3 py-2 text-left text-xs text-[#a9bdb2] transition hover:border-[#2e4639] hover:text-white"
                  title={item}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#1e2b24] pt-3">
            <button
              type="button"
              onClick={onToggleVoice}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition whitespace-nowrap ${
                voiceListening
                  ? 'border-[#00e676] bg-[#00e676]/15 text-[#3ddc84]'
                  : 'border-[#24352c] bg-[#161f1a] text-[#b5c7bd] hover:text-white'
              }`}
            >
              {voiceListening ? <MicOff className="h-3.5 w-3.5" /> : <Mic className="h-3.5 w-3.5" />}
              {voiceListening ? 'Detener voz' : 'Dictar por voz'}
            </button>

            <button
              type="button"
              onClick={handleRun}
              disabled={isLoading || !prompt.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#22D3EE] px-4 py-2 text-xs font-semibold text-[#081018] transition hover:bg-[#52e0f5] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isLoading ? 'Generando...' : 'Ejecutar'}
            </button>
          </div>
        </div>
      </div>

      {/* Consola de respuesta */}
      <div className="flex flex-col rounded-xl border border-[#1f2e26] bg-[#111714]/85 backdrop-blur-sm lg:col-span-7">
        <div className="flex items-center justify-between border-b border-[#1e2b24] px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white">Consola GIA / SXcaner</span>
            <span className="text-xs text-[#7c9086]">·</span>
            <span className="font-mono text-xs tabular-nums text-[#8ea197]">
              {messages.length} mensajes
            </span>
          </div>
          <span className="text-xs text-[#3ddc84]">Listo para enviar</span>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 max-h-[600px]">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 ${
                  isUser
                    ? 'ml-6 border-[#23322a] bg-[#161f1a]'
                    : 'mr-2 border-[#1f2e26] bg-[#0c110e]'
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold ${
                      isUser ? 'text-[#22D3EE]' : 'text-[#3ddc84]'
                    }`}
                  >
                    {isUser ? 'Usuario' : 'Gameta/GIA · wwsmobile sxcaner'}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[#6d8277]">
                    {msg.timestamp}
                  </span>
                </div>

                <div>{renderSimpleMarkdown(msg.content)}</div>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#1b2720] pt-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(msg.id, msg.content)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#24352c] bg-[#131b16] px-2.5 py-1 text-[11px] font-medium text-[#b5c7bd] transition hover:text-white whitespace-nowrap"
                  >
                    {copiedId === msg.id ? (
                      <>
                        <Check className="h-3 w-3 text-[#3ddc84]" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copiar texto
                      </>
                    )}
                  </button>

                  {!isUser && (
                    <button
                      type="button"
                      onClick={() => onSendTextToPitch(msg.content)}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366]/15 border border-[#25D366]/40 px-2.5 py-1 text-[11px] font-medium text-[#3ddc84] transition hover:bg-[#25D366]/25 whitespace-nowrap"
                    >
                      <Send className="h-3 w-3" />
                      Pasar al envío principal
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {streamingContent && (
            <div className="mr-2 rounded-xl border border-[#264234] bg-[#0c110e] p-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-[#3ddc84]">
                  Gameta/GIA · SXcaner (generando...)
                </span>
              </div>
              <div>{renderSimpleMarkdown(streamingContent)}</div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-xs leading-relaxed text-red-200">
              <div className="mb-1 flex items-center gap-2 font-semibold text-red-300">
                <AlertCircle className="h-4 w-4 shrink-0" />
                No se pudo completar la solicitud
              </div>
              <p>{errorMsg}</p>
            </div>
          )}

          <div ref={endRef} />
        </div>
      </div>
    </div>
  );
}
