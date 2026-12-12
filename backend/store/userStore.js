import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

let mongoose = null;
let User = null;

export async function initMongo(uri) {
  try {
    const mongooseMod = await import('mongoose');
    mongoose = mongooseMod.default;
    const userMod = await import('../models/User.js');
    User = userMod.default;
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    console.log('Connected to MongoDB');
    return true;
  } catch (err) {
    console.warn(`MongoDB unavailable (${err.message}). Using local JSON/in-memory store fallback.`);
    return false;
  }
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

let memoryUsers = [];

function loadFallbackUsers() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const raw = fs.readFileSync(USERS_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryUsers = parsed;
      }
    }
  } catch {
    memoryUsers = [];
  }
}

function saveFallbackUsers() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(USERS_FILE, JSON.stringify(memoryUsers, null, 2), 'utf-8');
  } catch (err) {
    console.warn('Could not persist fallback users.json:', err.message);
  }
}

loadFallbackUsers();

export function isMongoConnected() {
  return Boolean(mongoose && User && mongoose.connection?.readyState === 1);
}

export function sanitizeUser(user) {
  const rawProfile = user.profile?.toObject ? user.profile.toObject() : user.profile || {};
  const rawProgress = user.dailyProgress?.toObject
    ? user.dailyProgress.toObject()
    : user.dailyProgress || { completedExercises: [], loggedMeals: [] };

  return {
    id: (user._id || user.id).toString(),
    name: user.name,
    email: user.email,
    profile: {
      goal: 'hypertrophy',
      age: 27,
      weightKg: 78,
      heightCm: 175,
      restingHr: 52,
      daysPerWeek: 4,
      equipment: 'full_gym',
      dietType: 'non_veg',
      sleepTarget: 8.0,
      ...rawProfile,
      name: user.name,
    },
    dailyProgress: {
      completedExercises: rawProgress.completedExercises || [],
      loggedMeals: rawProgress.loggedMeals || [],
      lastUpdated: rawProgress.lastUpdated || new Date().toISOString(),
    },
  };
}

export async function findUserByEmail(email) {
  const normalized = email.toLowerCase().trim();
  if (isMongoConnected()) {
    return User.findOne({ email: normalized });
  }
  return memoryUsers.find((u) => u.email === normalized) || null;
}

export async function findUserById(id) {
  if (isMongoConnected()) {
    return User.findById(id);
  }
  return memoryUsers.find((u) => u.id === id) || null;
}

export async function createUser({ name, email, passwordHash, profile, dailyProgress }) {
  const normalized = email.toLowerCase().trim();
  if (isMongoConnected()) {
    return User.create({
      name: name.trim(),
      email: normalized,
      passwordHash,
      profile: profile || {},
      dailyProgress: dailyProgress || {},
    });
  }

  const newUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalized,
    passwordHash,
    profile: {
      goal: 'hypertrophy',
      age: 27,
      weightKg: 78,
      heightCm: 175,
      restingHr: 52,
      daysPerWeek: 4,
      equipment: 'full_gym',
      dietType: 'non_veg',
      sleepTarget: 8.0,
      ...(profile || {}),
    },
    dailyProgress: {
      completedExercises: dailyProgress?.completedExercises || [],
      loggedMeals: dailyProgress?.loggedMeals || [],
      lastUpdated: new Date().toISOString(),
    },
  };

  memoryUsers.push(newUser);
  saveFallbackUsers();
  return newUser;
}

export async function updateUserProfile(userId, { name, ...profileFields }) {
  if (isMongoConnected()) {
    const user = await User.findById(userId);
    if (!user) return null;
    if (name && typeof name === 'string') user.name = name.trim();
    user.profile = {
      ...(user.profile?.toObject ? user.profile.toObject() : user.profile),
      ...profileFields,
    };
    await user.save();
    return user;
  }

  const user = memoryUsers.find((u) => u.id === userId);
  if (!user) return null;
  if (name && typeof name === 'string') user.name = name.trim();
  user.profile = { ...user.profile, ...profileFields };
  saveFallbackUsers();
  return user;
}

export async function updateUserProgress(userId, { completedExercises, loggedMeals }) {
  if (isMongoConnected()) {
    const user = await User.findById(userId);
    if (!user) return null;
    if (Array.isArray(completedExercises)) {
      user.dailyProgress.completedExercises = completedExercises;
    }
    if (Array.isArray(loggedMeals)) {
      user.dailyProgress.loggedMeals = loggedMeals;
    }
    user.dailyProgress.lastUpdated = new Date();
    await user.save();
    return user.dailyProgress;
  }

  const user = memoryUsers.find((u) => u.id === userId);
  if (!user) return null;
  if (Array.isArray(completedExercises)) {
    user.dailyProgress.completedExercises = completedExercises;
  }
  if (Array.isArray(loggedMeals)) {
    user.dailyProgress.loggedMeals = loggedMeals;
  }
  user.dailyProgress.lastUpdated = new Date().toISOString();
  saveFallbackUsers();
  return user.dailyProgress;
}
