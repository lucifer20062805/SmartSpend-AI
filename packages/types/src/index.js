import { z } from 'zod';
// Supported Expense/Income Categories
export const TransactionCategorySchema = z.enum([
    'food',
    'transport',
    'subscriptions',
    'shopping',
    'rent',
    'entertainment',
    'education',
    'health',
    'travel',
    'utilities',
    'investments',
    'income',
    'miscellaneous'
]);
// Supported Payment Methods
export const PaymentMethodSchema = z.enum([
    'upi',
    'debit_card',
    'credit_card',
    'net_banking',
    'cash',
    'auto_debit'
]);
// Supported UPI Apps
export const UpiAppSchema = z.enum([
    'gpay',
    'phonepe',
    'paytm',
    'bhim',
    'other'
]);
// Transaction Schema (supports imports, manual entries, SMS parses, email receipts)
export const TransactionSchema = z.object({
    id: z.string().uuid(),
    userId: z.string(),
    amount: z.number().positive(),
    type: z.enum(['debit', 'credit']),
    category: TransactionCategorySchema,
    merchant: z.string().min(1),
    bankSource: z.string().min(1), // e.g., 'HDFC Bank *1234', 'SBI *9988'
    paymentMethod: PaymentMethodSchema,
    upiId: z.string().optional(), // UPI address parsed if available (e.g., 'merchant@okaxis')
    upiApp: UpiAppSchema.optional(),
    tags: z.array(z.string()).default([]),
    notes: z.string().optional(),
    timestamp: z.string().datetime(), // ISO Date string
    location: z.object({
        latitude: z.number(),
        longitude: z.number(),
        address: z.string().optional()
    }).optional(),
    isRecurring: z.boolean().default(false),
    confidenceScore: z.number().min(0).max(1).default(1.0), // confidence of parser or AI categorizer
    rawPayload: z.string().optional(), // raw SMS message or email body for tracing
    syncStatus: z.enum(['synced', 'pending_sync', 'offline']).default('synced')
});
// User Profile & Onboarding Schema
export const UserProfileSchema = z.object({
    userId: z.string(),
    monthlyIncome: z.number().min(0),
    fixedSavingsTarget: z.number().min(0), // Savings first target reserved monthly
    salaryDate: z.number().min(1).max(31).default(1),
    preferredCurrency: z.string().default('INR'), // e.g., 'INR', 'USD', 'EUR'
    emergencyFundGoal: z.number().min(0).default(0),
    customCategories: z.array(z.string()).default([]),
    onboardingCompleted: z.boolean().default(false),
    createdAt: z.string().datetime()
});
// Category-wise Monthly Budget
export const BudgetSchema = z.object({
    id: z.string().uuid(),
    userId: z.string(),
    category: TransactionCategorySchema,
    amountLimit: z.number().positive(),
    currentSpent: z.number().default(0),
    monthYear: z.string(), // Format: 'YYYY-MM'
    alertThreshold: z.number().min(0).max(100).default(80) // Alert when spent reaches X%
});
// Savings Goals & Targets
export const SavingsGoalSchema = z.object({
    id: z.string().uuid(),
    userId: z.string(),
    name: z.string().min(1),
    targetAmount: z.number().positive(),
    currentAmount: z.number().default(0),
    deadline: z.string().datetime().optional(),
    category: z.string().default('general'), // e.g., 'house', 'car', 'marriage'
    reservedMonthly: z.number().default(0) // auto-allocated from savings-first engine
});
// Automatically Detected Subscriptions & Recurring Bills
export const RecurringBillSchema = z.object({
    id: z.string().uuid(),
    userId: z.string(),
    name: z.string().min(1), // e.g., 'Netflix', 'Rent', 'HDFC Credit Card bill'
    amount: z.number().positive(),
    nextDueDate: z.string().datetime(),
    billingCycle: z.enum(['monthly', 'yearly', 'weekly', 'quarterly']),
    category: TransactionCategorySchema,
    confidenceScore: z.number().min(0).max(1),
    provider: z.string().optional() // e.g., 'Netflix Inc', 'Airtel Broadband'
});
// Onboarding Data input structure
export const OnboardingDataSchema = z.object({
    monthlyIncome: z.number().min(0),
    fixedSavingsTarget: z.number().min(0),
    salaryDate: z.number().min(1).max(31),
    preferredCurrency: z.string().default('INR'),
    recurringBills: z.array(z.object({
        name: z.string(),
        amount: z.number().positive(),
        category: TransactionCategorySchema
    })).default([]),
    goals: z.array(z.object({
        name: z.string(),
        targetAmount: z.number().positive(),
        reservedMonthly: z.number().default(0)
    })).default([])
});
// AI Insight Engine Data
export const InsightSchema = z.object({
    id: z.string().uuid(),
    title: z.string(),
    message: z.string(),
    type: z.enum(['warning', 'info', 'success', 'tip']),
    value: z.number().optional(), // percentage change, potential savings etc.
    category: TransactionCategorySchema.optional(),
    timestamp: z.string().datetime()
});
//# sourceMappingURL=index.js.map