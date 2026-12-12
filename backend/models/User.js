import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    goal: { type: String, default: 'hypertrophy' },
    age: { type: Number, default: 27 },
    weightKg: { type: Number, default: 78 },
    heightCm: { type: Number, default: 175 },
    restingHr: { type: Number, default: 52 },
    daysPerWeek: { type: Number, default: 4 },
    equipment: { type: String, default: 'full_gym' },
    dietType: { type: String, enum: ['veg', 'non_veg'], default: 'non_veg' },
    sleepTarget: { type: Number, default: 8.0 },
  },
  { _id: false }
);

const dailyProgressSchema = new mongoose.Schema(
  {
    completedExercises: { type: [String], default: [] },
    loggedMeals: { type: [String], default: [] },
    lastUpdated: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    profile: { type: profileSchema, default: () => ({}) },
    dailyProgress: { type: dailyProgressSchema, default: () => ({}) },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
