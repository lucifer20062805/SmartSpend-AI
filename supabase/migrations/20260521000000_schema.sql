-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.profiles (
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    monthly_income NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    fixed_savings_target NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    salary_date INTEGER DEFAULT 1 NOT NULL CHECK (salary_date >= 1 AND salary_date <= 31),
    preferred_currency VARCHAR(10) DEFAULT 'INR' NOT NULL,
    emergency_fund_goal NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    custom_categories TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    onboarding_completed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS for Profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);


-- 2. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL CHECK (amount > 0),
    type VARCHAR(10) NOT NULL CHECK (type IN ('debit', 'credit')),
    category VARCHAR(50) NOT NULL,
    merchant VARCHAR(255) NOT NULL,
    bank_source VARCHAR(100) NOT NULL,
    payment_method VARCHAR(30) NOT NULL,
    upi_id VARCHAR(255),
    upi_app VARCHAR(30),
    tags TEXT[] DEFAULT '{}'::TEXT[] NOT NULL,
    notes TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL,
    location JSONB,
    is_recurring BOOLEAN DEFAULT FALSE NOT NULL,
    confidence_score NUMERIC(3, 2) DEFAULT 1.00 NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    raw_payload TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indices for Transactions
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_timestamp ON public.transactions(timestamp DESC);

-- RLS for Transactions
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own transactions" ON public.transactions
    FOR ALL USING (auth.uid() = user_id);


-- 3. BUDGETS TABLE
CREATE TABLE IF NOT EXISTS public.budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    category VARCHAR(50) NOT NULL,
    amount_limit NUMERIC(12, 2) DEFAULT 0.00 NOT NULL CHECK (amount_limit > 0),
    current_spent NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    month_year VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    alert_threshold INTEGER DEFAULT 80 NOT NULL CHECK (alert_threshold >= 0 AND alert_threshold <= 100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, category, month_year)
);

-- Indices for Budgets
CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON public.budgets(user_id, month_year);

-- RLS for Budgets
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own budgets" ON public.budgets
    FOR ALL USING (auth.uid() = user_id);


-- 4. SAVINGS GOALS TABLE
CREATE TABLE IF NOT EXISTS public.savings_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    target_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL CHECK (target_amount > 0),
    current_amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    deadline TIMESTAMP WITH TIME ZONE,
    category VARCHAR(50) DEFAULT 'general' NOT NULL,
    reserved_monthly NUMERIC(12, 2) DEFAULT 0.00 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indices for Savings Goals
CREATE INDEX IF NOT EXISTS idx_savings_goals_user ON public.savings_goals(user_id);

-- RLS for Savings Goals
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own savings goals" ON public.savings_goals
    FOR ALL USING (auth.uid() = user_id);


-- 5. RECURRING BILLS TABLE
CREATE TABLE IF NOT EXISTS public.recurring_bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    name VARCHAR(255) NOT NULL,
    amount NUMERIC(12, 2) DEFAULT 0.00 NOT NULL CHECK (amount > 0),
    next_due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    billing_cycle VARCHAR(30) NOT NULL CHECK (billing_cycle IN ('weekly', 'monthly', 'quarterly', 'yearly')),
    category VARCHAR(50) NOT NULL,
    confidence_score NUMERIC(3, 2) DEFAULT 1.00 NOT NULL CHECK (confidence_score >= 0 AND confidence_score <= 1),
    provider VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Indices for Recurring Bills
CREATE INDEX IF NOT EXISTS idx_recurring_bills_user ON public.recurring_bills(user_id);

-- RLS for Recurring Bills
ALTER TABLE public.recurring_bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own recurring bills" ON public.recurring_bills
    FOR ALL USING (auth.uid() = user_id);
