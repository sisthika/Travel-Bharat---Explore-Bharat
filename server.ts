import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';
import { WebSocketServer, type WebSocket } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface CorpusEntry {
  slug: string;
  name: string;
  zone: string;
  type: string;
  capital: string;
  bestTime: string;
  categories: string[];
  text: string;
}

const corpusPath = path.join(__dirname, 'src', 'data', 'searchCorpus.json');
const CORPUS: CorpusEntry[] = JSON.parse(fs.readFileSync(corpusPath, 'utf-8'));
const CORPUS_BY_SLUG = new Map<string, CorpusEntry>(CORPUS.map((entry) => [entry.slug, entry]));

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Module-scope Gemini clients (never instantiated per request)
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey || '',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});
// Live API and Decisions API are v1beta-only (SDK 3.x defaults to v1).
const liveAi = new GoogleGenAI({
  apiKey: apiKey || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});
const decisionsAi = new GoogleGenAI({
  apiKey: apiKey || '',
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

function requireApiKey(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured on the server.',
    });
    return false;
  }
  return true;
}

function getErrorStatus(err: unknown): number {
  const status = (err as { status?: number; code?: number })?.status;
  if (typeof status === 'number' && status >= 400 && status < 600) {
    return status;
  }
  return 500;
}

function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return fallback;
}

function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Lazily cached embeddings for the 36 Indian regions
let corpusEmbeddingsPromise: Promise<Array<{ slug: string; values: number[] }>> | null = null;

async function getCorpusEmbeddings(): Promise<Array<{ slug: string; values: number[] }>> {
  if (corpusEmbeddingsPromise) return corpusEmbeddingsPromise;
  corpusEmbeddingsPromise = (async () => {
    const results: Array<{ slug: string; values: number[] }> = [];
    // Batch in groups of 12 to stay well within request limits
    const batchSize = 12;
    for (let i = 0; i < CORPUS.length; i += batchSize) {
      const slice = CORPUS.slice(i, i + batchSize);
      const response = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: slice.map((item) => item.text),
      });
      const embeddings = response.embeddings ?? [];
      if (embeddings.length !== slice.length) {
        throw new Error('Embedding count mismatch while indexing regions.');
      }
      for (let j = 0; j < slice.length; j += 1) {
        const values = embeddings[j]?.values;
        if (!values || values.length === 0) {
          throw new Error(`Missing embedding vector for ${slice[j].slug}`);
        }
        results.push({ slug: slice[j].slug, values });
      }
    }
    return results;
  })().catch((err) => {
    corpusEmbeddingsPromise = null;
    throw err;
  });
  return corpusEmbeddingsPromise;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const ALLOWED_STYLES = new Map<string, string>([
  ['culture', 'Culture, heritage architecture, museums, and local craft'],
  ['nature', 'Landscapes, wildlife safaris, calm lakes, and slow scenic travel'],
  ['adventure', 'Trekking, high-altitude passes, rafting, or outdoor expeditions'],
  ['family', 'Comfortable family pacing, accessible landmarks, and multi-age appeal'],
  ['solo', 'Independent solo exploration, walkability, heritage cafés, and ease of transit'],
]);

const ALLOWED_TARGET_LANGS = new Set([
  'hi',
  'en',
  'ta',
  'te',
  'bn',
  'mr',
  'gu',
  'kn',
  'ml',
  'pa',
  'or',
  'as',
  'fr',
  'es',
  'de',
  'ja',
]);

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 1. Smart Semantic Search across all 36 regions (gemini-embedding-2)
  app.post('/api/search/semantic', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (rawQuery.length < 2 || rawQuery.length > 240) {
      res.status(400).json({ error: 'Please provide a search query between 2 and 240 characters.' });
      return;
    }

    try {
      const [queryRes, corpusVectors] = await Promise.all([
        ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: [rawQuery],
        }),
        getCorpusEmbeddings(),
      ]);

      const queryVector = queryRes.embeddings?.[0]?.values;
      if (!queryVector || queryVector.length === 0) {
        res.status(502).json({ error: 'Embedding service did not return a vector for this query.' });
        return;
      }

      const ranked = corpusVectors
        .map((item) => ({
          slug: item.slug,
          score: Number(cosineSimilarity(queryVector, item.values).toFixed(4)),
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);

      res.json({ query: rawQuery, results: ranked });
    } catch (err) {
      console.error('[semantic-search] error:', err);
      res.status(getErrorStatus(err)).json({
        error: getErrorMessage(err, 'Unable to run semantic search right now.'),
      });
    }
  });

  // 2. Grounded Live Tips for weather, festivals, and permits (gemini-helium + google_search)
  app.post('/api/dossier/live-tips', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    const slug = typeof req.body?.slug === 'string' ? req.body.slug.trim() : '';
    const region = CORPUS_BY_SLUG.get(slug);
    if (!region) {
      res.status(400).json({ error: 'Invalid region slug.' });
      return;
    }

    const focusRaw = typeof req.body?.focus === 'string' ? req.body.focus.trim() : 'all';
    const focusPromptMap: Record<string, string> = {
      weather: 'current weather conditions, seasonal outlook, and packing advice',
      festivals: 'upcoming major cultural festivals, fairs, or seasonal events over the next few months',
      permits: 'current entry permits (Inner Line Permit, Protected Area Permit, e-permits, safari or monument booking requirements) and key travel advisories',
      all: 'current weather conditions, notable upcoming festivals or seasonal events, and key entry permits or travel advisories',
    };
    const focusDescription = focusPromptMap[focusRaw] || focusPromptMap.all;
    const today = new Date().toISOString().slice(0, 10);

    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: [
          `Today's date is ${today}.`,
          `Provide concise, factual, up-to-date travel briefing notes for ${region.name}, India (${region.type}, capital ${region.capital}).`,
          `Focus on: ${focusDescription}.`,
          `Format your response with clear short headings: "Weather", "Festivals & Events", and "Permits & Advisories" (include only the relevant heading if focused on one topic). Keep bullet points crisp, practical, and grounded strictly in verified web sources. Avoid fluff.`,
        ].join(' '),
        tools: [{ type: 'google_search' }],
        store: false,
      });

      const sourcesByUrl = new Map<string, { url: string; title: string }>();
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  try {
                    const parsed = new URL(ann.url);
                    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                      if (!sourcesByUrl.has(ann.url)) {
                        sourcesByUrl.set(ann.url, {
                          url: ann.url,
                          title: ann.title || parsed.hostname,
                        });
                      }
                    }
                  } catch {
                    // ignore malformed URL annotations
                  }
                }
              }
            }
          }
        }
      }

      const text = interaction.output_text?.trim() || '';
      if (!text) {
        res.status(502).json({ error: 'No grounded briefing was returned for this region.' });
        return;
      }

      res.json({
        slug: region.slug,
        regionName: region.name,
        focus: focusRaw,
        updatedAt: new Date().toISOString(),
        briefing: text,
        sources: Array.from(sourcesByUrl.values()).slice(0, 8),
      });
    } catch (err) {
      console.error('[live-tips] error:', err);
      res.status(getErrorStatus(err)).json({
        error: getErrorMessage(err, 'Unable to fetch live grounded tips right now.'),
      });
    }
  });

  // 3. Calibrated Trip-Fit Scoring (gemini-decision-2 on v1beta)
  app.post('/api/dossier/trip-score', async (req: Request, res: Response) => {
    if (!requireApiKey(res)) return;
    const slug = typeof req.body?.slug === 'string' ? req.body.slug.trim() : '';
    const region = CORPUS_BY_SLUG.get(slug);
    if (!region) {
      res.status(400).json({ error: 'Invalid region slug.' });
      return;
    }

    const monthNum = Number(req.body?.month);
    if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
      res.status(400).json({ error: 'Month must be an integer between 1 and 12.' });
      return;
    }
    const monthName = MONTH_NAMES[monthNum - 1];

    const styleKey = typeof req.body?.style === 'string' ? req.body.style.trim() : 'culture';
    const styleDesc = ALLOWED_STYLES.get(styleKey);
    if (!styleDesc) {
      res.status(400).json({ error: 'Unsupported traveler style.' });
      return;
    }

    try {
      const payload = {
        region: region.name,
        type: region.type,
        zone: `${region.zone} India`,
        capital: region.capital,
        recommendedSeason: region.bestTime,
        categories: region.categories,
        overview: region.text.slice(0, 1200),
        plannedMonth: monthName,
        travelerStyle: styleDesc,
      };

      const seasonCriteria = [
        'Very poor: severe weather, extreme heat, heavy flooding, or major closures.',
        'Below average: uncomfortable climate or reduced access for most travelers.',
        'Mixed shoulder season: manageable trade-offs in weather or crowds.',
        'Good season: generally pleasant weather and reliable access.',
        'Peak ideal season: optimal climate, clear views, and rich cultural timing.',
      ];

      const styleCriteria = [
        'Weak fit: offers very little matching this traveler style.',
        'Modest fit: a few relevant stops, though better known for other themes.',
        'Solid fit: meaningful highlights for this traveler style.',
        'Strong fit: rich, memorable itinerary options matching this style.',
        'Exceptional flagship fit: among India’s standout destinations for this style.',
      ];

      const result = await decisionsAi.decisions.create({
        model: 'gemini-decision-2',
        input: [{ type: 'text', text: JSON.stringify(payload) }],
        questions: {
          season_fit: {
            type: 'score',
            instructions:
              'Based on the Indian region profile and plannedMonth, rate how favorable the weather and travel conditions are in plannedMonth.',
            criteria: seasonCriteria,
          },
          style_match: {
            type: 'score',
            instructions:
              'How well does this Indian region match the stated travelerStyle during plannedMonth?',
            criteria: styleCriteria,
          },
          permit_needed: {
            type: 'noul',
            instructions:
              'Do travelers visiting this Indian region commonly need special entry permits (such as Inner Line Permit, Protected Area Permit, restricted island permit, or mandatory advance wildlife/monument permits)?',
            criteria: {
              true_description: 'Special entry permits or strict advance quota passes are commonly required for key areas.',
              false_description: 'Standard open domestic travel with no special state/regional entry permit required.',
            },
          },
          recommended_pace: {
            type: 'choice',
            instructions:
              'What trip duration best matches a rewarding first visit to this region?',
            criteria: {
              weekend_2_3_days: 'Compact city/UT or single-hub getaway best covered in 2–3 days.',
              classic_4_6_days: 'Balanced regional circuit comfortably explored in 4–6 days.',
              deep_7_plus_days: 'Expansive state or high-altitude terrain rewarding 7 or more days.',
              other: 'Unusual duration requirement.',
            },
          },
        },
      });

      const answers = result.answers;
      if (!answers) {
        res.status(502).json({
          error: 'Decision scoring returned no answers for this request.',
          promptFeedback: result.prompt_feedback ?? null,
        });
        return;
      }

      const seasonAns = answers.season_fit;
      const styleAns = answers.style_match;
      const permitAns = answers.permit_needed;
      const paceAns = answers.recommended_pace;

      if (
        seasonAns?.type !== 'score' ||
        styleAns?.type !== 'score' ||
        permitAns?.type !== 'noul' ||
        paceAns?.type !== 'choice'
      ) {
        res.status(502).json({ error: 'Unexpected answer schema from decision scoring.' });
        return;
      }

      res.json({
        slug: region.slug,
        month: monthNum,
        monthName,
        style: styleKey,
        seasonFit: {
          score: Number(seasonAns.score.toFixed(2)),
          max: seasonCriteria.length - 1,
          confidence: Number(seasonAns.confidence.toFixed(3)),
          label:
            seasonAns.legend?.[String(Math.round(seasonAns.score))] ||
            seasonCriteria[Math.round(seasonAns.score)],
        },
        styleMatch: {
          score: Number(styleAns.score.toFixed(2)),
          max: styleCriteria.length - 1,
          confidence: Number(styleAns.confidence.toFixed(3)),
          label:
            styleAns.legend?.[String(Math.round(styleAns.score))] ||
            styleCriteria[Math.round(styleAns.score)],
        },
        permitProbability: Number(permitAns.noul.toFixed(3)),
        permitConfidence: Number(permitAns.confidence.toFixed(3)),
        recommendedPace: {
          choice: paceAns.choice,
          confidence: Number(paceAns.confidence.toFixed(3)),
          probabilities: paceAns.probabilities,
        },
      });
    } catch (err) {
      console.error('[trip-score] error:', err);
      res.status(getErrorStatus(err)).json({
        error: getErrorMessage(err, 'Unable to compute trip score right now.'),
      });
    }
  });

  // Frontend mounting (Vite middleware in dev, dist/ static in prod)
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

function sendSafeJson(ws: WebSocket, payload: Record<string, unknown>) {
  if (ws.readyState === ws.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function handleLiveGuideConnection(clientWs: WebSocket, url: URL) {
  if (!process.env.GEMINI_API_KEY) {
    sendSafeJson(clientWs, { error: 'GEMINI_API_KEY is not configured on the server.' });
    clientWs.close(1011, 'Missing API key');
    return;
  }

  const slug = url.searchParams.get('region') || 'rajasthan';
  const region = CORPUS_BY_SLUG.get(slug) ?? CORPUS[0];

  let closed = false;
  let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;

  try {
    session = await liveAi.live.connect({
      model: 'gemini-4-live',
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
        },
        systemInstruction: [
          `You are TravelBharat's concise, warm regional audio docent specializing in ${region.name}, India (${region.type}, ${region.zone} India, capital ${region.capital}).`,
          `Answer in crisp, conversational spoken paragraphs (2–4 sentences unless asked for detail).`,
          `Reference these verified atlas facts when helpful: ${region.text.slice(0, 1400)}.`,
          `Remind travelers politely to verify live permits or schedules before departure.`,
        ].join(' '),
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          const content = message.serverContent;
          if (content?.inputTranscription?.text) {
            sendSafeJson(clientWs, { inputTranscript: content.inputTranscription.text });
          }
          if (content?.outputTranscription?.text) {
            sendSafeJson(clientWs, { outputTranscript: content.outputTranscription.text });
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              sendSafeJson(clientWs, { audio: part.inlineData.data });
            }
          }
          if (content?.interrupted) {
            sendSafeJson(clientWs, { interrupted: true });
          }
        },
        onerror: (err) => {
          console.error('[live-guide] Gemini session error:', err);
          sendSafeJson(clientWs, { error: 'Voice guide connection encountered an error.' });
        },
        onclose: () => {
          if (!closed) {
            sendSafeJson(clientWs, { closed: true });
            clientWs.close();
          }
        },
      },
    });

    sendSafeJson(clientWs, { ready: true, mode: 'guide', region: region.name });
  } catch (err) {
    console.error('[live-guide] connect failed:', err);
    sendSafeJson(clientWs, {
      error: getErrorMessage(err, 'Unable to start live voice guide.'),
    });
    clientWs.close(1011, 'Connect failed');
    return;
  }

  clientWs.on('message', (raw) => {
    if (!session) return;
    try {
      const msg = JSON.parse(raw.toString()) as { audio?: unknown; text?: unknown };
      if (typeof msg.audio === 'string' && msg.audio.length > 0 && msg.audio.length < 200_000) {
        session.sendRealtimeInput({
          audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
        });
      } else if (typeof msg.text === 'string' && msg.text.trim().length > 0 && msg.text.length < 500) {
        session.sendRealtimeInput({ text: msg.text.trim() });
      }
    } catch {
      // Ignore malformed client frame
    }
  });

  clientWs.on('close', () => {
    closed = true;
    try {
      session?.close();
    } catch {
      // ignore
    }
  });
}

async function handleLiveTranslateConnection(clientWs: WebSocket, url: URL) {
  if (!process.env.GEMINI_API_KEY) {
    sendSafeJson(clientWs, { error: 'GEMINI_API_KEY is not configured on the server.' });
    clientWs.close(1011, 'Missing API key');
    return;
  }

  const rawTarget = (url.searchParams.get('target') || 'hi').toLowerCase();
  const targetLanguageCode = ALLOWED_TARGET_LANGS.has(rawTarget) ? rawTarget : 'hi';

  let closed = false;
  let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;

  try {
    // Dedicated interpreter pipeline: NO tools, NO thinkingConfig, audio-only input.
    session = await liveAi.live.connect({
      model: 'gemini-4-live-translate',
      config: {
        responseModalities: [Modality.AUDIO],
        inputAudioTranscription: {},
        outputAudioTranscription: {},
        translationConfig: {
          targetLanguageCode,
          echoTargetLanguage: false,
        },
      },
      callbacks: {
        onmessage: (message: LiveServerMessage) => {
          const content = message.serverContent;
          if (content?.inputTranscription?.text) {
            sendSafeJson(clientWs, { inputTranscript: content.inputTranscription.text });
          }
          if (content?.outputTranscription?.text) {
            sendSafeJson(clientWs, { outputTranscript: content.outputTranscription.text });
          }
          for (const part of content?.modelTurn?.parts ?? []) {
            if (part.inlineData?.data) {
              sendSafeJson(clientWs, { audio: part.inlineData.data });
            }
          }
          if (content?.interrupted) {
            sendSafeJson(clientWs, { interrupted: true });
          }
        },
        onerror: (err) => {
          console.error('[live-translate] Gemini session error:', err);
          sendSafeJson(clientWs, { error: 'Live translation session encountered an error.' });
        },
        onclose: () => {
          if (!closed) {
            sendSafeJson(clientWs, { closed: true });
            clientWs.close();
          }
        },
      },
    });

    sendSafeJson(clientWs, { ready: true, mode: 'translate', targetLanguageCode });
  } catch (err) {
    console.error('[live-translate] connect failed:', err);
    sendSafeJson(clientWs, {
      error: getErrorMessage(err, 'Unable to start live translation.'),
    });
    clientWs.close(1011, 'Connect failed');
    return;
  }

  clientWs.on('message', (raw) => {
    if (!session) return;
    try {
      const msg = JSON.parse(raw.toString()) as { audio?: unknown };
      if (typeof msg.audio === 'string' && msg.audio.length > 0 && msg.audio.length < 200_000) {
        session.sendRealtimeInput({
          audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
        });
      }
    } catch {
      // Ignore malformed client frame
    }
  });

  clientWs.on('close', () => {
    closed = true;
    try {
      session?.close();
    } catch {
      // ignore
    }
  });
}

async function main() {
  const app = await createApp();
  const server = http.createServer(app);

  const guideWss = new WebSocketServer({ noServer: true, maxPayload: 256 * 1024 });
  const translateWss = new WebSocketServer({ noServer: true, maxPayload: 256 * 1024 });

  server.on('upgrade', (request, socket, head) => {
    const reqUrl = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    if (reqUrl.pathname === '/ws/live-guide') {
      guideWss.handleUpgrade(request, socket, head, (ws) => {
        void handleLiveGuideConnection(ws, reqUrl);
      });
    } else if (reqUrl.pathname === '/ws/live-translate') {
      translateWss.handleUpgrade(request, socket, head, (ws) => {
        void handleLiveTranslateConnection(ws, reqUrl);
      });
    }
    // Leave other upgrade paths (e.g., Vite HMR) untouched
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`TravelBharat server listening on http://0.0.0.0:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
