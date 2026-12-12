import React, { useMemo, useState } from 'react';
import { Check, Utensils, Loader2, Plus, X } from 'lucide-react';
import mealProteinImg from '../../assets/meal-protein.jpg';
import { parseJsonSafe } from '../../utils/safeJson';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Generates a daily meal plan using simple, everyday staples scaled to
 * the user's dietary preference, calorie target, and protein target.
 */
export function generateMealPlan(dietType = 'non_veg', targetCalories = 2400, targetProtein = 165) {
  const baseVeg = [
    {
      id: 'meal1',
      timing: '08:00 AM • BREAKFAST',
      name: 'Oats with Peanut Butter & Banana',
      items: '60g rolled oats, 250ml milk, 1 tbsp peanut butter, 1 sliced banana',
      calories: 490,
      protein: 21,
      carbs: 68,
      fats: 15,
      image: mealProteinImg,
    },
    {
      id: 'meal2',
      timing: '01:30 PM • LUNCH',
      name: 'Lentils, Black Beans & Steamed Rice',
      items: '150g cooked lentils, 100g black beans, 180g steamed rice, mixed vegetables',
      calories: 640,
      protein: 32,
      carbs: 102,
      fats: 8,
      image: mealProteinImg,
    },
    {
      id: 'meal3',
      timing: '05:30 PM • POST-WORKOUT',
      name: 'Greek Yogurt & Oat Bowl',
      items: '220g plain Greek yogurt, 25g rolled oats, 1 tbsp honey, chia seeds',
      calories: 370,
      protein: 26,
      carbs: 44,
      fats: 9,
      image: mealProteinImg,
    },
    {
      id: 'meal4',
      timing: '08:30 PM • RECOVERY DINNER',
      name: 'Tofu & Vegetable Stir-Fry with Rice',
      items: '200g firm tofu, 150g steamed rice, broccoli, bell peppers, garlic soy glaze',
      calories: 660,
      protein: 38,
      carbs: 74,
      fats: 22,
      image: mealProteinImg,
    },
  ];

  const baseNonVeg = [
    {
      id: 'meal1',
      timing: '08:00 AM • BREAKFAST',
      name: 'Scrambled Eggs on Toast & Banana',
      items: '4 whole eggs, 2 slices whole-grain toast, 1 banana',
      calories: 540,
      protein: 34,
      carbs: 52,
      fats: 21,
      image: mealProteinImg,
    },
    {
      id: 'meal2',
      timing: '01:30 PM • LUNCH',
      name: 'Grilled Chicken, Rice & Vegetables',
      items: '180g grilled chicken breast, 180g steamed rice, roasted broccoli & carrots',
      calories: 670,
      protein: 56,
      carbs: 76,
      fats: 13,
      image: mealProteinImg,
    },
    {
      id: 'meal3',
      timing: '05:30 PM • POST-WORKOUT',
      name: 'Yogurt, Oats & Peanut Butter Bowl',
      items: '200g plain yogurt, 30g rolled oats, 1 tbsp peanut butter',
      calories: 380,
      protein: 24,
      carbs: 38,
      fats: 14,
      image: mealProteinImg,
    },
    {
      id: 'meal4',
      timing: '08:30 PM • RECOVERY DINNER',
      name: 'Seared Chicken, Beans & Roasted Potatoes',
      items: '160g chicken breast, 100g kidney beans, 180g roasted potatoes, green beans',
      calories: 610,
      protein: 48,
      carbs: 66,
      fats: 14,
      image: mealProteinImg,
    },
  ];

  const template = dietType === 'veg' ? baseVeg : baseNonVeg;
  const baseCalSum = template.reduce((s, m) => s + m.calories, 0);
  const baseProtSum = template.reduce((s, m) => s + m.protein, 0);

  const calScale = targetCalories / baseCalSum;
  const protScale = targetProtein / baseProtSum;

  return template.map((meal) => ({
    ...meal,
    calories: Math.round((meal.calories * calScale) / 10) * 10,
    protein: Math.round(meal.protein * protScale),
    carbs: Math.round(meal.carbs * calScale),
    fats: Math.round(meal.fats * calScale),
  }));
}

export default function NutritionView({
  profile,
  loggedMealIds,
  onToggleMeal,
  customLoggedMeals = [],
  onAddCustomMeal,
  onRemoveCustomMeal,
  token,
  targetCalories,
  onChangeDietType,
}) {
  const [mealText, setMealText] = useState('');
  const [loggingMeal, setLoggingMeal] = useState(false);
  const [logError, setLogError] = useState('');

  const targetProtein = Math.round((profile?.weightKg || 78) * 2.1);
  const targetCarbs = Math.round((targetCalories * 0.42) / 4);
  const targetFats = Math.round((targetCalories * 0.25) / 9);

  const meals = useMemo(
    () => generateMealPlan(profile?.dietType || 'non_veg', targetCalories, targetProtein),
    [profile?.dietType, targetCalories, targetProtein]
  );

  const loggedMeals = meals.filter((m) => loggedMealIds.includes(m.id));
  const totals = [...loggedMeals, ...customLoggedMeals].reduce(
    (acc, m) => ({
      calories: acc.calories + (Number(m.calories) || 0),
      protein: acc.protein + (Number(m.protein) || 0),
      carbs: acc.carbs + (Number(m.carbs) || 0),
      fats: acc.fats + (Number(m.fats) || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0 }
  );

  const handleQuickLog = async (e) => {
    e.preventDefault();
    const trimmed = mealText.trim();
    if (!trimmed || loggingMeal) return;

    setLogError('');
    setLoggingMeal(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      const res = await fetch(`${API_URL}/api/nutrition/log`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          mealText: trimmed,
          userProfile: {
            weightKg: profile?.weightKg,
            goal: profile?.goal,
            dietType: profile?.dietType,
          },
        }),
      });
      const data = await parseJsonSafe(res);
      if (!res.ok || !data?.meal) {
        throw new Error(data?.error || 'Could not log meal.');
      }
      onAddCustomMeal && onAddCustomMeal(data.meal);
      setMealText('');
    } catch (err) {
      setLogError(err.message || 'Unable to log meal right now.');
    } finally {
      setLoggingMeal(false);
    }
  };

  const macros = [
    { label: 'Calories', current: totals.calories, target: targetCalories, unit: 'kcal', color: '#00E676' },
    { label: 'Protein', current: totals.protein, target: targetProtein, unit: 'g', color: 'var(--text-primary)' },
    { label: 'Carbs', current: totals.carbs, target: targetCarbs, unit: 'g', color: 'var(--text-secondary)' },
    { label: 'Fats', current: totals.fats, target: targetFats, unit: 'g', color: 'var(--text-muted)' },
  ];

  const dietType = profile?.dietType || 'non_veg';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header + Veg/Non-Veg Switcher */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <span className="label-kicker">FORGEFUEL • DAILY PROTOCOL</span>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.03em', marginTop: '4px' }}>
            Daily Macros & Meal Plan
          </h1>
        </div>

        <div
          style={{
            display: 'flex',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '9999px',
            padding: '4px',
            gap: '4px',
          }}
        >
          {[
            { id: 'veg', label: 'Veg' },
            { id: 'non_veg', label: 'Non-Veg' },
          ].map((opt) => {
            const active = dietType === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeDietType && onChangeDietType(opt.id)}
                style={{
                  padding: '8px 18px',
                  borderRadius: '9999px',
                  border: 'none',
                  background: active ? '#00E676' : 'transparent',
                  color: active ? '#000000' : 'var(--text-secondary)',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.84rem',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimalist AI Natural-Language Quick-Log Bar */}
      <div className="bento-card" style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <form
          onSubmit={handleQuickLog}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <input
            type="text"
            className="input-dark"
            placeholder="Log a meal naturally... e.g., 200g chicken breast and 250g rice"
            value={mealText}
            onChange={(e) => setMealText(e.target.value)}
            style={{ flex: 1, minWidth: '240px', padding: '12px 16px' }}
          />
          <button
            type="submit"
            disabled={loggingMeal || !mealText.trim()}
            className="btn btn-emerald"
            style={{
              padding: '12px 20px',
              fontSize: '0.86rem',
              opacity: loggingMeal || !mealText.trim() ? 0.6 : 1,
            }}
          >
            {loggingMeal ? (
              <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              <Plus size={15} />
            )}
            <span>{loggingMeal ? 'Logging...' : 'Log Meal'}</span>
          </button>
        </form>

        {logError && (
          <div style={{ fontSize: '0.8rem', color: '#FF5252' }}>{logError}</div>
        )}

        {customLoggedMeals.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {customLoggedMeals.map((m) => (
              <div
                key={m.id}
                className="font-mono"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '7px 12px',
                  borderRadius: '9999px',
                  background: 'var(--bg-primary)',
                  border: '1px solid var(--border-subtle)',
                  fontSize: '0.75rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>
                  <strong style={{ color: 'var(--text-primary)' }}>{m.name}</strong>
                  {' • '}
                  {m.protein}g P • {m.carbs}g C • {m.fats}g F •{' '}
                  <span style={{ color: 'var(--accent-emerald-text)', fontWeight: 700 }}>{m.calories} kcal</span>
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveCustomMeal && onRemoveCustomMeal(m.id)}
                  aria-label={`Remove ${m.name}`}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    padding: '2px',
                  }}
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Macro Bento Bar */}
      <div
        className="bento-card"
        style={{
          padding: '24px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '20px',
        }}
      >
        {macros.map((macro) => {
          const pct = Math.min(100, Math.round((macro.current / macro.target) * 100));
          return (
            <div key={macro.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.82rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>{macro.label}</span>
                <span className="font-mono" style={{ color: 'var(--text-primary)', fontWeight: 700 }}>
                  {macro.current} / {macro.target} {macro.unit}
                </span>
              </div>
              <div style={{ height: '6px', borderRadius: '9999px', background: 'var(--ring-track)', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: macro.color,
                    borderRadius: '9999px',
                    transition: 'width 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* High-Contrast Dark Meal Cards */}
      <div className="bento-grid-12">
        {meals.map((meal) => {
          const logged = loggedMealIds.includes(meal.id);
          return (
            <div
              key={meal.id}
              onClick={() => onToggleMeal(meal.id)}
              className="bento-card bento-card-interactive bento-span-6-md-12"
              style={{
                gridColumn: 'span 6',
                overflow: 'hidden',
                cursor: 'pointer',
                borderColor: logged ? 'var(--accent-emerald-border)' : 'var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Dark Meal Photo Header */}
              <div style={{ position: 'relative', height: '168px', overflow: 'hidden' }}>
                <img
                  src={meal.image}
                  alt={meal.name}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'contrast(1.1) brightness(0.72)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(180deg, rgba(18,18,18,0.1) 0%, rgba(18,18,18,0.85) 100%)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    top: '14px',
                    right: '14px',
                    width: '30px',
                    height: '30px',
                    borderRadius: '50%',
                    background: logged ? '#00E676' : 'rgba(0,0,0,0.65)',
                    border: logged ? '1px solid #00E676' : '1px solid rgba(255,255,255,0.2)',
                    color: logged ? '#000000' : '#FFFFFF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {logged ? <Check size={15} strokeWidth={3} /> : <Utensils size={13} />}
                </div>
              </div>

              {/* Card Body */}
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <span className="label-kicker" style={{ fontSize: '0.68rem' }}>
                    {meal.timing}
                  </span>
                  <h3 style={{ fontSize: '1.12rem', fontWeight: 700, marginTop: '6px', lineHeight: 1.3 }}>
                    {meal.name}
                  </h3>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.45 }}>
                    {meal.items}
                  </p>
                </div>

                <div
                  className="font-mono"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    paddingTop: '12px',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span style={{ color: 'var(--accent-emerald-text)', fontWeight: 700 }}>{meal.calories} kcal</span>
                  <span>{meal.protein}P • {meal.carbs}C • {meal.fats}F</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
