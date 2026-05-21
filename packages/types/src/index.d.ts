import { z } from 'zod';
export declare const TransactionCategorySchema: z.ZodEnum<["food", "transport", "subscriptions", "shopping", "rent", "entertainment", "education", "health", "travel", "utilities", "investments", "income", "miscellaneous"]>;
export type TransactionCategory = z.infer<typeof TransactionCategorySchema>;
export declare const PaymentMethodSchema: z.ZodEnum<["upi", "debit_card", "credit_card", "net_banking", "cash", "auto_debit"]>;
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
export declare const UpiAppSchema: z.ZodEnum<["gpay", "phonepe", "paytm", "bhim", "other"]>;
export type UpiApp = z.infer<typeof UpiAppSchema>;
export declare const TransactionSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    amount: z.ZodNumber;
    type: z.ZodEnum<["debit", "credit"]>;
    category: z.ZodEnum<["food", "transport", "subscriptions", "shopping", "rent", "entertainment", "education", "health", "travel", "utilities", "investments", "income", "miscellaneous"]>;
    merchant: z.ZodString;
    bankSource: z.ZodString;
    paymentMethod: z.ZodEnum<["upi", "debit_card", "credit_card", "net_banking", "cash", "auto_debit"]>;
    upiId: z.ZodOptional<z.ZodString>;
    upiApp: z.ZodOptional<z.ZodEnum<["gpay", "phonepe", "paytm", "bhim", "other"]>>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    notes: z.ZodOptional<z.ZodString>;
    timestamp: z.ZodString;
    location: z.ZodOptional<z.ZodObject<{
        latitude: z.ZodNumber;
        longitude: z.ZodNumber;
        address: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        latitude: number;
        longitude: number;
        address?: string | undefined;
    }, {
        latitude: number;
        longitude: number;
        address?: string | undefined;
    }>>;
    isRecurring: z.ZodDefault<z.ZodBoolean>;
    confidenceScore: z.ZodDefault<z.ZodNumber>;
    rawPayload: z.ZodOptional<z.ZodString>;
    syncStatus: z.ZodDefault<z.ZodEnum<["synced", "pending_sync", "offline"]>>;
}, "strip", z.ZodTypeAny, {
    id: string;
    type: "debit" | "credit";
    userId: string;
    amount: number;
    category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
    merchant: string;
    bankSource: string;
    paymentMethod: "net_banking" | "upi" | "debit_card" | "cash" | "credit_card" | "auto_debit";
    tags: string[];
    timestamp: string;
    isRecurring: boolean;
    confidenceScore: number;
    syncStatus: "synced" | "pending_sync" | "offline";
    upiId?: string | undefined;
    upiApp?: "gpay" | "phonepe" | "paytm" | "bhim" | "other" | undefined;
    notes?: string | undefined;
    location?: {
        latitude: number;
        longitude: number;
        address?: string | undefined;
    } | undefined;
    rawPayload?: string | undefined;
}, {
    id: string;
    type: "debit" | "credit";
    userId: string;
    amount: number;
    category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
    merchant: string;
    bankSource: string;
    paymentMethod: "net_banking" | "upi" | "debit_card" | "cash" | "credit_card" | "auto_debit";
    timestamp: string;
    upiId?: string | undefined;
    upiApp?: "gpay" | "phonepe" | "paytm" | "bhim" | "other" | undefined;
    tags?: string[] | undefined;
    notes?: string | undefined;
    location?: {
        latitude: number;
        longitude: number;
        address?: string | undefined;
    } | undefined;
    isRecurring?: boolean | undefined;
    confidenceScore?: number | undefined;
    rawPayload?: string | undefined;
    syncStatus?: "synced" | "pending_sync" | "offline" | undefined;
}>;
export type Transaction = z.infer<typeof TransactionSchema>;
export declare const UserProfileSchema: z.ZodObject<{
    userId: z.ZodString;
    monthlyIncome: z.ZodNumber;
    fixedSavingsTarget: z.ZodNumber;
    salaryDate: z.ZodDefault<z.ZodNumber>;
    preferredCurrency: z.ZodDefault<z.ZodString>;
    emergencyFundGoal: z.ZodDefault<z.ZodNumber>;
    customCategories: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
    onboardingCompleted: z.ZodDefault<z.ZodBoolean>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    userId: string;
    monthlyIncome: number;
    fixedSavingsTarget: number;
    salaryDate: number;
    preferredCurrency: string;
    emergencyFundGoal: number;
    customCategories: string[];
    onboardingCompleted: boolean;
    createdAt: string;
}, {
    userId: string;
    monthlyIncome: number;
    fixedSavingsTarget: number;
    createdAt: string;
    salaryDate?: number | undefined;
    preferredCurrency?: string | undefined;
    emergencyFundGoal?: number | undefined;
    customCategories?: string[] | undefined;
    onboardingCompleted?: boolean | undefined;
}>;
export type UserProfile = z.infer<typeof UserProfileSchema>;
export declare const BudgetSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    category: z.ZodEnum<["food", "transport", "subscriptions", "shopping", "rent", "entertainment", "education", "health", "travel", "utilities", "investments", "income", "miscellaneous"]>;
    amountLimit: z.ZodNumber;
    currentSpent: z.ZodDefault<z.ZodNumber>;
    monthYear: z.ZodString;
    alertThreshold: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    userId: string;
    category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
    amountLimit: number;
    currentSpent: number;
    monthYear: string;
    alertThreshold: number;
}, {
    id: string;
    userId: string;
    category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
    amountLimit: number;
    monthYear: string;
    currentSpent?: number | undefined;
    alertThreshold?: number | undefined;
}>;
export type Budget = z.infer<typeof BudgetSchema>;
export declare const SavingsGoalSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    name: z.ZodString;
    targetAmount: z.ZodNumber;
    currentAmount: z.ZodDefault<z.ZodNumber>;
    deadline: z.ZodOptional<z.ZodString>;
    category: z.ZodDefault<z.ZodString>;
    reservedMonthly: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    id: string;
    userId: string;
    category: string;
    name: string;
    targetAmount: number;
    currentAmount: number;
    reservedMonthly: number;
    deadline?: string | undefined;
}, {
    id: string;
    userId: string;
    name: string;
    targetAmount: number;
    category?: string | undefined;
    currentAmount?: number | undefined;
    deadline?: string | undefined;
    reservedMonthly?: number | undefined;
}>;
export type SavingsGoal = z.infer<typeof SavingsGoalSchema>;
export declare const RecurringBillSchema: z.ZodObject<{
    id: z.ZodString;
    userId: z.ZodString;
    name: z.ZodString;
    amount: z.ZodNumber;
    nextDueDate: z.ZodString;
    billingCycle: z.ZodEnum<["monthly", "yearly", "weekly", "quarterly"]>;
    category: z.ZodEnum<["food", "transport", "subscriptions", "shopping", "rent", "entertainment", "education", "health", "travel", "utilities", "investments", "income", "miscellaneous"]>;
    confidenceScore: z.ZodNumber;
    provider: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    userId: string;
    amount: number;
    category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
    confidenceScore: number;
    name: string;
    nextDueDate: string;
    billingCycle: "monthly" | "yearly" | "weekly" | "quarterly";
    provider?: string | undefined;
}, {
    id: string;
    userId: string;
    amount: number;
    category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
    confidenceScore: number;
    name: string;
    nextDueDate: string;
    billingCycle: "monthly" | "yearly" | "weekly" | "quarterly";
    provider?: string | undefined;
}>;
export type RecurringBill = z.infer<typeof RecurringBillSchema>;
export declare const OnboardingDataSchema: z.ZodObject<{
    monthlyIncome: z.ZodNumber;
    fixedSavingsTarget: z.ZodNumber;
    salaryDate: z.ZodNumber;
    preferredCurrency: z.ZodDefault<z.ZodString>;
    recurringBills: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        amount: z.ZodNumber;
        category: z.ZodEnum<["food", "transport", "subscriptions", "shopping", "rent", "entertainment", "education", "health", "travel", "utilities", "investments", "income", "miscellaneous"]>;
    }, "strip", z.ZodTypeAny, {
        amount: number;
        category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
        name: string;
    }, {
        amount: number;
        category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
        name: string;
    }>, "many">>;
    goals: z.ZodDefault<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        targetAmount: z.ZodNumber;
        reservedMonthly: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        targetAmount: number;
        reservedMonthly: number;
    }, {
        name: string;
        targetAmount: number;
        reservedMonthly?: number | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    goals: {
        name: string;
        targetAmount: number;
        reservedMonthly: number;
    }[];
    monthlyIncome: number;
    fixedSavingsTarget: number;
    salaryDate: number;
    preferredCurrency: string;
    recurringBills: {
        amount: number;
        category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
        name: string;
    }[];
}, {
    monthlyIncome: number;
    fixedSavingsTarget: number;
    salaryDate: number;
    goals?: {
        name: string;
        targetAmount: number;
        reservedMonthly?: number | undefined;
    }[] | undefined;
    preferredCurrency?: string | undefined;
    recurringBills?: {
        amount: number;
        category: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous";
        name: string;
    }[] | undefined;
}>;
export type OnboardingData = z.infer<typeof OnboardingDataSchema>;
export declare const InsightSchema: z.ZodObject<{
    id: z.ZodString;
    title: z.ZodString;
    message: z.ZodString;
    type: z.ZodEnum<["warning", "info", "success", "tip"]>;
    value: z.ZodOptional<z.ZodNumber>;
    category: z.ZodOptional<z.ZodEnum<["food", "transport", "subscriptions", "shopping", "rent", "entertainment", "education", "health", "travel", "utilities", "investments", "income", "miscellaneous"]>>;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    message: string;
    id: string;
    type: "success" | "warning" | "info" | "tip";
    title: string;
    timestamp: string;
    value?: number | undefined;
    category?: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous" | undefined;
}, {
    message: string;
    id: string;
    type: "success" | "warning" | "info" | "tip";
    title: string;
    timestamp: string;
    value?: number | undefined;
    category?: "food" | "transport" | "subscriptions" | "shopping" | "rent" | "entertainment" | "education" | "health" | "travel" | "utilities" | "investments" | "income" | "miscellaneous" | undefined;
}>;
export type Insight = z.infer<typeof InsightSchema>;
//# sourceMappingURL=index.d.ts.map