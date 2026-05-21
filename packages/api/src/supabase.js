import { createClient } from '@supabase/supabase-js';
let supabaseInstance = null;
/**
 * Initializes and returns a Supabase client singleton if keys are supplied
 */
export function getSupabase(supabaseUrl, supabaseKey) {
    if (supabaseInstance)
        return supabaseInstance;
    const url = supabaseUrl || (typeof process !== 'undefined' ? process.env.SUPABASE_URL : undefined);
    const key = supabaseKey || (typeof process !== 'undefined' ? process.env.SUPABASE_ANON_KEY : undefined);
    if (url && key) {
        try {
            supabaseInstance = createClient(url, key);
            return supabaseInstance;
        }
        catch (e) {
            console.warn('Failed to initialize Supabase client:', e);
        }
    }
    return null;
}
/**
 * Robust Database Client Adapter with unified fallback mechanisms
 */
export class SmartSpendDbClient {
    client;
    isOfflineMode = false;
    constructor(supabaseUrl, supabaseKey) {
        this.client = getSupabase(supabaseUrl, supabaseKey);
        if (!this.client) {
            this.isOfflineMode = true;
            console.info('SmartSpend AI: Supabase config missing or offline. Initializing in high-fidelity local database sandbox.');
        }
    }
    // --- PROFILE METHODS ---
    async fetchProfile(userId) {
        if (this.isOfflineMode) {
            const data = localStorage.getItem(`profile_${userId}`);
            return data ? JSON.parse(data) : null;
        }
        const { data, error } = await this.client
            .from('profiles')
            .select('*')
            .eq('user_id', userId)
            .single();
        if (error) {
            if (error.code === 'PGRST116')
                return null; // record not found
            throw error;
        }
        return this.mapProfileFromDb(data);
    }
    async saveProfile(profile) {
        if (this.isOfflineMode) {
            localStorage.setItem(`profile_${profile.userId}`, JSON.stringify(profile));
            return profile;
        }
        const dbPayload = this.mapProfileToDb(profile);
        const { data, error } = await this.client
            .from('profiles')
            .upsert(dbPayload)
            .select()
            .single();
        if (error)
            throw error;
        return this.mapProfileFromDb(data);
    }
    // --- TRANSACTION METHODS ---
    async fetchTransactions(userId) {
        if (this.isOfflineMode) {
            const data = localStorage.getItem(`txns_${userId}`);
            return data ? JSON.parse(data) : [];
        }
        const { data, error } = await this.client
            .from('transactions')
            .select('*')
            .eq('user_id', userId)
            .order('timestamp', { ascending: false });
        if (error)
            throw error;
        return data.map(this.mapTransactionFromDb);
    }
    async saveTransactions(userId, txns) {
        if (this.isOfflineMode) {
            const existing = await this.fetchTransactions(userId);
            // upsert merge by id
            const mergedMap = new Map();
            existing.forEach(t => mergedMap.set(t.id, t));
            txns.forEach(t => mergedMap.set(t.id, { ...t, syncStatus: 'synced' }));
            const merged = Array.from(mergedMap.values()).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
            localStorage.setItem(`txns_${userId}`, JSON.stringify(merged));
            return txns;
        }
        const dbPayloads = txns.map(this.mapTransactionToDb);
        const { data, error } = await this.client
            .from('transactions')
            .upsert(dbPayloads)
            .select();
        if (error)
            throw error;
        return data.map(this.mapTransactionFromDb);
    }
    // --- BUDGET METHODS ---
    async fetchBudgets(userId, monthYear) {
        if (this.isOfflineMode) {
            const data = localStorage.getItem(`budgets_${userId}_${monthYear}`);
            return data ? JSON.parse(data) : [];
        }
        const { data, error } = await this.client
            .from('budgets')
            .select('*')
            .eq('user_id', userId)
            .eq('month_year', monthYear);
        if (error)
            throw error;
        return data.map(this.mapBudgetFromDb);
    }
    async saveBudget(budget) {
        if (this.isOfflineMode) {
            const budgets = await this.fetchBudgets(budget.userId, budget.monthYear);
            const filtered = budgets.filter(b => b.category !== budget.category);
            filtered.push(budget);
            localStorage.setItem(`budgets_${budget.userId}_${budget.monthYear}`, JSON.stringify(filtered));
            return budget;
        }
        const { data, error } = await this.client
            .from('budgets')
            .upsert({
            id: budget.id,
            user_id: budget.userId,
            category: budget.category,
            amount_limit: budget.amountLimit,
            current_spent: budget.currentSpent,
            month_year: budget.monthYear,
            alert_threshold: budget.alertThreshold
        })
            .select()
            .single();
        if (error)
            throw error;
        return this.mapBudgetFromDb(data);
    }
    // --- SAVINGS GOALS METHODS ---
    async fetchSavingsGoals(userId) {
        if (this.isOfflineMode) {
            const data = localStorage.getItem(`goals_${userId}`);
            return data ? JSON.parse(data) : [];
        }
        const { data, error } = await this.client
            .from('savings_goals')
            .select('*')
            .eq('user_id', userId);
        if (error)
            throw error;
        return data.map(this.mapGoalFromDb);
    }
    async saveSavingsGoal(goal) {
        if (this.isOfflineMode) {
            const goals = await this.fetchSavingsGoals(goal.userId);
            const filtered = goals.filter(g => g.id !== goal.id);
            filtered.push(goal);
            localStorage.setItem(`goals_${goal.userId}`, JSON.stringify(filtered));
            return goal;
        }
        const { data, error } = await this.client
            .from('savings_goals')
            .upsert({
            id: goal.id,
            user_id: goal.userId,
            name: goal.name,
            target_amount: goal.targetAmount,
            current_amount: goal.currentAmount,
            deadline: goal.deadline,
            category: goal.category,
            reserved_monthly: goal.reservedMonthly
        })
            .select()
            .single();
        if (error)
            throw error;
        return this.mapGoalFromDb(data);
    }
    // --- RECURRING BILL METHODS ---
    async fetchRecurringBills(userId) {
        if (this.isOfflineMode) {
            const data = localStorage.getItem(`recurring_${userId}`);
            return data ? JSON.parse(data) : [];
        }
        const { data, error } = await this.client
            .from('recurring_bills')
            .select('*')
            .eq('user_id', userId);
        if (error)
            throw error;
        return data.map(this.mapRecurringFromDb);
    }
    async saveRecurringBills(userId, bills) {
        if (this.isOfflineMode) {
            localStorage.setItem(`recurring_${userId}`, JSON.stringify(bills));
            return bills;
        }
        const dbPayloads = bills.map(b => ({
            id: b.id,
            user_id: b.userId,
            name: b.name,
            amount: b.amount,
            next_due_date: b.nextDueDate,
            billing_cycle: b.billingCycle,
            category: b.category,
            confidence_score: b.confidenceScore,
            provider: b.provider
        }));
        const { data, error } = await this.client
            .from('recurring_bills')
            .upsert(dbPayloads)
            .select();
        if (error)
            throw error;
        return data.map(this.mapRecurringFromDb);
    }
    // --- HELPERS & DB MAPPERS ---
    mapProfileFromDb(row) {
        return {
            userId: row.user_id,
            monthlyIncome: Number(row.monthly_income),
            fixedSavingsTarget: Number(row.fixed_savings_target),
            salaryDate: Number(row.salary_date),
            preferredCurrency: row.preferred_currency,
            emergencyFundGoal: Number(row.emergency_fund_goal),
            customCategories: row.custom_categories || [],
            onboardingCompleted: row.onboarding_completed,
            createdAt: row.created_at
        };
    }
    mapProfileToDb(profile) {
        return {
            user_id: profile.userId,
            monthly_income: profile.monthlyIncome,
            fixed_savings_target: profile.fixedSavingsTarget,
            salary_date: profile.salaryDate,
            preferred_currency: profile.preferredCurrency,
            emergency_fund_goal: profile.emergencyFundGoal,
            custom_categories: profile.customCategories,
            onboarding_completed: profile.onboardingCompleted,
            created_at: profile.createdAt
        };
    }
    mapTransactionFromDb(row) {
        return {
            id: row.id,
            userId: row.user_id,
            amount: Number(row.amount),
            type: row.type,
            category: row.category,
            merchant: row.merchant,
            bankSource: row.bank_source,
            paymentMethod: row.payment_method,
            upiId: row.upi_id || undefined,
            upiApp: row.upi_app || undefined,
            tags: row.tags || [],
            notes: row.notes || undefined,
            timestamp: row.timestamp,
            location: row.location || undefined,
            isRecurring: row.is_recurring,
            confidenceScore: Number(row.confidence_score),
            rawPayload: row.raw_payload || undefined,
            syncStatus: 'synced'
        };
    }
    mapTransactionToDb(txn) {
        return {
            id: txn.id,
            user_id: txn.userId,
            amount: txn.amount,
            type: txn.type,
            category: txn.category,
            merchant: txn.merchant,
            bank_source: txn.bankSource,
            payment_method: txn.paymentMethod,
            upi_id: txn.upiId,
            upi_app: txn.upiApp,
            tags: txn.tags,
            notes: txn.notes,
            timestamp: txn.timestamp,
            location: txn.location,
            is_recurring: txn.isRecurring,
            confidence_score: txn.confidenceScore,
            raw_payload: txn.rawPayload
        };
    }
    mapBudgetFromDb(row) {
        return {
            id: row.id,
            userId: row.user_id,
            category: row.category,
            amountLimit: Number(row.amount_limit),
            currentSpent: Number(row.current_spent),
            monthYear: row.month_year,
            alertThreshold: Number(row.alert_threshold)
        };
    }
    mapGoalFromDb(row) {
        return {
            id: row.id,
            userId: row.user_id,
            name: row.name,
            targetAmount: Number(row.target_amount),
            currentAmount: Number(row.current_amount),
            deadline: row.deadline || undefined,
            category: row.category,
            reservedMonthly: Number(row.reserved_monthly)
        };
    }
    mapRecurringFromDb(row) {
        return {
            id: row.id,
            userId: row.user_id,
            name: row.name,
            amount: Number(row.amount),
            nextDueDate: row.next_due_date,
            billingCycle: row.billing_cycle,
            category: row.category,
            confidenceScore: Number(row.confidence_score),
            provider: row.provider || undefined
        };
    }
}
//# sourceMappingURL=supabase.js.map