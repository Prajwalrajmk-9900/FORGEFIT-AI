import React, { useState, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import AssessmentFlow from './components/AssessmentFlow';
import AuthModal from './components/AuthModal';
import DashboardLayout from './components/dashboard/DashboardLayout';
import DashboardOverview from './components/dashboard/DashboardOverview';
import ForgeBrainDrawer from './components/dashboard/ForgeBrainDrawer';
import WorkoutView from './components/workout/WorkoutView';
import NutritionView, { generateMealPlan } from './components/nutrition/NutritionView';
import { parseJsonSafe } from './utils/safeJson';
import { generatePersonalizedPlan } from './utils/workoutEngine';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const PAGE_TRANSITION = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -14 },
  transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
};

export default function App() {
  const [view, setView] = useState('landing'); // 'landing' | 'assessment' | 'dashboard'
  const [dashboardTab, setDashboardTab] = useState('overview'); // 'overview' | 'workout' | 'nutrition'
  const [theme, setTheme] = useState(() => localStorage.getItem('forgefit_theme') || 'dark'); // 'dark' | 'light'

  const [token, setToken] = useState(() => localStorage.getItem('forgefit_token') || '');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('forgefit_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [coachDrawerOpen, setCoachDrawerOpen] = useState(false);

  const [profile, setProfile] = useState({
    name: 'Alex',
    goal: 'hypertrophy',
    age: 27,
    weightKg: 78,
    heightCm: 175,
    restingHr: 52,
    daysPerWeek: 4,
    equipment: 'full_gym',
    dietType: 'non_veg',
    sleepTarget: 8.0,
  });

  const [completedExercises, setCompletedExercises] = useState(['ex1']);
  const [loggedMeals, setLoggedMeals] = useState(['meal1']);
  const todayStorageKey = `forgefit_logged_meals_${new Date().toISOString().slice(0, 10)}`;
  const [customLoggedMeals, setCustomLoggedMeals] = useState(() => {
    try {
      const saved = localStorage.getItem(todayStorageKey);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('forgefit_theme', theme);
  }, [theme]);

  // Restore authenticated user session on load
  useEffect(() => {
    if (!token) return;
    let active = true;

    fetch(`${API_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          const err = new Error('Session expired');
          err.status = 401;
          throw err;
        }
        const data = await parseJsonSafe(res);
        if (!res.ok) throw new Error(data.error || 'Failed to verify session');
        return data;
      })
      .then((data) => {
        if (!active || !data?.user) return;
        setUser(data.user);
        localStorage.setItem('forgefit_user', JSON.stringify(data.user));
        if (data.user.profile) setProfile(data.user.profile);
        if (data.user.dailyProgress) {
          setCompletedExercises(data.user.dailyProgress.completedExercises || []);
          setLoggedMeals(data.user.dailyProgress.loggedMeals || []);
        }
      })
      .catch((err) => {
        if (err?.status === 401) {
          localStorage.removeItem('forgefit_token');
          localStorage.removeItem('forgefit_user');
          if (active) {
            setToken('');
            setUser(null);
          }
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const persistProfile = async (nextProfile) => {
    if (!token) return;
    try {
      await fetch(`${API_URL}/api/user/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextProfile),
      });
    } catch {
      // Non-blocking sync
    }
  };

  const persistProgress = async (nextExercises, nextMeals) => {
    if (!token) return;
    try {
      await fetch(`${API_URL}/api/user/progress`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          completedExercises: nextExercises,
          loggedMeals: nextMeals,
        }),
      });
    } catch {
      // Non-blocking sync
    }
  };

  const handleAuthSuccess = (authedUser, newToken) => {
    localStorage.setItem('forgefit_token', newToken);
    localStorage.setItem('forgefit_user', JSON.stringify(authedUser));
    setToken(newToken);
    setUser(authedUser);
    if (authedUser.profile) setProfile(authedUser.profile);
    if (authedUser.dailyProgress) {
      setCompletedExercises(authedUser.dailyProgress.completedExercises || []);
      setLoggedMeals(authedUser.dailyProgress.loggedMeals || []);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('forgefit_token');
    localStorage.removeItem('forgefit_user');
    setToken('');
    setUser(null);
  };

  const targetCalories = useMemo(() => {
    const base = (profile.weightKg || 78) * 33;
    if (profile.goal === 'fat_loss') return Math.round(base - 450);
    if (profile.goal === 'hypertrophy') return Math.round(base + 250);
    return Math.round(base);
  }, [profile.weightKg, profile.goal]);

  const targetProtein = useMemo(() => {
    return Math.round((profile.weightKg || 78) * 2.1);
  }, [profile.weightKg]);

  const generatedMeals = useMemo(() => {
    return generateMealPlan(profile.dietType || 'non_veg', targetCalories, targetProtein);
  }, [profile.dietType, targetCalories, targetProtein]);

  const generatedPlan = useMemo(() => generatePersonalizedPlan(profile), [profile]);

  const loggedCalories = useMemo(() => {
    const presetCals = generatedMeals
      .filter((m) => loggedMeals.includes(m.id))
      .reduce((sum, m) => sum + m.calories, 0);
    const customCals = customLoggedMeals.reduce((sum, m) => sum + (Number(m.calories) || 0), 0);
    return presetCals + customCals;
  }, [generatedMeals, loggedMeals, customLoggedMeals]);

  const loggedProtein = useMemo(() => {
    const presetProt = generatedMeals
      .filter((m) => loggedMeals.includes(m.id))
      .reduce((sum, m) => sum + m.protein, 0);
    const customProt = customLoggedMeals.reduce((sum, m) => sum + (Number(m.protein) || 0), 0);
    return presetProt + customProt;
  }, [generatedMeals, loggedMeals, customLoggedMeals]);

  const handleAddCustomMeal = (meal) => {
    setCustomLoggedMeals((prev) => {
      const next = [meal, ...prev];
      localStorage.setItem(todayStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const handleRemoveCustomMeal = (id) => {
    setCustomLoggedMeals((prev) => {
      const next = prev.filter((m) => m.id !== id);
      localStorage.setItem(todayStorageKey, JSON.stringify(next));
      return next;
    });
  };

  const handleToggleExercise = (id) => {
    setCompletedExercises((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      persistProgress(next, loggedMeals);
      return next;
    });
  };

  const handleToggleMeal = (id) => {
    setLoggedMeals((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      persistProgress(completedExercises, next);
      return next;
    });
  };

  const handleCompleteAssessment = (newProfile) => {
    setProfile(newProfile);
    persistProfile(newProfile);
    setDashboardTab('overview');
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      <AnimatePresence mode="wait">
        {view === 'landing' && (
          <motion.div key="landing" {...PAGE_TRANSITION}>
            <Navbar
              theme={theme}
              onToggleTheme={toggleTheme}
              user={user}
              profile={profile}
              onOpenAuth={() => setAuthModalOpen(true)}
              onLogout={handleLogout}
              onStartAssessment={() => {
                setView('assessment');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenDashboard={() => {
                setView('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <Hero
              theme={theme}
              onStartAssessment={() => {
                setView('assessment');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onOpenDashboard={() => {
                setView('dashboard');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          </motion.div>
        )}

        {view === 'assessment' && (
          <motion.div key="assessment" {...PAGE_TRANSITION}>
            <AssessmentFlow
              initialProfile={profile}
              theme={theme}
              onToggleTheme={toggleTheme}
              onComplete={handleCompleteAssessment}
              onCancel={() => setView('landing')}
            />
          </motion.div>
        )}

        {view === 'dashboard' && (
          <motion.div key="dashboard" {...PAGE_TRANSITION}>
            <DashboardLayout
              activeTab={dashboardTab}
              onSelectTab={setDashboardTab}
              profile={profile}
              theme={theme}
              onToggleTheme={toggleTheme}
              user={user}
              onOpenAuth={() => setAuthModalOpen(true)}
              onLogout={handleLogout}
              onOpenCoach={() => setCoachDrawerOpen(true)}
              onRetakeAssessment={() => setView('assessment')}
              onBackToLanding={() => setView('landing')}
            >
              {dashboardTab === 'overview' && (
                <DashboardOverview
                  profile={profile}
                  completedExercisesCount={completedExercises.length}
                  totalExercisesCount={generatedPlan.totalExercisesCount}
                  loggedCalories={loggedCalories}
                  targetCalories={targetCalories}
                  loggedProtein={loggedProtein}
                  targetProtein={targetProtein}
                  onNavigateTab={setDashboardTab}
                />
              )}

              {dashboardTab === 'workout' && (
                <WorkoutView
                  profile={profile}
                  completedIds={completedExercises}
                  onToggleExercise={handleToggleExercise}
                />
              )}

              {dashboardTab === 'nutrition' && (
                <NutritionView
                  profile={profile}
                  loggedMealIds={loggedMeals}
                  onToggleMeal={handleToggleMeal}
                  customLoggedMeals={customLoggedMeals}
                  onAddCustomMeal={handleAddCustomMeal}
                  onRemoveCustomMeal={handleRemoveCustomMeal}
                  token={token}
                  targetCalories={targetCalories}
                  onChangeDietType={(dietType) => {
                    const nextProfile = { ...profile, dietType };
                    setProfile(nextProfile);
                    persistProfile(nextProfile);
                  }}
                />
              )}
            </DashboardLayout>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        currentProfile={profile}
        currentProgress={{ completedExercises, loggedMeals }}
      />

      {/* Global Floating Ask ForgeBrain Pill */}
      <AnimatePresence>
        {!coachDrawerOpen && (
          <motion.button
            initial={{ opacity: 0, y: 16, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.92 }}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setCoachDrawerOpen(true)}
            aria-label="Ask ForgeBrain AI Coach"
            className="btn btn-emerald"
            style={{
              position: 'fixed',
              bottom: '24px',
              right: '24px',
              zIndex: 90,
              padding: '12px 20px',
              fontSize: '0.86rem',
              boxShadow: '0 12px 32px rgba(0, 230, 118, 0.28), 0 4px 12px rgba(0, 0, 0, 0.35)',
            }}
          >
            <Sparkles size={15} />
            <span>Ask ForgeBrain</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* ForgeBrain AI Coach Drawer */}
      <ForgeBrainDrawer
        isOpen={coachDrawerOpen}
        onClose={() => setCoachDrawerOpen(false)}
        profile={profile}
        token={token}
      />
    </div>
  );
}
