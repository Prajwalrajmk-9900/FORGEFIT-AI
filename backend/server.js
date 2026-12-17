import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { JWT_SECRET, requireAuth, optionalAuth } from './middleware/auth.js';
import {
  initMongo,
  isMongoConnected,
  sanitizeUser,
  findUserByEmail,
  findUserById,
  createUser,
  updateUserProfile,
  updateUserProgress,
} from './store/userStore.js';

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/forgefit';
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

app.use(helmet());
app.use(cors({ origin: '*' }));
app.use(express.json());

// Attempt MongoDB connection with fast timeout; gracefully fall back to local JSON/in-memory store if unavailable
initMongo(MONGODB_URI);

// Health check
app.get('/api/v1/health', (_req, res) => {
  res.json({
    status: 'ONLINE',
    storage: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
    timestamp: new Date().toISOString(),
  });
});

// Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, profile, dailyProgress } = req.body || {};
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({
        error: 'Name, valid email, and password (min 6 characters) are required.',
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
      name,
      email,
      passwordHash,
      profile,
      dailyProgress,
    });

    const sanitized = sanitizeUser(user);
    const token = jwt.sign({ userId: sanitized.id }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ token, user: sanitized });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed.' });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const sanitized = sanitizeUser(user);
    const token = jwt.sign({ userId: sanitized.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: sanitized });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed.' });
  }
});

// Verified Google OAuth 2.0 Sign-In (Real Gmail Verification)
app.post('/api/auth/google', async (req, res) => {
  try {
    const { credential, profile, dailyProgress } = req.body || {};
    if (!credential) {
      return res.status(400).json({ error: 'Missing Google credential token.' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    if (!payload || !payload.email_verified) {
      return res.status(401).json({ error: 'Gmail account is not verified.' });
    }

    const normalizedEmail = payload.email.trim().toLowerCase();
    const resolvedName = (payload.name && payload.name.trim()) || 'Google Athlete';

    let user = await findUserByEmail(normalizedEmail);
    if (!user) {
      const passwordHash = await bcrypt.hash(`google-oauth-${payload.sub}-${Date.now()}`, 10);
      user = await createUser({
        name: resolvedName,
        email: normalizedEmail,
        passwordHash,
        profile: {
          ...(profile || {}),
          name: resolvedName,
          avatar: payload.picture || undefined,
        },
        dailyProgress,
      });
    } else if (resolvedName && user.name !== resolvedName) {
      user = await updateUserProfile(user._id || user.id, { name: resolvedName });
    }

    const sanitized = sanitizeUser(user);
    const token = jwt.sign({ userId: sanitized.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: sanitized, provider: 'google' });
  } catch (err) {
    console.error('Google OAuth verify error:', err);
    res.status(401).json({ error: 'Invalid or expired Google token.' });
  }
});

// Social OAuth Sign-In (Google, Facebook, Instagram) with real account email & name
app.post('/api/auth/oauth', async (req, res) => {
  try {
    const { provider = 'google', email, name, profile, dailyProgress } = req.body || {};
    const safeProvider = ['google', 'facebook', 'instagram'].includes(provider) ? provider : 'google';
    const providerLabel = safeProvider.charAt(0).toUpperCase() + safeProvider.slice(1);
    const normalizedEmail =
      email && typeof email === 'string' && email.includes('@')
        ? email.trim().toLowerCase()
        : `athlete.${safeProvider}@forgefit.ai`;
    const resolvedName =
      (name && typeof name === 'string' && name.trim()) ||
      (profile?.name && String(profile.name).trim()) ||
      `${providerLabel} Athlete`;

    let user = await findUserByEmail(normalizedEmail);
    if (!user) {
      const passwordHash = await bcrypt.hash(`oauth-${safeProvider}-${Date.now()}`, 10);
      user = await createUser({
        name: resolvedName,
        email: normalizedEmail,
        passwordHash,
        profile: {
          ...(profile || {}),
          name: resolvedName,
        },
        dailyProgress,
      });
    } else if (resolvedName && user.name !== resolvedName) {
      user = await updateUserProfile(user._id || user.id, { name: resolvedName });
    }

    const sanitized = sanitizeUser(user);
    const token = jwt.sign({ userId: sanitized.id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: sanitized, provider: safeProvider });
  } catch (err) {
    console.error('OAuth error:', err);
    res.status(500).json({ error: 'Social authentication failed.' });
  }
});

// Current User
app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await findUserById(req.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('Fetch me error:', err);
    res.status(500).json({ error: 'Failed to load profile.' });
  }
});

// Save Assessment Profile
app.put('/api/user/profile', requireAuth, async (req, res) => {
  try {
    const user = await updateUserProfile(req.userId, req.body || {});
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to save assessment profile.' });
  }
});

// Save Daily Progress
app.put('/api/user/progress', requireAuth, async (req, res) => {
  try {
    const dailyProgress = await updateUserProgress(req.userId, req.body || {});
    if (!dailyProgress) return res.status(404).json({ error: 'User not found.' });
    res.json({ dailyProgress });
  } catch (err) {
    console.error('Update progress error:', err);
    res.status(500).json({ error: 'Failed to save daily progress.' });
  }
});

function buildFallbackCoachingReply(message, profile) {
  const name = profile?.name || 'Athlete';
  const weightKg = Number(profile?.weightKg) || 78;
  const goal = profile?.goal || 'hypertrophy';
  const dietType = profile?.dietType === 'veg' ? 'Vegetarian' : 'Non-Vegetarian';
  const baseCals = weightKg * 33;
  const targetCals =
    goal === 'fat_loss' ? Math.round(baseCals - 450) : goal === 'hypertrophy' ? Math.round(baseCals + 250) : Math.round(baseCals);
  const targetProtein = Math.round(weightKg * 2.1);
  const q = message.toLowerCase();

  if (q.includes('macro') || q.includes('calorie') || q.includes('protein')) {
    return `${name}, at ${weightKg} kg for ${goal.replace('_', ' ')}, aim for ~${targetCals} kcal/day with ${targetProtein}g protein, ${Math.round((targetCals * 0.42) / 4)}g carbs, and ${Math.round((targetCals * 0.25) / 9)}g fats. Split protein across 4 meals (~${Math.round(targetProtein / 4)}g each) using ${dietType === 'Vegetarian' ? 'oats, yogurt, lentils, beans, and tofu' : 'eggs, grilled chicken, yogurt, and rice'}.`;
  }
  if (q.includes('shoulder') || q.includes('pain') || q.includes('alternative')) {
    return `For shoulder-friendly pressing, swap Barbell/Dumbbell Overhead Press for a Landmine Press or Neutral-Grip Incline Dumbbell Press at 30°. Keep elbows tucked ~30° in the scapular plane, control a 3-second eccentric, and add 2–3 sets of face pulls before pressing.`;
  }
  if (q.includes('pre-workout') || q.includes('meal') || q.includes('eat')) {
    return dietType === 'Vegetarian'
      ? `Pre-workout (${name}): 60g rolled oats with 1 tbsp peanut butter and 1 sliced banana 60–90 min before training (~45g carbs, 14g protein) for steady glycogen without GI heaviness.`
      : `Pre-workout (${name}): 2 slices whole-grain toast with 2 scrambled eggs and 1 banana 60–90 min before training, or 150g grilled chicken with 120g steamed rice for sustained energy.`;
  }
  return `ForgeBrain baseline for ${name} (${weightKg} kg • ${goal.replace('_', ' ')} • ${dietType}): Target ~${targetCals} kcal and ${targetProtein}g protein/day across ${profile?.daysPerWeek || 4} training days/week. Prioritize progressive overload at RPE 8–8.5 and ${profile?.sleepTarget || 8}h sleep. (Add a valid GEMINI_API_KEY in backend/.env for live Gemini 2.5 Flash coaching.)`;
}

// ForgeBrain AI Coach Chat Endpoint (gemini-3.6-flash)
app.post('/api/chat', optionalAuth, async (req, res) => {
  try {
    const { message, history = [], userProfile, userContext = {} } = req.body || {};
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Message is required.' });
    }

    let activeProfile = { ...(userProfile || userContext) };
    if (req.userId) {
      const dbUser = await findUserById(req.userId);
      if (dbUser) {
        activeProfile = {
          ...sanitizeUser(dbUser).profile,
          ...activeProfile,
        };
      }
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'PASTE_YOUR_KEY_HERE') {
      return res.json({
        reply: buildFallbackCoachingReply(message, activeProfile),
        fallback: true,
      });
    }

    const goal = activeProfile.goal || 'hypertrophy';
    const weightKg = activeProfile.weightKg || 78;
    const dietPreference =
      activeProfile.dietType === 'veg' ? 'Vegetarian' : 'Non-Vegetarian';

    const systemInstruction = [
      'You are ForgeBrain, an elite precision fitness, biomechanics, and sports nutrition AI coach.',
      `Athlete Profile: Name=${activeProfile.name || 'Athlete'}, Goal=${goal}, Weight=${weightKg}kg, Diet Preference=${dietPreference}, Training Days=${activeProfile.daysPerWeek || 4}/week.`,
      'When giving nutrition advice, prioritize simple, everyday staple foods matching their diet preference (e.g., oats with peanut butter and banana, lentils/beans with rice, tofu stir-fry, yogurt bowls; or scrambled eggs on toast and grilled chicken with rice and vegetables if Non-Vegetarian).',
      'Keep responses crisp, actionable, and concise (under 150 words unless a detailed breakdown is requested).',
    ].join('\n');

    const formattedHistory = Array.isArray(history)
      ? history.slice(-8).map((msg) => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: String(msg.content || '') }],
        }))
      : [];

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents: [...formattedHistory, { role: 'user', parts: [{ text: message }] }],
        generationConfig: {
          temperature: 0.7,
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);
      return res.json({
        reply: buildFallbackCoachingReply(message, activeProfile),
        fallback: true,
      });
    }

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      buildFallbackCoachingReply(message, activeProfile);
    res.json({ reply });
  } catch (err) {
    console.error('ForgeBrain chat error:', err);
    const { message = '', userProfile, userContext = {} } = req.body || {};
    res.json({
      reply: buildFallbackCoachingReply(message, userProfile || userContext),
      fallback: true,
    });
  }
});

function parseMealFallback(mealText) {
  const text = String(mealText || '').toLowerCase();
  const entries = [
    { match: /chicken\s*curry/, name: 'Chicken Curry', cal: 320, p: 28, c: 12, f: 18 },
    { match: /chicken/, name: 'Chicken Breast', cal: 280, p: 52, c: 0, f: 6 },
    { match: /rice/, name: 'Steamed Rice', cal: 260, p: 5, c: 58, f: 1 },
    { match: /chapati|roti/, name: 'Chapati / Roti', cal: 210, p: 6, c: 40, f: 3 },
    { match: /dosa/, name: 'Dosa', cal: 240, p: 6, c: 42, f: 6 },
    { match: /paneer/, name: 'Paneer', cal: 310, p: 21, c: 6, f: 22 },
    { match: /egg/, name: 'Eggs', cal: 220, p: 19, c: 2, f: 15 },
    { match: /protein\s*shake|whey/, name: 'Protein Shake', cal: 160, p: 28, c: 6, f: 2 },
    { match: /oats|oatmeal/, name: 'Oats', cal: 230, p: 8, c: 40, f: 4 },
    { match: /peanut\s*butter/, name: 'Peanut Butter', cal: 190, p: 7, c: 6, f: 16 },
    { match: /banana/, name: 'Banana', cal: 105, p: 1, c: 27, f: 0 },
    { match: /tofu/, name: 'Tofu', cal: 200, p: 22, c: 4, f: 11 },
    { match: /dal|lentil|bean/, name: 'Lentils / Beans', cal: 220, p: 15, c: 38, f: 1 },
    { match: /yogurt|curd|dahi/, name: 'Yogurt Bowl', cal: 150, p: 15, c: 12, f: 4 },
    { match: /toast|bread/, name: 'Whole-Grain Toast', cal: 160, p: 6, c: 30, f: 2 },
  ];

  let calories = 0;
  let protein = 0;
  let carbs = 0;
  let fats = 0;
  const matched = [];

  for (const item of entries) {
    if (item.match.test(text)) {
      calories += item.cal;
      protein += item.p;
      carbs += item.c;
      fats += item.f;
      matched.push(item.name);
    }
  }

  if (matched.length === 0) {
    calories = 420;
    protein = 26;
    carbs = 48;
    fats = 14;
  }

  const cleanLabel = String(mealText || '').trim();
  const displayName =
    cleanLabel.length > 48 ? `${cleanLabel.slice(0, 45).trim()}...` : cleanLabel || matched.join(' + ');

  return {
    id: `custom_${Date.now()}`,
    name: displayName,
    calories: Math.round(calories),
    protein: Math.round(protein),
    carbs: Math.round(carbs),
    fats: Math.round(fats),
    loggedAt: new Date().toISOString(),
  };
}

// ForgeFuel Natural-Language Meal Logger (gemini-3.6-flash + keyword fallback)
app.post('/api/nutrition/log', optionalAuth, async (req, res) => {
  try {
    const { mealText, userProfile = {} } = req.body || {};
    if (!mealText || typeof mealText !== 'string' || !mealText.trim()) {
      return res.status(400).json({ error: 'mealText is required.' });
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey || apiKey === 'PASTE_YOUR_KEY_HERE') {
      return res.json({ meal: parseMealFallback(mealText), fallback: true });
    }

    const prompt = [
      'You are a precision sports nutrition macro estimator.',
      'Estimate the macros for the meal description below. Understand both standard international foods and Indian meals (such as rice, chicken curry, chapati, roti, dosa, paneer, dal, eggs, and protein shakes).',
      `Athlete context: Weight=${userProfile?.weightKg || 78}kg, Goal=${userProfile?.goal || 'hypertrophy'}.`,
      `Meal: "${mealText.trim()}"`,
      'Return ONLY a valid JSON object with exact keys: {"name": string, "calories": number, "protein": number, "carbs": number, "fats": number}.',
    ].join('\n');

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.2,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini nutrition log error:', response.status, errorText);
      return res.json({ meal: parseMealFallback(mealText), fallback: true });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const cleaned = rawText.replace(/```json|```/gi, '').trim();
    const parsed = JSON.parse(cleaned);

    const meal = {
      id: `custom_${Date.now()}`,
      name: String(parsed?.name || mealText.trim()).slice(0, 64),
      calories: Math.max(0, Math.round(Number(parsed?.calories) || 0)),
      protein: Math.max(0, Math.round(Number(parsed?.protein) || 0)),
      carbs: Math.max(0, Math.round(Number(parsed?.carbs) || 0)),
      fats: Math.max(0, Math.round(Number(parsed?.fats) || 0)),
      loggedAt: new Date().toISOString(),
    };

    res.json({ meal });
  } catch (err) {
    console.error('Nutrition log error:', err);
    const { mealText = '' } = req.body || {};
    res.json({ meal: parseMealFallback(mealText), fallback: true });
  }
});

// Fallback JSON error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`ForgeFit AI Backend running on http://localhost:${PORT}`);
});