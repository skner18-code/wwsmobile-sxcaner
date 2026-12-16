import React from 'react';
import {
  ExternalLink,
  CheckCheck,
  ShieldCheck,
  Eraser,
} from 'lucide-react';
import { SistemobileMark, SxcanerChatMark, GiaSparkMark } from './BrandLogos';
import { DESIGN_TEMPLATES, OFFICIAL_HOME_URL } from '../data/ecosystemData';

interface SxcanerPitchPanelProps {
  audience: 'soporte' | 'usuario';
  onChangeAudience: (val: 'soporte' | 'usuario') => void;
  designName: string;
  onChangeDesignName: (val: string) => void;
  includePortalUrl: boolean;
  onChangeIncludePortalUrl: (val: boolean) => void;
  messageText: string;
  onChangeMessageText: (val: string) => void;
  phoneNumber: string;
  onChangePhoneNumber: (val: string) => void;
  finalPayloadText: string;
  waMeUrl: string;
  statusNotice: string | null;
}

function formatSxcanerChatPreview(text: string): React.ReactNode {
  if (!text.trim()) {
    return (
      <p className="text-[13px] italic text-[#7b9687]">
        Escribe tu mensaje o selecciona una plantilla para previsualizar el envío...
      </p>
    );
  }

  return text.split('\n').map((line, i) => {
    const parts = line.split(/(\*[^*]+\*)/g);
    return (
      <p key={i} className="min-h-[1.25rem] text-[13px] leading-relaxed text-[#e9edef]">
        {parts.map((part, j) => {
          if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
            return (
              <strong key={j} className="font-semibold text-white">
                {part.slice(1, -1)}
              </strong>
            );
          }
          return part;
        })}
      </p>
    );
  });
}

export function SxcanerPitchPanel({
  audience,
  onChangeAudience,
  designName,
  onChangeDesignName,
  includePortalUrl,
  onChangeIncludePortalUrl,
  messageText,
  onChangeMessageText,
  phoneNumber,
  onChangePhoneNumber,
  finalPayloadText,
  waMeUrl,
  statusNotice,
}: SxcanerPitchPanelProps) {
  const sanitizedPhone = phoneNumber.replace(/[^\d]/g, '');

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Columna principal de envío */}
      <div className="flex flex-col gap-4 lg:col-span-7">
        <div className="rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-5 backdrop-blur-sm">
          {/* Título + Selector Soporte/Usuario */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1e2b24] pb-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#243a2d] bg-[#15221a]">
                <SistemobileMark className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-white">
                  wwsmobile sxcaner
                </h2>
                <p className="text-xs text-[#8ea197]">
                  Sistemobile DC · Envío directo de diseño
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 rounded-lg border border-[#223229] bg-[#0b0f0d] p-1">
              <button
                type="button"
                onClick={() => onChangeAudience('soporte')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                  audience === 'soporte'
                    ? 'bg-[#25D366] text-[#051a0d]'
                    : 'text-[#8ea197] hover:text-white'
                }`}
              >
                Soporte
              </button>
              <button
                type="button"
                onClick={() => onChangeAudience('usuario')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                  audience === 'usuario'
                    ? 'bg-[#25D366] text-[#051a0d]'
                    : 'text-[#8ea197] hover:text-white'
                }`}
              >
                Usuario
              </button>
            </div>
          </div>

          {/* Teléfono y Nombre del diseño */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="sxcaner-phone" className="mb-1.5 block text-xs font-medium text-[#b5c7bd]">
                Teléfono destino (opcional)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="sxcaner-phone"
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => onChangePhoneNumber(e.target.value)}
                  placeholder="Código de país + número"
                  className="w-full rounded-lg border border-[#24352c] bg-[#0b0f0d] px-3 py-2 font-mono text-xs text-white placeholder-[#586b61] outline-none focus:border-[#25D366]"
                />
                <button
                  type="button"
                  onClick={() => onChangePhoneNumber('')}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#24352c] bg-[#161f1a] px-2.5 py-2 text-[11px] text-[#a9bdb2] hover:text-white whitespace-nowrap shrink-0"
                  title="Borrar número"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  Limpiar
                </button>
              </div>
              <p className="mt-1 text-[11px] text-[#7c9086]">
                Si lo dejas vacío, se abrirá el selector de contactos para elegir destinatario.
              </p>
            </div>

            <div>
              <label htmlFor="design-name" className="mb-1.5 block text-xs font-medium text-[#b5c7bd]">
                Nombre del diseño
              </label>
              <input
                id="design-name"
                type="text"
                value={designName}
                onChange={(e) => onChangeDesignName(e.target.value)}
                placeholder="Nombre del diseño"
                className="w-full rounded-lg border border-[#24352c] bg-[#0b0f0d] px-3 py-2 text-xs text-white placeholder-[#586b61] outline-none focus:border-[#22D3EE]"
              />
              <label className="mt-2 inline-flex items-center gap-2 text-[11px] text-[#9cb0a5] cursor-pointer">
                <input
                  type="checkbox"
                  checked={includePortalUrl}
                  onChange={(e) => onChangeIncludePortalUrl(e.target.checked)}
                  className="rounded border-[#2c4236] bg-[#0b0f0d] accent-[#25D366]"
                />
                Adjuntar enlace {OFFICIAL_HOME_URL}
              </label>
            </div>
          </div>

          {/* Plantillas */}
          <div className="mt-4">
            <span className="mb-1.5 block text-xs font-medium text-[#b5c7bd]">
              Plantillas
            </span>
            <div className="flex flex-wrap gap-2">
              {DESIGN_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onChangeAudience(tpl.audience);
                    onChangeDesignName(tpl.designName);
                    onChangeMessageText(tpl.message);
                  }}
                  className="rounded-lg border border-[#223229] bg-[#0e1411] px-3 py-1.5 text-xs text-[#b5c7bd] transition hover:border-[#3ddc84]/50 hover:text-white whitespace-nowrap"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mensaje */}
          <div className="mt-4">
            <label htmlFor="sxcaner-message" className="mb-1.5 block text-xs font-medium text-[#b5c7bd]">
              Mensaje
            </label>
            <textarea
              id="sxcaner-message"
              value={messageText}
              onChange={(e) => onChangeMessageText(e.target.value)}
              placeholder="Escribe o dicta tu mensaje para compartir tu diseño..."
              rows={7}
              className="w-full resize-none rounded-lg border border-[#24352c] bg-[#0b0f0d] p-3 text-sm leading-relaxed text-[#e6edf0] placeholder-[#586b61] outline-none focus:border-[#25D366]"
            />
          </div>

          {statusNotice && (
            <p className="mt-3 rounded-lg border border-[#244432] bg-[#102218] px-3 py-2 text-xs text-[#3ddc84]">
              {statusNotice}
            </p>
          )}

          {/* Único botón principal de envío */}
          <div className="mt-5 flex items-center justify-end border-t border-[#1e2b24] pt-4">
            <a
              href={waMeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#051a0d] transition hover:bg-[#33e275] sm:w-auto whitespace-nowrap"
            >
              <SxcanerChatMark className="h-4 w-4" />
              <span>Enviar</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Vista previa de chat estilo Matrix */}
      <div className="flex flex-col lg:col-span-5">
        <div className="rounded-xl border border-[#1f2e26] bg-[#0d1310]/85 p-4 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between text-xs text-[#8ea197]">
            <span>Vista previa de chat · Sistemobile DC</span>
            <span className="font-mono tabular-nums text-[#3ddc84]">
              {sanitizedPhone ? `+${sanitizedPhone}` : 'Selector de contacto'}
            </span>
          </div>

          {/* Marco del chat */}
          <div className="overflow-hidden rounded-xl border border-[#22342a] bg-[#0b141a]">
            {/* Encabezado del chat */}
            <div className="flex items-center justify-between border-b border-[#1c2b33] bg-[#121c22] px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#25D366]/40 bg-[#0d2217]">
                  <SistemobileMark className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                    <span>{audience === 'soporte' ? 'Soporte Sistemobile DC' : 'Usuario Invitado'}</span>
                    <ShieldCheck className="h-3.5 w-3.5 text-[#25D366]" />
                  </div>
                  <div className="text-[11px] text-[#3ddc84]">
                    wwsmobile sxcaner · en línea
                  </div>
                </div>
              </div>
              <SxcanerChatMark className="h-5 w-5" />
            </div>

            {/* Fondo Matrix del chat */}
            <div
              className="relative min-h-[380px] space-y-3 p-4"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 20% 20%, rgba(0, 230, 118, 0.08), transparent 55%), radial-gradient(circle at 80% 80%, rgba(34, 211, 238, 0.07), transparent 50%), linear-gradient(rgba(11, 20, 26, 0.94), rgba(11, 20, 26, 0.94))',
              }}
            >
              {/* Burbuja entrante */}
              <div className="max-w-[85%] rounded-xl rounded-tl-none border border-[#1f2e36] bg-[#17232a] p-3">
                <div className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-[#22D3EE]">
                  <GiaSparkMark className="h-3.5 w-3.5" />
                  <span>Gameta/GIA · SXcaner</span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[#cfdbe1]">
                  {audience === 'soporte'
                    ? 'Hola, aquí el canal de soporte de Sistemobile DC. Envíanos tu diseño de wwsmobile sxcaner para revisarlo.'
                    : '¡Hola! Muéstrame cómo luce tu diseño Matrix de wwsmobile sxcaner y Minomus✹.'}
                </p>
                <div className="mt-1 text-right font-mono text-[10px] tabular-nums text-[#7b8f99]">
                  12:26
                </div>
              </div>

              {/* Burbuja saliente */}
              <div className="ml-auto max-w-[92%] rounded-xl rounded-tr-none border border-[#1c5938] bg-[#0b3b24] p-3.5">
                <div className="mb-2.5 flex items-center justify-between rounded-lg border border-[#1e6a42] bg-[#072617] px-3 py-2">
                  <div className="flex items-center gap-2">
                    <SistemobileMark className="h-4 w-4" />
                    <SxcanerChatMark className="h-4 w-4" />
                    <span className="text-xs font-semibold text-white truncate max-w-[165px]">
                      {designName || 'wwsmobile sxcaner'}
                    </span>
                  </div>
                  <GiaSparkMark className="h-4 w-4 shrink-0" />
                </div>

                <div className="space-y-1">{formatSxcanerChatPreview(finalPayloadText)}</div>

                <div className="mt-2 flex items-center justify-end gap-1 font-mono text-[10px] tabular-nums text-[#9ad9b8]">
                  <span>12:28</span>
                  <CheckCheck className="h-3.5 w-3.5 text-[#53bdeb]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
