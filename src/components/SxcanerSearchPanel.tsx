import React, { useState, useMemo } from 'react';
import { Search, ExternalLink, Copy, Check, ArrowLeft } from 'lucide-react';
import { SXCANER_MATCHES, SXCANER_ROUTER_EXCERPT, OFFICIAL_HOME_URL } from '../data/ecosystemData';

interface SxcanerSearchPanelProps {
  onBackToMain: () => void;
}

export function SxcanerSearchPanel({ onBackToMain }: SxcanerSearchPanelProps) {
  const [query, setQuery] = useState('');
  const [activeMatchId, setActiveMatchId] = useState<number>(1);
  const [copiedCode, setCopiedCode] = useState(false);

  const filteredMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SXCANER_MATCHES;
    return SXCANER_MATCHES.filter(
      (m) =>
        m.symbol.toLowerCase().includes(q) ||
        m.summary.toLowerCase().includes(q) ||
        m.snippet.toLowerCase().includes(q)
    );
  }, [query]);

  const codeLines = useMemo(() => SXCANER_ROUTER_EXCERPT.split('\n'), []);

  const handleCopyExcerpt = async () => {
    try {
      await navigator.clipboard.writeText(SXCANER_ROUTER_EXCERPT);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Omitir fallo de portapapeles
    }
  };

  return (
    <div className="space-y-5">
      {/* Encabezado Buscador SXcaner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-5 backdrop-blur-sm">
        <div>
          <div className="text-xs text-[#22D3EE]">
            sistemobile-dc · main · src/sxcaner/SXcanerRouter
          </div>
          <h2 className="mt-1 text-[15px] font-semibold text-white">
            Buscador SXcaner — Sistemobile DC (6 coincidencias)
          </h2>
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

          <a
            href={OFFICIAL_HOME_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#24352c] bg-[#161f1a] px-3 py-2 text-xs font-medium text-[#22D3EE] transition hover:border-[#22D3EE]/50 whitespace-nowrap shrink-0"
          >
            Portal wwsmobile.ai.studio
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Lista de coincidencias */}
        <div className="space-y-3 rounded-xl border border-[#1f2e26] bg-[#111714]/85 p-4 backdrop-blur-sm lg:col-span-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6d8277]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filtrar símbolo, Gadrael, Minomus✹ o SXcaner..."
              className="w-full rounded-lg border border-[#24352c] bg-[#0b0f0d] py-2 pl-9 pr-3 text-xs text-white placeholder-[#586b61] outline-none focus:border-[#22D3EE]"
            />
          </div>

          <div className="space-y-2">
            {filteredMatches.length === 0 ? (
              <div className="rounded-lg border border-[#1d2b23] bg-[#0c110e] p-4 text-xs text-[#83978c]">
                No se encontraron coincidencias para &quot;{query}&quot;.
              </div>
            ) : (
              filteredMatches.map((match) => {
                const active = activeMatchId === match.id;
                return (
                  <button
                    key={match.id}
                    type="button"
                    onClick={() => setActiveMatchId(match.id)}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      active
                        ? 'border-[#22D3EE] bg-[#102327]'
                        : 'border-[#1d2b23] bg-[#0d120f] hover:border-[#2e4639]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#22D3EE]">
                        {match.symbol}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-[#7c9086]">
                        Línea {match.line} · {match.id} de 6
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#a9bdb2]">
                      {match.summary}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Visor de módulo */}
        <div className="flex flex-col rounded-xl border border-[#1f2e26] bg-[#111714]/85 backdrop-blur-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#1e2b24] px-4 py-3">
            <span className="font-mono text-xs text-[#c5d4cc]">SXcanerRouter</span>
            <button
              type="button"
              onClick={handleCopyExcerpt}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#24352c] bg-[#161f1a] px-2.5 py-1 text-[11px] font-medium text-[#b5c7bd] transition hover:text-white whitespace-nowrap"
            >
              {copiedCode ? <Check className="h-3 w-3 text-[#3ddc84]" /> : <Copy className="h-3 w-3" />}
              {copiedCode ? 'Copiado' : 'Copiar código'}
            </button>
          </div>

          <div className="overflow-x-auto bg-[#090d0b] p-4 font-mono text-xs leading-relaxed">
            {codeLines.map((line, index) => {
              const lineNumber = index + 1;
              const isHighlighted =
                line.includes('EXTRA_SISTEMOBILE_ORIGIN') ||
                line.includes('isMessagingDeepLink') ||
                line.includes('GadraelOriginGuard') ||
                line.includes('class SXcanerRouter');
              return (
                <div
                  key={lineNumber}
                  className={`flex gap-4 rounded px-2 py-0.5 ${
                    isHighlighted ? 'bg-[#00e676]/10 text-[#d7f9e6]' : 'text-[#b5c7bd]'
                  }`}
                >
                  <span className="w-8 shrink-0 select-none text-right tabular-nums text-[#586b61]">
                    {lineNumber}
                  </span>
                  <span className="whitespace-pre">{line}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
