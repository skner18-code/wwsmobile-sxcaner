import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapThinkingLevel(level?: string): ThinkingLevel {
  switch (level) {
    case 'HIGH':
      return ThinkingLevel.HIGH;
    case 'MEDIUM':
      return ThinkingLevel.MEDIUM;
    case 'LOW':
    default:
      return ThinkingLevel.LOW;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const ai = getAiClient();
    res.json({
      status: 'ok',
      aiConfigured: Boolean(ai),
      demoMode: !ai,
      agentName: 'wwsmobile sxcaner',
      engine: 'GIA / SXcaner',
      ecosystem: 'Sistemobile DC',
    });
  });

  app.post('/api/ai/chat', async (req, res) => {
    const { messages, systemInstruction, thinkingLevel } = req.body as {
      messages?: Array<{ role: 'user' | 'model'; content: string }>;
      systemInstruction?: string;
      thinkingLevel?: string;
    };

    if (!Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Se requiere al menos un mensaje.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      const lastUserMsg =
        [...messages].reverse().find((m) => m.role === 'user')?.content?.trim() || '';
      const demoReply = [
        '**[Modo demo local — GIA / SXcaner]**',
        'El motor **GIA / SXcaner** está respondiendo en modo de plantilla local para **wwsmobile sxcaner** (**Sistemobile DC**).',
        '',
        `Consulta recibida: *${lastUserMsg.slice(0, 180)}*`,
        '',
        'Propuesta lista para copiar y enviar:',
        '- *Hola!* Te presento *wwsmobile sxcaner* de *Sistemobile DC* y *SXcaner*, con estética Matrix, asistencia *Gameta/GIA* e integración con *MSN Correo Digital* y *Minomus✹*.',
        '- Incluye selector de fondos animados, vista previa interactiva y enlaces directos `wa.me` / `whatsapp://send` validados con *Simulador SXcaner - Sistemobile DC* y *Gadrael*.',
        '- Visita el portal principal: https://wwsmobile.ai.studio',
      ].join('\n');

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.write(`data: ${JSON.stringify({ text: demoReply, demoMode: true })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true, demoMode: true })}\n\n`);
      res.end();
      return;
    }

    const defaultSystemInstruction = [
      'Eres "Gameta/GIA" del motor GIA / SXcaner dentro de la plataforma oficial "wwsmobile sxcaner" (ecosistema Sistemobile, Sistemobile DC, MSN Correo Digital, SXcaner, Gadrael y Minomus✹).',
      'Ayudas al usuario a: (1) redactar propuestas de diseño profesional listas para enviar por mensajería directa a soporte o usuarios, (2) analizar enlaces wa.me y esquemas whatsapp://send en Simulador SXcaner - Sistemobile DC, y (3) diseñar experiencias Matrix.',
      'Responde siempre en español claro, directo y práctico. No menciones marcas ajenas ni presentes ningún canal como mensajería oficial de terceros.',
    ].join(' ');

    const finalSystemInstruction =
      systemInstruction && systemInstruction.trim().length > 0
        ? systemInstruction.trim()
        : defaultSystemInstruction;

    try {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const contents = messages.map((m) => ({
        role: m.role === 'model' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const stream = await ai.models.generateContentStream({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: finalSystemInstruction,
          thinkingConfig: {
            thinkingLevel: mapThinkingLevel(thinkingLevel),
          },
        },
      });

      for await (const chunk of stream) {
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ text })}\n\n`);
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Error al comunicarse con el motor GIA / SXcaner.';
      if (!res.headersSent) {
        res.status(500).json({ error: message });
      } else {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
      }
    }
  });

  app.post('/api/ai/pitch', async (req, res) => {
    const { audience, designName, designSummary, includeLink } = req.body as {
      audience?: 'soporte' | 'usuario';
      designName?: string;
      designSummary?: string;
      includeLink?: string;
    };

    const ai = getAiClient();
    if (!ai) {
      const title = designName || 'wwsmobile sxcaner — Sistemobile DC';
      const greeting =
        audience === 'soporte'
          ? 'Hola equipo de Soporte, les comparto la propuesta técnica'
          : 'Hola! Te comparto mi diseño';
      const demoPitch = [
        `${greeting} *${title}*.`,
        '',
        'Incluye:',
        '- Diseño Matrix propio de Sistemobile DC y SXcaner',
        '- Asistencia Gameta/GIA, seguridad Gadrael, MSN Correo Digital y Minomus✹',
        '- Enlaces directos wa.me y whatsapp://send validados en Simulador SXcaner - Sistemobile DC',
        includeLink ? `\nPortal: ${includeLink}` : '',
        '\nQuedo atento a tus comentarios.',
      ]
        .filter(Boolean)
        .join('\n');

      res.json({
        text: demoPitch,
        demoMode: true,
        notice:
          'Modo demo local activo (GIA / SXcaner). Se generó una plantilla editable.',
      });
      return;
    }

    const prompt = [
      `Redacta un mensaje breve, persuasivo y profesional en español para enviar por mensajería directa a ${
        audience === 'soporte' ? 'Soporte Técnico / Equipo de Diseño' : 'un Usuario / Cliente'
      }.`,
      `Nombre del diseño: ${designName || 'wwsmobile sxcaner — Sistemobile DC'}`,
      `Detalles del diseño: ${
        designSummary ||
        'Diseño Matrix de wwsmobile sxcaner / Sistemobile DC / SXcaner con asistencia Gameta/GIA, MSN Correo Digital, Gadrael y Minomus✹.'
      }`,
      includeLink ? `Incluye este enlace: ${includeLink}` : '',
      'Usa formato de un asterisco para *negrita* y listas limpias, sin encabezados markdown con # y sin mencionar marcas externas. Devuelve únicamente el texto listo para enviar.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Eres Gameta/GIA del motor GIA / SXcaner para wwsmobile sxcaner y Sistemobile DC. Generas mensajes concisos y efectivos sin mencionar marcas externas.',
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      res.json({
        text: response.text ?? '',
        demoMode: false,
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'No se pudo generar la propuesta en GIA / SXcaner.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`wwsmobile sxcaner (GIA / SXcaner) running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
