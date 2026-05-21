-- Seed file for SmartSpend AI

-- Note: In standard local testing, table records are automatically linked to active auth.users.
-- Below is a generic sample of how transactions and budgets are structured.

-- Add a default mock profile if testing locally
-- INSERT INTO public.profiles (user_id, monthly_income, fixed_savings_target, salary_date, preferred_currency, onboarding_completed)
-- VALUES ('d3b07384-d113-4956-a5db-651290312011', 95000.00, 25000.00, 1, 'INR', true);

-- Add default budgets
-- INSERT INTO public.budgets (user_id, category, amount_limit, month_year)
-- VALUES 
-- ('d3b07384-d113-4956-a5db-651290312011', 'food', 12000.00, '2026-05'),
-- ('d3b07384-d113-4956-a5db-651290312011', 'transport', 6000.00, '2026-05'),
-- ('d3b07384-d113-4956-a5db-651290312011', 'subscriptions', 2500.00, '2026-05'),
-- ('d3b07384-d113-4956-a5db-651290312011', 'shopping', 15000.00, '2026-05');
