-- ============================================================
-- Time Toolkit — seed (run AFTER creating your auth user)
-- Replace the email below with the account you created in
-- Supabase Dashboard → Authentication → Users → Add user.
-- ============================================================

DO $$
DECLARE
  uid UUID;
BEGIN
  SELECT id INTO uid FROM auth.users WHERE email = 'gasasatrio66@gmail.com' LIMIT 1;
  IF uid IS NULL THEN
    RAISE NOTICE 'No matching auth user found — create the account first.';
    RETURN;
  END IF;

  -- Profile (the signup trigger usually creates this; upsert keeps it idempotent)
  INSERT INTO profiles (id, display_name, weekly_focus_goal, default_focus_duration, theme)
  VALUES (uid, 'Gading', 20, 25, 'dark')
  ON CONFLICT (id) DO NOTHING;

  -- Default plan template
  INSERT INTO plan_templates (user_id, name, is_default, blocks)
  SELECT uid, 'Weekday', TRUE, '[
    {"time_range":"04:30 – 05:30","label":"Subuh + Morning Routine","type":"prayer"},
    {"time_range":"05:30 – 07:00","label":"Deep Work Block 1","type":"focus","note":"Hardest task first"},
    {"time_range":"07:00 – 08:00","label":"Breakfast + Prep","type":"rest"},
    {"time_range":"08:00 – 11:45","label":"Classes / Study Block","type":"work"},
    {"time_range":"12:00 – 13:00","label":"Dzuhur + Lunch","type":"prayer"},
    {"time_range":"13:00 – 15:00","label":"Deep Work Block 2","type":"focus","note":"Project work"},
    {"time_range":"15:15 – 15:45","label":"Ashar + Break","type":"prayer"},
    {"time_range":"15:45 – 17:30","label":"Light Work / Review","type":"work","note":"Email, small tasks"},
    {"time_range":"17:45 – 18:15","label":"Maghrib + Rest","type":"prayer"},
    {"time_range":"18:15 – 19:00","label":"Exercise / Walk","type":"rest"},
    {"time_range":"19:00 – 19:30","label":"Isya + Dinner","type":"prayer"},
    {"time_range":"19:30 – 21:30","label":"Deep Work Block 3","type":"focus","note":"Side project / creative"},
    {"time_range":"21:30 – 22:30","label":"Wind Down + Reading","type":"rest","note":"No screens last 30m"},
    {"time_range":"22:30","label":"Sleep","type":"rest","note":"7+ hours target"}
  ]'::jsonb
  WHERE NOT EXISTS (
    SELECT 1 FROM plan_templates WHERE user_id = uid AND name = 'Weekday'
  );
END $$;
