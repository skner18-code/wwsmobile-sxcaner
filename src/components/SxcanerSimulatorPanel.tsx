import React, { useState, useEffect } from 'react';
import {
  Play,
  ShieldCheck,
  ShieldAlert,
  Terminal,
  ExternalLink,
  Copy,
  Check,
  FileCode,
  ArrowLeft,
} from 'lucide-react';
import {
  SXCANER_ROUTER_EXCERPT,
  SXCANER_ROUTE_CASES,
  SxcanerRouteCase,
} from '../data/ecosystemData';
import { SistemobileMark, SxcanerChatMark } from './BrandLogos';

interface SxcanerSimulatorPanelProps {
  externalUri?: string;
  onJumpToCodeSearch: () => void;
  onBackToMain: () => void;
}

interface LogEntry {
  source: string;
  message: string;
  tone: 'neutral' | 'success' | 'warning';
}

export function SxcanerSimulatorPanel({
  externalUri,
  onJumpToCodeSearch,
  onBackToMain,
}: SxcanerSimulatorPanelProps) {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(SXCANER_ROUTE_CASES[0].id);
  const [action, setAction] = useState<string>(SXCANER_ROUTE_CASES[0].action);
  const [uri, setUri] = useState<string>(externalUri || SXCANER_ROUTE_CASES[0].uri);
  const [targetChannel, setTargetChannel] = useState<string>(SXCANER_ROUTE_CASES[0].targetChannel);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [evaluationStatus, setEvaluationStatus] = useState<'idle' | 'dispatched' | 'sanitized'>('idle');
  const [copiedCmd, setCopiedCmd] = useState(false);

  useEffect(() => {
    if (externalUri) {
      setUri(externalUri);
      setAction('sxcaner.intent.action.OPEN_CHAT');
      setTargetChannel('mensajeria.directa');
      runEvaluation('sxcaner.intent.action.OPEN_CHAT', externalUri, 'mensajeria.directa');
    }
  }, [externalUri]);

  const applyPreset = (preset: SxcanerRouteCase) => {
    setSelectedPresetId(preset.id);
    setAction(preset.action);
    setUri(preset.uri);
    setTargetChannel(preset.targetChannel);
    setEvaluationStatus('idle');
    setLogs([]);
  };

  const runEvaluation = (act: string, targetUri: string, channel: string) => {
    const trimmedUri = targetUri.trim();
    const isWaMe = /^https:\/\/(www\.)?wa\.me\//i.test(trimmedUri);
    const isWaScheme = /^whatsapp:\/\//i.test(trimmedUri);
    const isMalicious = /^content:\/\//i.test(trimmedUri) || trimmedUri.includes('bloqueado');

    if (isMalicious) {
      setEvaluationStatus('sanitized');
      setLogs([
        { source: 'SXcanerRouter', message: `Evaluando paquete entrante: action=${act}`, tone: 'neutral' },
        { source: 'SXcanerRouter', message: `URI recibida: ${trimmedUri}`, tone: 'warning' },
        {
          source: 'GadraelGuard',
          message: 'Origen sin firma de Sistemobile DC. Eliminando EXTRA_SISTEMOBILE_ORIGIN.',
          tone: 'warning',
        },
        {
          source: 'Minomus✹',
          message: 'Despacho detenido por política de seguridad de Simulador SXcaner - Sistemobile DC.',
          tone: 'warning',
        },
      ]);
      return;
    }

    const validMatch = isWaMe || isWaScheme;
    setEvaluationStatus(validMatch ? 'dispatched' : 'sanitized');
    setLogs([
      { source: 'SXcanerRouter', message: `Evaluando solicitud saliente: action=${act}`, tone: 'neutral' },
      { source: 'SXcanerRouter', message: `URI recibida: ${trimmedUri}`, tone: 'neutral' },
      {
        source: 'SXcanerRouter',
        message: `Verificando isMessagingDeepLink(): enlaceValido=${String(validMatch)}, canal=${channel}`,
        tone: validMatch ? 'success' : 'warning',
      },
      {
        source: 'GadraelGuard',
        message: 'Sanitizando atributos internos de Sistemobile DC antes de abrir enlace externo',
        tone: 'neutral',
      },
      {
        source: 'Minomus✹',
        message: `Despacho preparado con sello SXcaner -> ${channel}`,
        tone: validMatch ? 'success' : 'neutral',
      },
    ]);
  };

  const dispatchCommand = `sxcaner-cli dispatch --action ${action} --uri "${uri}" --canal ${targetChannel}`;

  const handleCopyCmd = async () => {
    try {
      await navigator.clipboard.writeText(dispatchCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1800);
    } catch {
      // Omitir fallo de portapapeles
    }
  };

  const isLaunchableMessagingUrl =
    /^https:\/\/(www\.)?wa\.me\//i.test(uri.trim()) || /^whatsapp:\/\//i.test(uri.trim());

  return (
    <div className="space-y-5">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-5 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#243a2d] bg-[#15221a]">
            <SistemobileMark className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-[15px] font-semibold text-white">
              Simulador SXcaner - Sistemobile DC
            </h2>
            <p className="text-xs text-[#8ea197]">
              Valida, sanitiza y despacha enlaces wa.me y whatsapp:// con protección Gadrael y Minomus✹
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBackToMain}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#24352c] bg-[#161f1a] px-3 py-2 text-xs font-medium text-[#c5d4cc] transition hover:border-[#3ddc84]/50 hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Pantalla principal
          </button>
          <button
            type="button"
            onClick={onJumpToCodeSearch}
            className="inline-flex items-center gap-2 rounded-lg border border-[#24352c] bg-[#161f1a] px-3.5 py-2 text-xs font-medium text-[#c5d4cc] transition hover:border-[#3ddc84]/50 hover:text-white whitespace-nowrap shrink-0"
          >
            <FileCode className="h-4 w-4 text-[#3ddc84]" />
            Buscador SXcaner (6 Coincidencias)
          </button>
        </div>
      </div>

      {/* Casos predefinidos */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {SXCANER_ROUTE_CASES.map((preset) => {
          const active = selectedPresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`rounded-xl border p-4 text-left transition ${
                active
                  ? 'border-[#3ddc84] bg-[#132018]/90 backdrop-blur-sm'
                  : 'border-[#1f2e26] bg-[#111714]/85 backdrop-blur-sm hover:border-[#2e4639]'
              }`}
            >
              <div className="text-sm font-semibold text-white">{preset.title}</div>
              <div className="mt-1 truncate font-mono text-xs text-[#3ddc84]">
                {preset.subtitle}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#92a59a]">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Parámetros y trazado de validación */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-5 backdrop-blur-sm lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#22D3EE]">
            <Terminal className="h-4 w-4" />
            Parámetros de Simulador SXcaner - Sistemobile DC
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-[#9cb0a5]">Acción SXcaner</label>
              <input
                type="text"
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full rounded-lg border border-[#24352c] bg-[#0b0f0d] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#22D3EE]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#9cb0a5]">
                URI de destino (wa.me, whatsapp:// o enlace directo)
              </label>
              <input
                type="text"
                value={uri}
                onChange={(e) => setUri(e.target.value)}
                className="w-full rounded-lg border border-[#24352c] bg-[#0b0f0d] px-3 py-2 font-mono text-xs text-[#3ddc84] outline-none focus:border-[#3ddc84]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[#9cb0a5]">
                Canal de Destino (Sistemobile DC)
              </label>
              <select
                value={targetChannel}
                onChange={(e) => setTargetChannel(e.target.value)}
                className="w-full rounded-lg border border-[#24352c] bg-[#0b0f0d] px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#22D3EE]"
              >
                <option value="mensajeria.directa">mensajeria.directa (Enlace wa.me / móvil)</option>
                <option value="msn.correo.digital">msn.correo.digital (MSN Correo Digital)</option>
                <option value="sistemobile.dc">sistemobile.dc (Canal Sistemobile DC)</option>
              </select>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs text-[#9cb0a5]">
                <span>Comando de consola SXcaner</span>
                <button
                  type="button"
                  onClick={handleCopyCmd}
                  className="inline-flex items-center gap-1 text-[11px] text-[#22D3EE] hover:underline"
                >
                  {copiedCmd ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedCmd ? 'Copiado' : 'Copiar comando'}
                </button>
              </div>
              <div className="overflow-x-auto rounded-lg border border-[#1f2e26] bg-[#090d0b] px-3 py-2.5 font-mono text-[11px] text-[#cfdbe1]">
                {dispatchCommand}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => runEvaluation(action, uri, targetChannel)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-[#051a0d] transition hover:bg-[#33e275] whitespace-nowrap"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Ejecutar en Simulador SXcaner
            </button>

            {isLaunchableMessagingUrl && (
              <a
                href={uri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#25D366]/40 bg-[#15221a] px-4 py-2.5 text-xs font-medium text-[#3ddc84] transition hover:bg-[#1c2f23] whitespace-nowrap"
              >
                <SxcanerChatMark className="h-4 w-4" />
                Abrir enlace de mensajería
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Trazado de evaluación */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <div className="flex-1 rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-5 backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">
                Trazado de Validación · Gadrael
              </span>
              {evaluationStatus === 'dispatched' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3ddc84]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Despachado
                </span>
              )}
              {evaluationStatus === 'sanitized' && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-300">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Sanitizado / Bloqueado
                </span>
              )}
            </div>

            <div className="min-h-[180px] rounded-lg border border-[#1d2b23] bg-[#090d0b] p-3.5 font-mono text-[11.5px] leading-relaxed">
              {logs.length === 0 ? (
                <p className="text-[#697f73]">
                  Pulsa &quot;Ejecutar en Simulador SXcaner&quot; para validar el enlace en Sistemobile DC.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {logs.map((entry, idx) => (
                    <div
                      key={idx}
                      className={
                        entry.tone === 'success'
                          ? 'text-[#3ddc84]'
                          : entry.tone === 'warning'
                            ? 'text-amber-300'
                            : 'text-[#b5c7bd]'
                      }
                    >
                      <span className="text-[#6d8277]">[{entry.source}]</span> {entry.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-4 backdrop-blur-sm">
            <div className="mb-2 text-xs font-medium text-[#9cb0a5]">
              Regla activa (SXcanerRouter)
            </div>
            <pre className="overflow-x-auto rounded-lg border border-[#1d2b23] bg-[#090d0b] p-3 font-mono text-[11px] leading-relaxed text-[#22D3EE]">
              {SXCANER_ROUTER_EXCERPT.split('\n').slice(19).join('\n')}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
