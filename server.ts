import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

interface HelperSummary {
  id: string;
  name: string;
  headline: string;
  category: string;
  skills: string[];
  wantsToLearn: string[];
  availability: string;
  distanceKm: number;
  neighborhood: string;
  rating: number;
  completedHelps: number;
  verified: boolean;
  openToExchange: boolean;
  timeCredits: number;
  urgentReady: boolean;
  microHelpItems: string[];
  rateLabel: string;
}

interface ChatHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

function sanitizeHelpers(raw: unknown): HelperSummary[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 40).map((item) => {
    const obj = (item ?? {}) as Record<string, unknown>;
    return {
      id: String(obj.id ?? '').slice(0, 64),
      name: String(obj.name ?? '').slice(0, 80),
      headline: String(obj.headline ?? '').slice(0, 140),
      category: String(obj.category ?? '').slice(0, 60),
      skills: Array.isArray(obj.skills)
        ? obj.skills.slice(0, 10).map((s) => String(s).slice(0, 48))
        : [],
      wantsToLearn: Array.isArray(obj.wantsToLearn)
        ? obj.wantsToLearn.slice(0, 8).map((s) => String(s).slice(0, 48))
        : [],
      availability: String(obj.availability ?? '').slice(0, 80),
      distanceKm: Number.isFinite(Number(obj.distanceKm)) ? Number(obj.distanceKm) : 99,
      neighborhood: String(obj.neighborhood ?? '').slice(0, 60),
      rating: Number.isFinite(Number(obj.rating)) ? Number(obj.rating) : 0,
      completedHelps: Number.isFinite(Number(obj.completedHelps)) ? Number(obj.completedHelps) : 0,
      verified: Boolean(obj.verified),
      openToExchange: Boolean(obj.openToExchange),
      timeCredits: Number.isFinite(Number(obj.timeCredits)) ? Number(obj.timeCredits) : 0,
      urgentReady: Boolean(obj.urgentReady),
      microHelpItems: Array.isArray(obj.microHelpItems)
        ? obj.microHelpItems.slice(0, 8).map((s) => String(s).slice(0, 48))
        : [],
      rateLabel: String(obj.rateLabel ?? '').slice(0, 60),
    };
  }).filter((h) => h.id.length > 0 && h.name.length > 0);
}

function extractApiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string; code?: string | number } | undefined;
  const rawMessage = errObj?.message || (error instanceof Error ? error.message : 'Gemini request failed.');
  const status = typeof errObj?.status === 'number' ? errObj.status : 500;

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Please check the GEMINI_API_KEY configuration in Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI quota reached for now. Please try again shortly or upgrade your key tier in Settings > Secrets.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage.slice(0, 260),
  };
}

const app = express();
app.use(express.json({ limit: '256kb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiConfigured: getGeminiClient() !== null,
  });
});

app.post('/api/ai/match', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured yet. Add it in Settings > Secrets to enable live AI smart matching.',
      code: 'AI_NOT_CONFIGURED',
    });
    return;
  }

  const queryText = typeof req.body?.query === 'string' ? req.body.query.trim().slice(0, 500) : '';
  const userLocation = typeof req.body?.neighborhood === 'string' ? req.body.neighborhood.trim().slice(0, 80) : 'your neighborhood';
  const userSkills = Array.isArray(req.body?.userSkills)
    ? req.body.userSkills.slice(0, 12).map((s: unknown) => String(s).slice(0, 48))
    : [];
  const preferExchange = Boolean(req.body?.preferExchange);
  const urgentMode = Boolean(req.body?.urgentMode);
  const userCredits = Number.isFinite(Number(req.body?.timeCredits)) ? Number(req.body.timeCredits) : 0;
  const helpers = sanitizeHelpers(req.body?.helpers);

  if (!queryText) {
    res.status(400).json({ error: 'Please describe the help or skill you are looking for.' });
    return;
  }
  if (helpers.length === 0) {
    res.json({
      summary: 'No nearby helpers are available right now.',
      inferredCategory: 'All',
      matches: [],
    });
    return;
  }

  const prompt = [
    `User request: "${queryText}"`,
    `User approximate area: ${userLocation}`,
    `User's Time Bank balance: ${userCredits} Time Credits (1 credit = 1 hour of help)`,
    `User's own skills (for possible zero-money skill barter): ${userSkills.length > 0 ? userSkills.join(', ') : 'None listed yet'}`,
    `Urgent 15-min micro-help mode active: ${urgentMode ? 'Yes (strongly prefer urgentReady: true and smallest distanceKm)' : 'No'}`,
    `Prioritize free skill exchange / Time Bank: ${preferExchange ? 'Yes' : 'No (include Time Bank, swaps, and urgent micro-help)'}`,
    `Available helpers JSON:`,
    JSON.stringify(helpers),
    `Select up to 4 best matching helpers based on skill relevance, microHelpItems (if urgent), availability, proximity (lower distanceKm is better), rating, verification, and zero-money Time Bank compatibility.`,
    `Only return helperId values that exist in the provided list.`,
  ].join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction:
        'You are the smart matching engine for NeighbourHelp AI, a hyper-local neighborhood help, zero-money Time Bank (1 Time Credit = 1 hr), and 15-Min Micro-Help platform. Evaluate helper skills, microHelpItems, urgentReady status, availability, approximate distance, and skill-swap compatibility concisely and accurately. Never ask for or reveal exact home addresses. Keep reasons warm, concrete, and under 22 words.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: {
              type: 'string',
              description: 'A single friendly sentence summarizing why these neighbors fit the request.',
            },
            inferredCategory: {
              type: 'string',
              description:
                'One of: Home Tutors, Electricians, Plumbers, Mechanics, Computer Repair, Cooking, Tailoring, Cleaning, Language Learning, Skill Exchange, or All.',
            },
            matches: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  helperId: { type: 'string' },
                  matchScore: { type: 'integer', description: 'Score from 60 to 99.' },
                  reason: { type: 'string', description: 'Concise match explanation referencing skill, distance, or availability.' },
                  exchangeTip: { type: 'string', description: 'Optional short tip if mutual skill exchange fits, otherwise empty string.' },
                },
                required: ['helperId', 'matchScore', 'reason', 'exchangeTip'],
              },
            },
          },
          required: ['summary', 'inferredCategory', 'matches'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(rawText) as {
      summary?: string;
      inferredCategory?: string;
      matches?: Array<{
        helperId: string;
        matchScore: number;
        reason: string;
        exchangeTip?: string;
      }>;
    };

    const validIds = new Set(helpers.map((h) => h.id));
    const matches = Array.isArray(parsed.matches)
      ? parsed.matches
          .filter((m) => m && validIds.has(String(m.helperId)))
          .slice(0, 5)
          .map((m) => ({
            helperId: String(m.helperId),
            matchScore: Math.min(99, Math.max(55, Math.round(Number(m.matchScore) || 80))),
            reason: String(m.reason ?? '').slice(0, 180),
            exchangeTip: String(m.exchangeTip ?? '').slice(0, 160),
          }))
      : [];

    res.json({
      summary: String(parsed.summary ?? 'Here are the strongest matches near you.').slice(0, 260),
      inferredCategory: String(parsed.inferredCategory ?? 'All').slice(0, 60),
      matches,
    });
  } catch (error) {
    const info = extractApiError(error);
    console.error('AI Match Error:', info.message);
    res.status(info.status).json({ error: info.message });
  }
});

app.post('/api/ai/chat', async (req, res) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_API_KEY is not configured yet. Add it in Settings > Secrets to chat with Neighbour AI.',
      code: 'AI_NOT_CONFIGURED',
    });
    return;
  }

  const message = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 800) : '';
  const historyRaw = Array.isArray(req.body?.history) ? req.body.history : [];
  const history: ChatHistoryItem[] = historyRaw
    .slice(-10)
    .map((m: unknown) => {
      const obj = (m ?? {}) as Record<string, unknown>;
      return {
        role: obj.role === 'assistant' ? 'assistant' : 'user',
        text: String(obj.text ?? '').slice(0, 600),
      };
    })
    .filter((m: ChatHistoryItem) => m.text.trim().length > 0);

  const userProfile = (req.body?.userProfile ?? {}) as Record<string, unknown>;
  const userName = String(userProfile.name ?? 'Neighbor').slice(0, 60);
  const userNeighborhood = String(userProfile.neighborhood ?? 'Maple Heights').slice(0, 60);
  const userCredits = Number.isFinite(Number(userProfile.timeCredits)) ? Number(userProfile.timeCredits) : 0;
  const userSkills = Array.isArray(userProfile.skillsOffered)
    ? userProfile.skillsOffered.slice(0, 12).map((s: unknown) => String(s).slice(0, 48))
    : [];
  const helpers = sanitizeHelpers(req.body?.helpers);

  if (!message) {
    res.status(400).json({ error: 'Message cannot be empty.' });
    return;
  }

  const transcript = history
    .map((item) => `${item.role === 'user' ? 'User' : 'Neighbour AI'}: ${item.text}`)
    .join('\n');

  const prompt = [
    `Active User: ${userName} in ${userNeighborhood} (approximate area only).`,
    `User's Time Bank Balance: ${userCredits} Time Credits (1 credit = 1 hour of helping a neighbor).`,
    `User's Offered Skills: ${userSkills.length > 0 ? userSkills.join(', ') : 'None listed yet'}`,
    `Current Nearby Helpers Directory (only recommend helper IDs from this list):`,
    JSON.stringify(helpers),
    transcript ? `\nRecent Conversation:\n${transcript}` : '',
    `\nLatest User Message: ${message}`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const interaction = await ai.interactions.create({
      model: MODEL_NAME,
      input: prompt,
      system_instruction:
        'You are Neighbour AI, the warm, practical neighborhood assistant inside NeighbourHelp AI. Help users find nearby helpers, use the zero-money Time Bank (1 Time Credit = 1 hour of helping), and find 15-Min Micro-Help / Urgent responders (charger borrow, bike jump-start, medicine pickup, elderly check-in). Never ask for or reveal exact home addresses—always remind users to meet in safe public spots or share approximate areas until comfortable. Keep replies clear, friendly, and concise (2 to 4 short sentences). Recommend up to 3 relevant helperId values from the provided directory whenever applicable. Suggest 2 to 3 helpful short follow-up prompts.',
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: {
              type: 'string',
              description: 'Warm, concise assistant response.',
            },
            recommendedHelperIds: {
              type: 'array',
              items: { type: 'string' },
              description: 'Up to 3 helperId strings from the directory.',
            },
            suggestedAction: {
              type: 'string',
              description: 'One short actionable suggestion (e.g., propose a coding-for-Spanish exchange). Empty string if none.',
            },
            followUpPrompts: {
              type: 'array',
              items: { type: 'string' },
              description: '2 to 3 short clickable follow-up prompts under 45 chars each.',
            },
          },
          required: ['reply', 'recommendedHelperIds', 'suggestedAction', 'followUpPrompts'],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || '{}';
    const parsed = JSON.parse(rawText) as {
      reply?: string;
      recommendedHelperIds?: string[];
      suggestedAction?: string;
      followUpPrompts?: string[];
    };

    const validIds = new Set(helpers.map((h) => h.id));
    const recommendedHelperIds = Array.isArray(parsed.recommendedHelperIds)
      ? parsed.recommendedHelperIds.map(String).filter((id) => validIds.has(id)).slice(0, 3)
      : [];

    const followUpPrompts = Array.isArray(parsed.followUpPrompts)
      ? parsed.followUpPrompts.map((p) => String(p).slice(0, 60)).filter(Boolean).slice(0, 3)
      : [];

    res.json({
      reply: String(parsed.reply ?? 'I can help connect you with trusted neighbors nearby. What would you like help with?').slice(0, 1200),
      recommendedHelperIds,
      suggestedAction: String(parsed.suggestedAction ?? '').slice(0, 180),
      followUpPrompts,
    });
  } catch (error) {
    const info = extractApiError(error);
    console.error('AI Chat Error:', info.message);
    res.status(info.status).json({ error: info.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NeighbourHelp AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
