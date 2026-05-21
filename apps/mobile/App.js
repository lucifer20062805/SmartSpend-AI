"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = App;
const react_1 = __importStar(require("react"));
const react_native_1 = require("react-native");
const react_native_svg_1 = __importStar(require("react-native-svg"));
const LocalAuthentication = __importStar(require("expo-local-authentication"));
const lucide_react_native_1 = require("lucide-react-native");
// Shared packages imports
const sms_js_1 = require("../core/src/sms.js");
const ai_js_1 = require("../core/src/ai.js");
const budget_js_1 = require("../core/src/budget.js");
const { width } = react_native_1.Dimensions.get('window');
// ----------------------------------------------------
// MOCK DATA & CONSTANTS
// ----------------------------------------------------
const CATEGORY_COLORS = {
    food: '#F59E0B', // Amber
    transport: '#3B82F6', // Blue
    subscriptions: '#8B5CF6', // Purple
    shopping: '#EC4899', // Pink
    rent: '#EF4444', // Red
    entertainment: '#10B981', // Emerald
    education: '#6366F1', // Indigo
    health: '#14B8A6', // Teal
    travel: '#06B6D4', // Cyan
    utilities: '#84CC16', // Lime
    investments: '#10B981', // Emerald Green
    income: '#10B981', // Emerald
    miscellaneous: '#6B7280' // Gray
};
const CATEGORY_EMOJIS = {
    food: '🍔',
    transport: '🚕',
    subscriptions: '🍿',
    shopping: '🛍️',
    rent: '🏠',
    entertainment: '🎬',
    education: '📚',
    health: '🏥',
    travel: '✈️',
    utilities: '⚡',
    investments: '📈',
    income: '💰',
    miscellaneous: '🏷️'
};
const INITIAL_PROFILE = {
    userId: 'user_mobile_sandbox',
    monthlyIncome: 85000,
    fixedSavingsTarget: 30000,
    salaryDate: 1,
    preferredCurrency: 'INR',
    emergencyFundGoal: 200000,
    customCategories: [],
    onboardingCompleted: true,
    createdAt: new Date().toISOString()
};
const INITIAL_BUDGETS = [
    { id: 'b1', userId: 'user_mobile_sandbox', category: 'food', amountLimit: 12000, currentSpent: 8450, monthYear: '2026-05', alertThreshold: 80 },
    { id: 'b2', userId: 'user_mobile_sandbox', category: 'transport', amountLimit: 6000, currentSpent: 2300, monthYear: '2026-05', alertThreshold: 80 },
    { id: 'b3', userId: 'user_mobile_sandbox', category: 'shopping', amountLimit: 8000, currentSpent: 7900, monthYear: '2026-05', alertThreshold: 80 },
    { id: 'b4', userId: 'user_mobile_sandbox', category: 'entertainment', amountLimit: 5000, currentSpent: 1200, monthYear: '2026-05', alertThreshold: 80 },
    { id: 'b5', userId: 'user_mobile_sandbox', category: 'utilities', amountLimit: 4000, currentSpent: 3100, monthYear: '2026-05', alertThreshold: 80 }
];
const INITIAL_GOALS = [
    { id: 'g1', userId: 'user_mobile_sandbox', name: 'Emergency Fund', targetAmount: 200000, currentAmount: 140000, category: 'general', reservedMonthly: 15000 },
    { id: 'g2', userId: 'user_mobile_sandbox', name: 'Tech Upgrade', targetAmount: 85000, currentAmount: 45000, category: 'shopping', reservedMonthly: 5000 },
    { id: 'g3', userId: 'user_mobile_sandbox', name: 'Europe Summer Trip', targetAmount: 300000, currentAmount: 80000, category: 'travel', reservedMonthly: 10000 }
];
const INITIAL_BILLS = [
    { id: 'r1', userId: 'user_mobile_sandbox', name: 'Netflix Premium', amount: 649, nextDueDate: '2026-06-02T18:30:00.000Z', billingCycle: 'monthly', category: 'subscriptions', confidenceScore: 1.0 },
    { id: 'r2', userId: 'user_mobile_sandbox', name: 'Airtel Fiber Broadband', amount: 1179, nextDueDate: '2026-06-10T18:30:00.000Z', billingCycle: 'monthly', category: 'utilities', confidenceScore: 1.0 },
    { id: 'r3', userId: 'user_mobile_sandbox', name: 'Gold Gym Membership', amount: 3000, nextDueDate: '2026-06-15T18:30:00.000Z', billingCycle: 'monthly', category: 'entertainment', confidenceScore: 0.9 }
];
const MOCK_SMS_TEMPLATES = [
    "Alert: Rs.450.00 debited from HDFC Bank A/c *8829 on 21-May-26 to ZOMATO. UPI Ref 6142998812.",
    "Txn: Credit of Rs.85000.00 into SBI A/c *9102 on 01-May-26 towards SALARY. Ref: BIL/99228811.",
    "Your Paytm Wallet has been debited by Rs.120.00 on 20-May-26 14:32:10 to OLA CABS. Ref: WA-9988.",
    "Transaction Alert: Credit card spend of Rs.4500.00 at AMAZON INDIA on HDFC Card ending 1002.",
    "Dear Customer, Rs.1499.00 debited from ICICI A/c *3041 to NETFLIX on 18-May-26. Autodebit active.",
    "SBI UPI Txn: Rs.90.00 debited to RAMESH CHAIWALA UPI Ref 619283742 on 21-May-26."
];
function App() {
    // Navigation State
    const [activeTab, setActiveTab] = (0, react_1.useState)('dashboard');
    // Security States
    const [isLocked, setIsLocked] = (0, react_1.useState)(true);
    const [biometricEnabled, setBiometricEnabled] = (0, react_1.useState)(true);
    const [authError, setAuthError] = (0, react_1.useState)(null);
    // Business Entities State
    const [profile, setProfile] = (0, react_1.useState)(INITIAL_PROFILE);
    const [transactions, setTransactions] = (0, react_1.useState)([]);
    const [budgets, setBudgets] = (0, react_1.useState)(INITIAL_BUDGETS);
    const [goals, setGoals] = (0, react_1.useState)(INITIAL_GOALS);
    const [bills, setBills] = (0, react_1.useState)(INITIAL_BILLS);
    // UI state variables
    const [searchTerm, setSearchTerm] = (0, react_1.useState)('');
    const [selectedCategory, setSelectedCategory] = (0, react_1.useState)('all');
    const [customSmsText, setCustomSmsText] = (0, react_1.useState)('');
    const [parsedSmsResult, setParsedSmsResult] = (0, react_1.useState)(null);
    // Onboarding Wizard state
    const [isOnboarding, setIsOnboarding] = (0, react_1.useState)(false);
    const [obIncome, setObIncome] = (0, react_1.useState)('85000');
    const [obSavings, setObSavings] = (0, react_1.useState)('30000');
    const [obSalaryDate, setObSalaryDate] = (0, react_1.useState)('1');
    // Interactive Add-Transaction Modal
    const [showAddModal, setShowAddModal] = (0, react_1.useState)(false);
    const [newAmount, setNewAmount] = (0, react_1.useState)('');
    const [newMerchant, setNewMerchant] = (0, react_1.useState)('');
    const [newCategory, setNewCategory] = (0, react_1.useState)('food');
    const [newType, setNewType] = (0, react_1.useState)('debit');
    // Notification and toast simulation
    const [toasts, setToasts] = (0, react_1.useState)([]);
    // ----------------------------------------------------
    // INTEGRATIONS & LOGIC LIFECYCLE
    // ----------------------------------------------------
    (0, react_1.useEffect)(() => {
        // Generate gorgeous mock transactions out of the box
        generateMockTransactions();
        // Prompt biometric authentication
        triggerBiometricAuthentication();
    }, []);
    const addToast = (message, type = 'success') => {
        const id = Math.random().toString();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3500);
    };
    const generateMockTransactions = () => {
        // Generates a robust historical transactions log matching shared API and Types
        const categories = ['food', 'transport', 'subscriptions', 'shopping', 'rent', 'entertainment', 'utilities'];
        const merchants = {
            food: ['Swiggy', 'Zomato', 'Starbucks', 'Subway', 'Social Cafe'],
            transport: ['Uber Ride', 'Ola Cab', 'Metro SmartCard', 'HP Petrol Pump'],
            subscriptions: ['Netflix Premium', 'Spotify Family', 'YouTube Premium', 'GitHub Copilot'],
            shopping: ['Amazon', 'Flipkart', 'Myntra', 'Zara', 'Uniqlo'],
            rent: ['House Owner Rent', 'PG Accommodation'],
            entertainment: ['PVR Cinemas', 'BookMyShow Concert', 'Smaaash Arcade'],
            utilities: ['Tata Power', 'BSNL Broadband', 'Indane Gas'],
            education: ['Udemy', 'Coursera'],
            health: ['Apollo Pharmacy', 'Practo Doctor Appointment'],
            travel: ['MakeMyTrip Flight', 'Airbnb Stay'],
            investments: ['Zerodha SIP', 'Groww Mutual Fund'],
            income: ['Monthly Salary HDFC', 'Freelance Consulting'],
            miscellaneous: ['Local Kirana Store', 'Cash Withdrawal']
        };
        const initialTransactions = [];
        // Add Income
        initialTransactions.push({
            id: 'tx-inc-0',
            userId: 'user_mobile_sandbox',
            amount: profile.monthlyIncome,
            type: 'credit',
            category: 'income',
            merchant: 'Salary Credit - SmartSpend Corp',
            bankSource: 'HDFC Bank *8829',
            paymentMethod: 'net_banking',
            timestamp: new Date(2026, 4, 1, 10, 0, 0).toISOString(),
            confidenceScore: 1.0,
            syncStatus: 'synced'
        });
        // Generate random expenses
        let dateIndex = 21; // Today is May 21, 2026
        for (let i = 0; i < 20; i++) {
            const cat = categories[Math.floor(Math.random() * categories.length)];
            const merchantList = merchants[cat];
            const merchant = merchantList[Math.floor(Math.random() * merchantList.length)];
            const amount = Math.floor(Math.random() * 800) + 150;
            const daysAgo = Math.floor(i / 2);
            const transactionDate = new Date();
            transactionDate.setDate(dateIndex - daysAgo);
            initialTransactions.push({
                id: `tx-exp-${i}`,
                userId: 'user_mobile_sandbox',
                amount,
                type: 'debit',
                category: cat,
                merchant,
                bankSource: 'Paytm Wallet *9928',
                paymentMethod: Math.random() > 0.5 ? 'upi' : 'debit_card',
                timestamp: transactionDate.toISOString(),
                confidenceScore: 0.95,
                syncStatus: 'synced'
            });
        }
        setTransactions(initialTransactions);
    };
    // ----------------------------------------------------
    // BIOMETRICS ENGINE
    // ----------------------------------------------------
    const triggerBiometricAuthentication = async () => {
        if (!biometricEnabled) {
            setIsLocked(false);
            return;
        }
        try {
            const hasHardware = await LocalAuthentication.hasHardwareAsync();
            const isEnrolled = await LocalAuthentication.isEnrolledAsync();
            if (hasHardware && isEnrolled) {
                const result = await LocalAuthentication.authenticateAsync({
                    promptMessage: 'Authenticate to access SmartSpend AI',
                    fallbackLabel: 'Enter PIN',
                    disableDeviceFallback: false
                });
                if (result.success) {
                    setIsLocked(false);
                    setAuthError(null);
                    addToast('Access Granted via Biometrics!');
                }
                else {
                    setAuthError('Authentication failed. Please try again.');
                }
            }
            else {
                // Fallback for emulator / devices without biometrics
                setIsLocked(false);
                setAuthError(null);
            }
        }
        catch (e) {
            // Graceful fallback
            setIsLocked(false);
        }
    };
    const handleManualUnlock = () => {
        setIsLocked(false);
        setAuthError(null);
        addToast('Logged in via fallback code');
    };
    // ----------------------------------------------------
    // SMS SIMULATOR RUNNER
    // ----------------------------------------------------
    const handleSimulateSms = (smsText) => {
        try {
            // 1. Core package SMS regex processing
            const parsed = (0, sms_js_1.parseSms)(smsText);
            if (!parsed) {
                react_native_1.Alert.alert('Parser Warning', 'SMS structure not matched by local bank regex engines.');
                return;
            }
            // 2. Core rule-based and fuzzy keyword matching
            const categorization = (0, ai_js_1.categorizeMerchant)(parsed.merchant);
            // 3. Create a standardized transaction instance based on types schema
            const newTx = {
                id: `sms-${Date.now()}`,
                userId: profile.userId,
                amount: parsed.amount,
                type: parsed.type,
                category: categorization.category,
                merchant: parsed.merchant,
                bankSource: parsed.bankSource || 'Auto Decoded SMS',
                paymentMethod: parsed.paymentMethod || 'upi',
                timestamp: new Date().toISOString(),
                confidenceScore: parseFloat((parsed.confidenceScore * categorization.confidence).toFixed(2)),
                rawPayload: smsText,
                syncStatus: 'pending_sync'
            };
            // 4. Update core state triggers
            setTransactions(prev => [newTx, ...prev]);
            // If it is a debit, auto-update corresponding category budget spent
            if (newTx.type === 'debit') {
                setBudgets(prev => prev.map(b => {
                    if (b.category === newTx.category) {
                        const updatedSpent = b.currentSpent + newTx.amount;
                        if (updatedSpent >= b.amountLimit * (b.alertThreshold / 100)) {
                            addToast(`⚠️ Budget warning: ${newTx.category.toUpperCase()} has crossed ${b.alertThreshold}% of limits!`, 'warning');
                        }
                        return { ...b, currentSpent: updatedSpent };
                    }
                    return b;
                }));
            }
            setParsedSmsResult({ parsed, categorization, newTx });
            addToast(`Processed ${newTx.type === 'debit' ? 'Expense' : 'Income'} of ₹${newTx.amount} from SMS!`);
        }
        catch (error) {
            react_native_1.Alert.alert('Parser Error', error.message || 'SMS parsing failure.');
        }
    };
    // ----------------------------------------------------
    // MANUAL TRANSACTION WRITER
    // ----------------------------------------------------
    const handleAddTransaction = () => {
        if (!newAmount || isNaN(parseFloat(newAmount)) || parseFloat(newAmount) <= 0) {
            react_native_1.Alert.alert('Invalid Amount', 'Please input a valid positive transaction amount.');
            return;
        }
        if (!newMerchant.trim()) {
            react_native_1.Alert.alert('Invalid Merchant', 'Please enter a merchant name.');
            return;
        }
        const newTx = {
            id: `manual-${Date.now()}`,
            userId: profile.userId,
            amount: parseFloat(newAmount),
            type: newType,
            category: newCategory,
            merchant: newMerchant.trim(),
            bankSource: 'Manual Sandbox Account',
            paymentMethod: 'cash',
            timestamp: new Date().toISOString(),
            confidenceScore: 1.0,
            syncStatus: 'synced'
        };
        setTransactions(prev => [newTx, ...prev]);
        if (newTx.type === 'debit') {
            setBudgets(prev => prev.map(b => {
                if (b.category === newTx.category) {
                    return { ...b, currentSpent: b.currentSpent + newTx.amount };
                }
                return b;
            }));
        }
        setShowAddModal(false);
        setNewAmount('');
        setNewMerchant('');
        addToast('Transaction recorded!');
    };
    // ----------------------------------------------------
    // INTERACTIVE ONBOARDING CONTROLLER
    // ----------------------------------------------------
    const handleOnboardingSubmit = () => {
        const incomeVal = parseFloat(obIncome);
        const savingsVal = parseFloat(obSavings);
        const salDateVal = parseInt(obSalaryDate);
        if (isNaN(incomeVal) || incomeVal <= 0) {
            react_native_1.Alert.alert('Income Invalid', 'Provide your valid income.');
            return;
        }
        if (isNaN(savingsVal) || savingsVal < 0 || savingsVal > incomeVal) {
            react_native_1.Alert.alert('Savings Invalid', 'Savings target must be less than monthly income.');
            return;
        }
        setProfile(prev => ({
            ...prev,
            monthlyIncome: incomeVal,
            fixedSavingsTarget: savingsVal,
            salaryDate: salDateVal || 1,
            onboardingCompleted: true
        }));
        setIsOnboarding(false);
        addToast('Savings-First Plan Activated!', 'success');
    };
    // ----------------------------------------------------
    // CALCULATIONS (Savings-First Logic)
    // ----------------------------------------------------
    // Fetch formulas from shared Core logic
    const totalExpenses = transactions
        .filter(t => t.type === 'debit')
        .reduce((sum, t) => sum + t.amount, 0);
    const totalIncome = transactions
        .filter(t => t.type === 'credit')
        .reduce((sum, t) => sum + t.amount, 0);
    const activeBudgetsLimit = budgets.reduce((sum, b) => sum + b.amountLimit, 0);
    const totalBillsExpected = bills.reduce((sum, b) => sum + b.amount, 0);
    const budgetSplits = (0, budget_js_1.calculateBudgetSplit)(profile.monthlyIncome, profile.fixedSavingsTarget, totalBillsExpected);
    const healthScoreReport = (0, budget_js_1.calculateFinancialHealth)(transactions, budgets, profile);
    // ----------------------------------------------------
    // EXCEL / CSV REPORT SHARING
    // ----------------------------------------------------
    const handleExportData = async () => {
        try {
            const csvHeader = 'ID,Date,Merchant,Category,Amount,Type,Source,Confidence\n';
            const csvRows = transactions.map(t => `"${t.id}","${t.timestamp.split('T')[0]}","${t.merchant.replace(/"/g, '""')}","${t.category}",${t.amount},"${t.type}","${t.bankSource}",${t.confidenceScore}`).join('\n');
            const csvContent = csvHeader + csvRows;
            if (react_native_1.Platform.OS === 'web') {
                alert('CSV Report successfully generated. Real device sharing triggered.');
            }
            else {
                await react_native_1.Share.share({
                    message: csvContent,
                    title: 'SmartSpend AI Financial Statement'
                });
            }
            addToast('CSV Statement Shared Successfully!');
        }
        catch (e) {
            react_native_1.Alert.alert('Export Failed', e.message);
        }
    };
    // ----------------------------------------------------
    // COMPONENT RENDERING SHIELDS
    // ----------------------------------------------------
    if (isLocked) {
        return (<react_native_1.SafeAreaView style={styles.lockContainer}>
        <react_native_1.StatusBar barStyle="light-content"/>
        <react_native_1.View style={styles.lockContent}>
          <react_native_1.View style={styles.logoBadgeContainer}>
            <react_native_1.View style={styles.neonIconCircle}>
              <lucide_react_native_1.Shield size={38} color="#A78BFA"/>
            </react_native_1.View>
            <react_native_1.Text style={styles.appNameText}>SMARTSPEND AI</react_native_1.Text>
            <react_native_1.Text style={styles.appSubtitleText}>Premium Automated Wealth Console</react_native_1.Text>
          </react_native_1.View>

          {authError && <react_native_1.Text style={styles.errorText}>{authError}</react_native_1.Text>}

          <react_native_1.TouchableOpacity style={styles.primaryActionButton} onPress={triggerBiometricAuthentication}>
            <lucide_react_native_1.Shield size={20} color="#0A0E17" style={{ marginRight: 8 }}/>
            <react_native_1.Text style={styles.primaryActionButtonText}>Unlock Sandbox Console</react_native_1.Text>
          </react_native_1.TouchableOpacity>

          <react_native_1.TouchableOpacity style={styles.secondaryTextButton} onPress={handleManualUnlock}>
            <react_native_1.Text style={styles.secondaryTextButtonText}>Bypass Biometrics (Sandbox Mode)</react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.View>
      </react_native_1.SafeAreaView>);
    }
    if (isOnboarding) {
        return (<react_native_1.SafeAreaView style={styles.mainContainer}>
        <react_native_1.StatusBar barStyle="light-content"/>
        <react_native_1.ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <react_native_1.View style={styles.headerSpacer}/>
          <react_native_1.Text style={styles.sectionHeaderTitle}>Build Savings-First Blueprint</react_native_1.Text>
          <react_native_1.Text style={styles.sectionSubTitle}>Traditional systems track expenses. SmartSpend secures savings first, budgeting only the remaining usable liquidity.</react_native_1.Text>

          <react_native_1.View style={styles.darkCardPanel}>
            <react_native_1.Text style={styles.cardHeaderTitle}>1. Monthly Cash Inflow</react_native_1.Text>
            <react_native_1.Text style={styles.inputHelperLabel}>Your net monthly salary or recurring income stream.</react_native_1.Text>
            <react_native_1.TextInput style={styles.textInputElement} value={obIncome} onChangeText={setObIncome} keyboardType="numeric" placeholder="e.g. 85000" placeholderTextColor="#475569"/>

            <react_native_1.Text style={[styles.cardHeaderTitle, { marginTop: 20 }]}>2. Fixed Monthly Savings Target</react_native_1.Text>
            <react_native_1.Text style={styles.inputHelperLabel}>Secure this immediately when salary hits. We shield this from expenses.</react_native_1.Text>
            <react_native_1.TextInput style={styles.textInputElement} value={obSavings} onChangeText={setObSavings} keyboardType="numeric" placeholder="e.g. 30000" placeholderTextColor="#475569"/>

            <react_native_1.Text style={[styles.cardHeaderTitle, { marginTop: 20 }]}>3. Primary Payday (Salary Date)</react_native_1.Text>
            <react_native_1.Text style={styles.inputHelperLabel}>Day of the month (1-31) when your primary salary clears.</react_native_1.Text>
            <react_native_1.TextInput style={styles.textInputElement} value={obSalaryDate} onChangeText={setObSalaryDate} keyboardType="numeric" placeholder="e.g. 1" placeholderTextColor="#475569"/>
          </react_native_1.View>

          <react_native_1.TouchableOpacity style={styles.primaryActionButton} onPress={handleOnboardingSubmit}>
            <lucide_react_native_1.CheckCircle size={20} color="#0A0E17" style={{ marginRight: 8 }}/>
            <react_native_1.Text style={styles.primaryActionButtonText}>Deploy AI Budget Blueprint</react_native_1.Text>
          </react_native_1.TouchableOpacity>

          <react_native_1.TouchableOpacity style={styles.secondaryTextButton} onPress={() => setIsOnboarding(false)}>
            <react_native_1.Text style={styles.secondaryTextButtonText}>Go Back to Dashboard</react_native_1.Text>
          </react_native_1.TouchableOpacity>
        </react_native_1.ScrollView>
      </react_native_1.SafeAreaView>);
    }
    // Filtered transactions for search & category selects
    const filteredTransactions = transactions.filter(t => {
        const matchesSearch = t.merchant.toLowerCase().includes(searchTerm.toLowerCase()) ||
            t.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });
    return (<react_native_1.SafeAreaView style={styles.mainContainer}>
      <react_native_1.StatusBar barStyle="light-content"/>
      
      {/* Toast Notification Container */}
      <react_native_1.View style={styles.toastHost}>
        {toasts.map(toast => (<react_native_1.View key={toast.id} style={[
                styles.toastPill,
                toast.type === 'warning' ? styles.toastWarning : styles.toastSuccess
            ]}>
            <react_native_1.Text style={styles.toastPillText}>{toast.message}</react_native_1.Text>
          </react_native_1.View>))}
      </react_native_1.View>

      {/* TOP HEADER BRANDING BANNER */}
      <react_native_1.View style={styles.topBrandNavHeader}>
        <react_native_1.View style={styles.brandHorizontalGroup}>
          <react_native_1.View style={styles.neonIconDot}>
            <lucide_react_native_1.Wallet size={18} color="#A78BFA"/>
          </react_native_1.View>
          <react_native_1.View>
            <react_native_1.Text style={styles.brandTitleText}>SMARTSPEND AI</react_native_1.Text>
            <react_native_1.Text style={styles.brandModeText}>PREMIUM SANDBOX ENGINE</react_native_1.Text>
          </react_native_1.View>
        </react_native_1.View>

        <react_native_1.TouchableOpacity style={styles.floatingAddIconHeader} onPress={() => setShowAddModal(true)}>
          <lucide_react_native_1.Plus size={20} color="#0A0E17"/>
        </react_native_1.TouchableOpacity>
      </react_native_1.View>

      <react_native_1.ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* -------------------- TAB 1: DASHBOARD -------------------- */}
        {activeTab === 'dashboard' && (<react_native_1.View style={styles.fadeContainer}>
            {/* SAVINGS blueprint & HEALTH OVERVIEW */}
            <react_native_1.View style={styles.wealthIndexVisualContainer}>
              <react_native_1.View style={styles.leftMetricsColumn}>
                <react_native_1.Text style={styles.smallOverlineLabel}>NET WEALTH INDEX</react_native_1.Text>
                <react_native_1.Text style={styles.largeTotalBalanceText}>₹{(profile.monthlyIncome - totalExpenses + totalIncome).toLocaleString()}</react_native_1.Text>
                
                <react_native_1.View style={styles.cashInflowOutflowRow}>
                  <react_native_1.View style={styles.flowBadgeGreen}>
                    <lucide_react_native_1.ArrowDownLeft size={12} color="#10B981" style={{ marginRight: 3 }}/>
                    <react_native_1.Text style={styles.flowBadgeGreenText}>+₹{totalIncome.toLocaleString()}</react_native_1.Text>
                  </react_native_1.View>
                  <react_native_1.View style={styles.flowBadgeRed}>
                    <lucide_react_native_1.ArrowUpRight size={12} color="#EF4444" style={{ marginRight: 3 }}/>
                    <react_native_1.Text style={styles.flowBadgeRedText}>-₹{totalExpenses.toLocaleString()}</react_native_1.Text>
                  </react_native_1.View>
                </react_native_1.View>
              </react_native_1.View>

              {/* Financial Health Score Circle Gauge */}
              <react_native_1.View style={styles.radialGaugeWrapper}>
                <react_native_svg_1.default width={90} height={90} viewBox="0 0 100 100">
                  {/* Background Track */}
                  <react_native_svg_1.Circle cx="50" cy="50" r="42" stroke="#1E293B" strokeWidth="8" fill="none"/>
                  {/* Gauge Progress Accent */}
                  <react_native_svg_1.Circle cx="50" cy="50" r="42" stroke="#8B5CF6" strokeWidth="8" fill="none" strokeDasharray={263} strokeDashoffset={263 - (263 * healthScoreReport.score) / 100} strokeLinecap="round" transform="rotate(-90 50 50)"/>
                  <react_native_svg_1.Text x="50" y="55" fontSize="20" fontWeight="bold" fill="#F1F5F9" textAnchor="middle">
                    {healthScoreReport.score}
                  </react_native_svg_1.Text>
                </react_native_svg_1.default>
                <react_native_1.Text style={styles.gaugeSubText}>Health Score</react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>

            {/* SAVINGS FIRST BLUEPRINT CARD */}
            <react_native_1.View style={styles.darkCardPanel}>
              <react_native_1.View style={styles.cardHeaderRow}>
                <react_native_1.View>
                  <react_native_1.Text style={styles.cardHeaderTitle}>Savings-First Allocation</react_native_1.Text>
                  <react_native_1.Text style={styles.cardHeaderSubText}>Income divided prior to spending cycles</react_native_1.Text>
                </react_native_1.View>
                <react_native_1.TouchableOpacity onPress={() => setIsOnboarding(true)}>
                  <lucide_react_native_1.Settings size={18} color="#94A3B8"/>
                </react_native_1.TouchableOpacity>
              </react_native_1.View>

              {/* Income allocation slider bars */}
              <react_native_1.View style={{ marginTop: 15 }}>
                {/* 1st Allocation: Protected Fixed Savings */}
                <react_native_1.View style={styles.allocationRow}>
                  <react_native_1.View style={styles.flexRowBetween}>
                    <react_native_1.Text style={styles.allocationLabel}>🛡️ Fixed Savings (Locked)</react_native_1.Text>
                    <react_native_1.Text style={styles.allocationValueText}>₹{profile.fixedSavingsTarget.toLocaleString()}</react_native_1.Text>
                  </react_native_1.View>
                  <react_native_1.View style={styles.trackProgressContainer}>
                    <react_native_1.View style={[styles.progressBarFill, { width: `${(profile.fixedSavingsTarget / profile.monthlyIncome) * 100}%`, backgroundColor: '#10B981' }]}/>
                  </react_native_1.View>
                </react_native_1.View>

                {/* 2nd Allocation: Subscriptions & Fixed Expenses */}
                <react_native_1.View style={styles.allocationRow}>
                  <react_native_1.View style={styles.flexRowBetween}>
                    <react_native_1.Text style={styles.allocationLabel}>🔌 Recurring Bills & Subscriptions</react_native_1.Text>
                    <react_native_1.Text style={styles.allocationValueText}>₹{totalBillsExpected.toLocaleString()}</react_native_1.Text>
                  </react_native_1.View>
                  <react_native_1.View style={styles.trackProgressContainer}>
                    <react_native_1.View style={[styles.progressBarFill, { width: `${(totalBillsExpected / profile.monthlyIncome) * 100}%`, backgroundColor: '#3B82F6' }]}/>
                  </react_native_1.View>
                </react_native_1.View>

                {/* 3rd Allocation: Usable Allowance Left */}
                <react_native_1.View style={styles.allocationRow}>
                  <react_native_1.View style={styles.flexRowBetween}>
                    <react_native_1.Text style={styles.allocationLabel}>💸 Flexible Spending Limit</react_native_1.Text>
                    <react_native_1.Text style={styles.allocationValueText}>₹{budgetSplits.usableAllowance.toLocaleString()}</react_native_1.Text>
                  </react_native_1.View>
                  <react_native_1.View style={styles.trackProgressContainer}>
                    <react_native_1.View style={[styles.progressBarFill, { width: `${(budgetSplits.usableAllowance / profile.monthlyIncome) * 100}%`, backgroundColor: '#F59E0B' }]}/>
                  </react_native_1.View>
                </react_native_1.View>
              </react_native_1.View>

              <react_native_1.View style={styles.premiumQuoteBanner}>
                <react_native_1.Text style={styles.premiumQuoteText}>
                  "Remaining daily flexible limit allowance is **₹{budgetSplits.dailyAllowance.toFixed(0)}**. Keep your expenses below this threshold to preserve savings goals."
                </react_native_1.Text>
              </react_native_1.View>
            </react_native_1.View>

            {/* INTERACTIVE ASSETS TREND AREA GRAPH */}
            <react_native_1.View style={styles.darkCardPanel}>
              <react_native_1.Text style={styles.cardHeaderTitle}>Projected Wealth Scaling</react_native_1.Text>
              <react_native_1.Text style={styles.cardHeaderSubText}>Savings growth trajectory over 6 months</react_native_1.Text>

              {/* Handcrafted high performance SVG Area Chart */}
              <react_native_1.View style={{ alignItems: 'center', marginTop: 15 }}>
                <react_native_svg_1.default width={width - 48} height={140} viewBox="0 0 300 120">
                  <react_native_svg_1.LinearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <react_native_svg_1.Stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4"/>
                    <react_native_svg_1.Stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0"/>
                  </react_native_svg_1.LinearGradient>
                  {/* Fill Area */}
                  <react_native_svg_1.Path d="M0,100 L50,85 L100,72 L150,55 L200,42 L250,22 L300,10 L300,110 L0,110 Z" fill="url(#grad)"/>
                  {/* Stroke Line */}
                  <react_native_svg_1.Path d="M0,100 L50,85 L100,72 L150,55 L200,42 L250,22 L300,10" fill="none" stroke="#8B5CF6" strokeWidth="3"/>
                  {/* Data Point Dots */}
                  <react_native_svg_1.Circle cx="0" cy="100" r="4" fill="#A78BFA"/>
                  <react_native_svg_1.Circle cx="50" cy="85" r="4" fill="#A78BFA"/>
                  <react_native_svg_1.Circle cx="100" cy="72" r="4" fill="#A78BFA"/>
                  <react_native_svg_1.Circle cx="150" cy="55" r="4" fill="#A78BFA"/>
                  <react_native_svg_1.Circle cx="200" cy="42" r="4" fill="#A78BFA"/>
                  <react_native_svg_1.Circle cx="250" cy="22" r="4" fill="#A78BFA"/>
                  <react_native_svg_1.Circle cx="300" cy="10" r="4" fill="#A78BFA"/>
                </react_native_svg_1.default>
                <react_native_1.View style={[styles.flexRowBetween, { width: width - 56, marginTop: 8 }]}>
                  <react_native_1.Text style={styles.graphAxisText}>Jan</react_native_1.Text>
                  <react_native_1.Text style={styles.graphAxisText}>Feb</react_native_1.Text>
                  <react_native_1.Text style={styles.graphAxisText}>Mar</react_native_1.Text>
                  <react_native_1.Text style={styles.graphAxisText}>Apr</react_native_1.Text>
                  <react_native_1.Text style={styles.graphAxisText}>May</react_native_1.Text>
                  <react_native_1.Text style={styles.graphAxisText}>Jun</react_native_1.Text>
                </react_native_1.View>
              </react_native_1.View>
            </react_native_1.View>

            {/* ARTIFICIAL INTELLIGENCE RECOMMENDATIONS PANEL */}
            <react_native_1.Text style={styles.sectionHeaderTitle}>Automated Wealth Insights</react_native_1.Text>
            {healthScoreReport.insights.map((insight, idx) => (<react_native_1.View key={idx} style={[styles.insightAlertPill, { borderLeftColor: '#F59E0B' }]}>
                <react_native_1.View style={styles.insightContentIconGroup}>
                  <lucide_react_native_1.AlertCircle size={22} color="#F59E0B" style={{ marginRight: 12 }}/>
                  <react_native_1.View style={{ flex: 1 }}>
                    <react_native_1.Text style={styles.insightPillHeading}>Financial Health Insight</react_native_1.Text>
                    <react_native_1.Text style={styles.insightPillText}>{insight}</react_native_1.Text>
                  </react_native_1.View>
                </react_native_1.View>
              </react_native_1.View>))}
            
            {healthScoreReport.insights.length === 0 && (<react_native_1.View style={[styles.insightAlertPill, { borderLeftColor: '#10B981' }]}>
                <react_native_1.View style={styles.insightContentIconGroup}>
                  <lucide_react_native_1.CheckCircle size={22} color="#10B981" style={{ marginRight: 12 }}/>
                  <react_native_1.View style={{ flex: 1 }}>
                    <react_native_1.Text style={styles.insightPillHeading}>All Clear</react_native_1.Text>
                    <react_native_1.Text style={styles.insightPillText}>Your transactions are completely within optimal limits. Premium performance!</react_native_1.Text>
                  </react_native_1.View>
                </react_native_1.View>
              </react_native_1.View>)}
          </react_native_1.View>)}

        {/* -------------------- TAB 2: TRANSACTIONS -------------------- */}
        {activeTab === 'transactions' && (<react_native_1.View style={styles.fadeContainer}>
            {/* SEARCH AND FILTERS BAR */}
            <react_native_1.View style={styles.searchBarContainer}>
              <react_native_1.View style={styles.searchBoxElement}>
                <lucide_react_native_1.Search size={18} color="#94A3B8" style={{ marginRight: 8 }}/>
                <react_native_1.TextInput style={styles.searchTextInput} value={searchTerm} onChangeText={setSearchTerm} placeholder="Search merchant or category..." placeholderTextColor="#475569"/>
              </react_native_1.View>
              <react_native_1.TouchableOpacity style={styles.exportReportButton} onPress={handleExportData}>
                <lucide_react_native_1.FileText size={18} color="#F1F5F9"/>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>

            {/* CATEGORY FILTER CAROUSEL */}
            <react_native_1.ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterCarousel}>
              <react_native_1.TouchableOpacity style={[styles.filterChip, selectedCategory === 'all' && styles.filterChipActive]} onPress={() => setSelectedCategory('all')}>
                <react_native_1.Text style={[styles.filterChipText, selectedCategory === 'all' && styles.filterChipTextActive]}>All Logs</react_native_1.Text>
              </react_native_1.TouchableOpacity>
              {Object.keys(CATEGORY_COLORS).map(catKey => (<react_native_1.TouchableOpacity key={catKey} style={[styles.filterChip, selectedCategory === catKey && styles.filterChipActive]} onPress={() => setSelectedCategory(catKey)}>
                  <react_native_1.Text style={[styles.filterChipText, selectedCategory === catKey && styles.filterChipTextActive]}>
                    {CATEGORY_EMOJIS[catKey]} {catKey.toUpperCase()}
                  </react_native_1.Text>
                </react_native_1.TouchableOpacity>))}
            </react_native_1.ScrollView>

            <react_native_1.View style={styles.darkCardPanel}>
              <react_native_1.Text style={styles.cardHeaderTitle}>Transaction Ledger</react_native_1.Text>
              <react_native_1.Text style={styles.cardHeaderSubText}>Showing {filteredTransactions.length} items</react_native_1.Text>

              {filteredTransactions.map((tx) => (<react_native_1.View key={tx.id} style={styles.ledgerListItem}>
                  <react_native_1.View style={styles.ledgerIconContainer}>
                    <react_native_1.Text style={{ fontSize: 20 }}>{CATEGORY_EMOJIS[tx.category] || '💸'}</react_native_1.Text>
                  </react_native_1.View>
                  
                  <react_native_1.View style={{ flex: 1, marginLeft: 12 }}>
                    <react_native_1.Text style={styles.ledgerMerchantName} numberOfLines={1}>{tx.merchant}</react_native_1.Text>
                    <react_native_1.View style={styles.flexRowItems}>
                      <react_native_1.Text style={styles.ledgerBankSourceLabel}>{tx.bankSource}</react_native_1.Text>
                      {tx.confidenceScore < 1 && (<react_native_1.Text style={styles.badgeConfidenceText}>AI: {(tx.confidenceScore * 100).toFixed(0)}%</react_native_1.Text>)}
                    </react_native_1.View>
                  </react_native_1.View>

                  <react_native_1.View style={{ alignItems: 'flex-end' }}>
                    <react_native_1.Text style={[
                    styles.ledgerAmountText,
                    tx.type === 'credit' ? styles.creditGreenColor : styles.debitWhiteColor
                ]}>
                      {tx.type === 'credit' ? '+' : '-'}₹{tx.amount.toLocaleString()}
                    </react_native_1.Text>
                    <react_native_1.Text style={styles.ledgerTimestampLabel}>
                      {new Date(tx.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </react_native_1.Text>
                  </react_native_1.View>
                </react_native_1.View>))}

              {filteredTransactions.length === 0 && (<react_native_1.View style={styles.emptySearchHost}>
                  <lucide_react_native_1.AlertCircle size={40} color="#475569" style={{ marginBottom: 10 }}/>
                  <react_native_1.Text style={styles.emptySearchText}>No matching transaction statements located.</react_native_1.Text>
                </react_native_1.View>)}
            </react_native_1.View>
          </react_native_1.View>)}

        {/* -------------------- TAB 3: BUDGETS & SAVINGS -------------------- */}
        {activeTab === 'budgets' && (<react_native_1.View style={styles.fadeContainer}>
            {/* SAVINGS TARGET PROGRESS CARDS */}
            <react_native_1.Text style={styles.sectionHeaderTitle}>Automated Savings Targets</react_native_1.Text>
            {goals.map(goal => {
                const progressPct = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                return (<react_native_1.View key={goal.id} style={styles.darkCardPanel}>
                  <react_native_1.View style={styles.flexRowBetween}>
                    <react_native_1.Text style={styles.goalLabelTitle}>{goal.name}</react_native_1.Text>
                    <react_native_1.Text style={styles.goalMetricValue}>₹{goal.currentAmount.toLocaleString()} / ₹{goal.targetAmount.toLocaleString()}</react_native_1.Text>
                  </react_native_1.View>
                  <react_native_1.View style={styles.trackProgressContainer}>
                    <react_native_1.View style={[styles.progressBarFill, { width: `${progressPct}%`, backgroundColor: '#8B5CF6' }]}/>
                  </react_native_1.View>
                  <react_native_1.View style={styles.flexRowBetween}>
                    <react_native_1.Text style={styles.savingsPlanAutoText}>🚀 ₹{goal.reservedMonthly.toLocaleString()} reserved monthly</react_native_1.Text>
                    <react_native_1.Text style={styles.savingsPlanPctText}>{progressPct.toFixed(0)}% Completed</react_native_1.Text>
                  </react_native_1.View>
                </react_native_1.View>);
            })}

            {/* DYNAMIC BUDGET TRACKER PILLS */}
            <react_native_1.Text style={styles.sectionHeaderTitle}>Monthly Spending Caps</react_native_1.Text>
            <react_native_1.View style={styles.darkCardPanel}>
              {budgets.map(budget => {
                const spentPct = Math.min((budget.currentSpent / budget.amountLimit) * 100, 100);
                const barColor = spentPct > 90 ? '#EF4444' : spentPct > 70 ? '#F59E0B' : '#10B981';
                return (<react_native_1.View key={budget.id} style={styles.budgetGridListItem}>
                    <react_native_1.View style={styles.flexRowBetween}>
                      <react_native_1.View style={styles.flexRowItems}>
                        <react_native_1.Text style={{ fontSize: 16, marginRight: 6 }}>{CATEGORY_EMOJIS[budget.category]}</react_native_1.Text>
                        <react_native_1.Text style={styles.budgetNameLabel}>{budget.category.toUpperCase()}</react_native_1.Text>
                      </react_native_1.View>
                      <react_native_1.Text style={styles.budgetLimitsLabel}>₹{budget.currentSpent.toLocaleString()} / ₹{budget.amountLimit.toLocaleString()}</react_native_1.Text>
                    </react_native_1.View>
                    <react_native_1.View style={styles.trackProgressContainer}>
                      <react_native_1.View style={[styles.progressBarFill, { width: `${spentPct}%`, backgroundColor: barColor }]}/>
                    </react_native_1.View>
                  </react_native_1.View>);
            })}
            </react_native_1.View>

            {/* ACTIVE SUBSCRIPTIONS DETECTED */}
            <react_native_1.Text style={styles.sectionHeaderTitle}>Simulated Subscriptions</react_native_1.Text>
            <react_native_1.View style={styles.darkCardPanel}>
              {bills.map(bill => (<react_native_1.View key={bill.id} style={styles.billGridRowItem}>
                  <react_native_1.View style={styles.flexRowItems}>
                    <react_native_1.Text style={{ fontSize: 18, marginRight: 8 }}>{CATEGORY_EMOJIS[bill.category]}</react_native_1.Text>
                    <react_native_1.View>
                      <react_native_1.Text style={styles.billNameTitle}>{bill.name}</react_native_1.Text>
                      <react_native_1.Text style={styles.billCycleDate}>Due on {new Date(bill.nextDueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</react_native_1.Text>
                    </react_native_1.View>
                  </react_native_1.View>
                  <react_native_1.Text style={styles.billPriceLabel}>₹{bill.amount.toLocaleString()}</react_native_1.Text>
                </react_native_1.View>))}
            </react_native_1.View>
          </react_native_1.View>)}

        {/* -------------------- TAB 4: AUTOMATION SANDBOX -------------------- */}
        {activeTab === 'automation' && (<react_native_1.View style={styles.fadeContainer}>
            <react_native_1.View style={styles.darkCardPanel}>
              <react_native_1.Text style={styles.cardHeaderTitle}>Transactional SMS AI Engine</react_native_1.Text>
              <react_native_1.Text style={styles.cardHeaderSubText}>Simulate raw banking notification delivery triggers. Watch the compiler parse, categorize, and update financial blueprints in real-time.</react_native_1.Text>

              {/* TEMPLATES DROPDOWN PICKER */}
              <react_native_1.Text style={styles.inputSectionDividerLabel}>1. Select Sample Bank SMS Template</react_native_1.Text>
              {MOCK_SMS_TEMPLATES.map((tmpl, idx) => (<react_native_1.TouchableOpacity key={idx} style={styles.templateSelectionPill} onPress={() => {
                    setCustomSmsText(tmpl);
                    addToast('SMS Template Loaded!');
                }}>
                  <lucide_react_native_1.Play size={12} color="#A78BFA" style={{ marginRight: 8 }}/>
                  <react_native_1.Text style={styles.templateTextContent} numberOfLines={1}>{tmpl}</react_native_1.Text>
                </react_native_1.TouchableOpacity>))}

              {/* MANUAL RAW SMS BOX */}
              <react_native_1.Text style={[styles.inputSectionDividerLabel, { marginTop: 15 }]}>2. Edit Raw Text Payload</react_native_1.Text>
              <react_native_1.TextInput style={styles.rawSmsInputArea} multiline numberOfLines={3} value={customSmsText} onChangeText={setCustomSmsText} placeholder="Insert custom banking transactional message logs..." placeholderTextColor="#475569"/>

              <react_native_1.TouchableOpacity style={styles.primaryActionButton} onPress={() => handleSimulateSms(customSmsText)}>
                <lucide_react_native_1.RefreshCw size={18} color="#0A0E17" style={{ marginRight: 8 }}/>
                <react_native_1.Text style={styles.primaryActionButtonText}>Deploy SMS Parsing Algorithm</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>

            {/* PROCESSING PIPELINE TELEMETRY OUTPUT */}
            {parsedSmsResult && (<react_native_1.View style={styles.darkCardPanel}>
                <react_native_1.Text style={styles.cardHeaderTitle}>Telemetry Real-time Matrix</react_native_1.Text>
                
                <react_native_1.View style={styles.telemetryGridRow}>
                  <react_native_1.Text style={styles.telemetryKeyLabel}>SMS Parser Result:</react_native_1.Text>
                  <react_native_1.Text style={styles.telemetryValueText}>
                    Amount: ₹{parsedSmsResult.parsed.amount} | Type: {parsedSmsResult.parsed.type.toUpperCase()} | Bank: {parsedSmsResult.parsed.bankSource}
                  </react_native_1.Text>
                </react_native_1.View>

                <react_native_1.View style={styles.telemetryGridRow}>
                  <react_native_1.Text style={styles.telemetryKeyLabel}>AI Classifier Index:</react_native_1.Text>
                  <react_native_1.Text style={styles.telemetryValueText}>
                    Category: {parsedSmsResult.categorization.category.toUpperCase()} | Fuzzy Score: {(parsedSmsResult.categorization.confidence * 100).toFixed(0)}%
                  </react_native_1.Text>
                </react_native_1.View>

                <react_native_1.View style={styles.telemetryGridRow}>
                  <react_native_1.Text style={styles.telemetryKeyLabel}>Unified Payload Sync:</react_native_1.Text>
                  <react_native_1.Text style={styles.telemetryValueText}>
                    ID: {parsedSmsResult.newTx.id} | Status: Pending DB Sync
                  </react_native_1.Text>
                </react_native_1.View>
              </react_native_1.View>)}

            {/* NATIVE SETTINGS & INTEGRATIONS PANEL */}
            <react_native_1.Text style={styles.sectionHeaderTitle}>Sandbox Native Credentials</react_native_1.Text>
            <react_native_1.View style={styles.darkCardPanel}>
              <react_native_1.View style={styles.switchListItem}>
                <react_native_1.View>
                  <react_native_1.Text style={styles.switchLabelTitle}>Foreground SMS Listener</react_native_1.Text>
                  <react_native_1.Text style={styles.switchLabelSubText}>Parse incoming native bank messages instantly</react_native_1.Text>
                </react_native_1.View>
                <react_native_1.Switch value={true} trackColor={{ false: '#1E293B', true: '#8B5CF6' }} thumbColor="#FFFFFF"/>
              </react_native_1.View>

              <react_native_1.View style={[styles.switchListItem, { borderBottomWidth: 0 }]}>
                <react_native_1.View>
                  <react_native_1.Text style={styles.switchLabelTitle}>Secure Biometrics Enabled</react_native_1.Text>
                  <react_native_1.Text style={styles.switchLabelSubText}>Prompt Touch/Face ID when opening app</react_native_1.Text>
                </react_native_1.View>
                <react_native_1.Switch value={biometricEnabled} onValueChange={setBiometricEnabled} trackColor={{ false: '#1E293B', true: '#8B5CF6' }} thumbColor="#FFFFFF"/>
              </react_native_1.View>
            </react_native_1.View>
          </react_native_1.View>)}

        <react_native_1.View style={styles.bottomSpacerPad}/>
      </react_native_1.ScrollView>

      {/* -------------------- DYNAMIC MODALS -------------------- */}
      {/* MANUAL TRANSACTION RECORDER MODAL */}
      <react_native_1.Modal visible={showAddModal} animationType="slide" transparent>
        <react_native_1.View style={styles.modalBackdropMask}>
          <react_native_1.View style={styles.modalContentCard}>
            <react_native_1.Text style={styles.modalTitleText}>Record Expense Statement</react_native_1.Text>

            <react_native_1.Text style={styles.modalInputLabel}>1. Select Inflow / Outflow Type</react_native_1.Text>
            <react_native_1.View style={styles.toggleButtonGroup}>
              <react_native_1.TouchableOpacity style={[styles.toggleButtonItem, newType === 'debit' && styles.toggleButtonActive]} onPress={() => setNewType('debit')}>
                <react_native_1.Text style={[styles.toggleButtonText, newType === 'debit' && styles.toggleButtonTextActive]}>Debit (Expense)</react_native_1.Text>
              </react_native_1.TouchableOpacity>
              <react_native_1.TouchableOpacity style={[styles.toggleButtonItem, newType === 'credit' && styles.toggleButtonActive]} onPress={() => setNewType('credit')}>
                <react_native_1.Text style={[styles.toggleButtonText, newType === 'credit' && styles.toggleButtonTextActive]}>Credit (Income)</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>

            <react_native_1.Text style={styles.modalInputLabel}>2. Financial Amount (₹)</react_native_1.Text>
            <react_native_1.TextInput style={styles.modalTextInput} value={newAmount} onChangeText={setNewAmount} keyboardType="numeric" placeholder="0.00" placeholderTextColor="#475569"/>

            <react_native_1.Text style={styles.modalInputLabel}>3. Merchant or Source Name</react_native_1.Text>
            <react_native_1.TextInput style={styles.modalTextInput} value={newMerchant} onChangeText={setNewMerchant} placeholder="e.g. Swiggy, Starbucks, Office Salary" placeholderTextColor="#475569"/>

            <react_native_1.Text style={styles.modalInputLabel}>4. Select Category</react_native_1.Text>
            <react_native_1.View style={styles.modalCategoryGrid}>
              {Object.keys(CATEGORY_COLORS).map(catKey => (<react_native_1.TouchableOpacity key={catKey} style={[
                styles.modalCategoryChip,
                newCategory === catKey && { borderColor: CATEGORY_COLORS[catKey] }
            ]} onPress={() => setNewCategory(catKey)}>
                  <react_native_1.Text style={styles.modalCategoryChipText}>
                    {CATEGORY_EMOJIS[catKey]} {catKey}
                  </react_native_1.Text>
                </react_native_1.TouchableOpacity>))}
            </react_native_1.View>

            <react_native_1.View style={styles.modalActionButtonRow}>
              <react_native_1.TouchableOpacity style={styles.modalCancelButton} onPress={() => setShowAddModal(false)}>
                <react_native_1.Text style={styles.modalCancelButtonText}>Dismiss</react_native_1.Text>
              </react_native_1.TouchableOpacity>
              <react_native_1.TouchableOpacity style={styles.modalConfirmButton} onPress={handleAddTransaction}>
                <react_native_1.Text style={styles.modalConfirmButtonText}>Confirm Ledger Entry</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </react_native_1.View>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.Modal>

      {/* BOTTOM TAB NAV BAR */}
      <react_native_1.View style={styles.bottomTabNavWrapper}>
        <react_native_1.TouchableOpacity style={[styles.tabNavigationItem, activeTab === 'dashboard' && styles.tabNavigationItemActive]} onPress={() => setActiveTab('dashboard')}>
          <lucide_react_native_1.TrendingUp size={22} color={activeTab === 'dashboard' ? '#8B5CF6' : '#94A3B8'}/>
          <react_native_1.Text style={[styles.tabNavigationLabel, activeTab === 'dashboard' && styles.tabNavigationLabelActive]}>Overview</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.TouchableOpacity style={[styles.tabNavigationItem, activeTab === 'transactions' && styles.tabNavigationItemActive]} onPress={() => setActiveTab('transactions')}>
          <lucide_react_native_1.Wallet size={22} color={activeTab === 'transactions' ? '#8B5CF6' : '#94A3B8'}/>
          <react_native_1.Text style={[styles.tabNavigationLabel, activeTab === 'transactions' && styles.tabNavigationLabelActive]}>Ledger</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.TouchableOpacity style={[styles.tabNavigationItem, activeTab === 'budgets' && styles.tabNavigationItemActive]} onPress={() => setActiveTab('budgets')}>
          <lucide_react_native_1.PieChart size={22} color={activeTab === 'budgets' ? '#8B5CF6' : '#94A3B8'}/>
          <react_native_1.Text style={[styles.tabNavigationLabel, activeTab === 'budgets' && styles.tabNavigationLabelActive]}>Budgets</react_native_1.Text>
        </react_native_1.TouchableOpacity>

        <react_native_1.TouchableOpacity style={[styles.tabNavigationItem, activeTab === 'automation' && styles.tabNavigationItemActive]} onPress={() => setActiveTab('automation')}>
          <lucide_react_native_1.Settings size={22} color={activeTab === 'automation' ? '#8B5CF6' : '#94A3B8'}/>
          <react_native_1.Text style={[styles.tabNavigationLabel, activeTab === 'automation' && styles.tabNavigationLabelActive]}>Automation</react_native_1.Text>
        </react_native_1.TouchableOpacity>
      </react_native_1.View>

    </react_native_1.SafeAreaView>);
}
// ----------------------------------------------------
// HIGH FIDELITY FINTECH DARK STYLE SHEET
// ----------------------------------------------------
const styles = react_native_1.StyleSheet.create({
    // Main Layout Wrappers
    mainContainer: {
        flex: 1,
        backgroundColor: '#0A0E17'
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 10
    },
    bottomSpacerPad: {
        height: 100
    },
    flexRowBetween: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    flexRowItems: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    // Toast Container
    toastHost: {
        position: 'absolute',
        top: react_native_1.Platform.OS === 'ios' ? 60 : 40,
        left: 20,
        right: 20,
        zIndex: 9999,
        alignItems: 'center'
    },
    toastPill: {
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 25,
        marginVertical: 4,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 5,
        width: '100%'
    },
    toastSuccess: {
        backgroundColor: 'rgba(16, 185, 129, 0.95)',
        borderWidth: 1,
        borderColor: '#34D399'
    },
    toastWarning: {
        backgroundColor: 'rgba(239, 68, 68, 0.95)',
        borderWidth: 1,
        borderColor: '#F87171'
    },
    toastPillText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 13,
        textAlign: 'center'
    },
    // Lock Authentication Screen
    lockContainer: {
        flex: 1,
        backgroundColor: '#0A0E17',
        justifyContent: 'center',
        alignItems: 'center'
    },
    lockContent: {
        width: '85%',
        alignItems: 'center'
    },
    logoBadgeContainer: {
        alignItems: 'center',
        marginBottom: 40
    },
    neonIconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        borderColor: 'rgba(139, 92, 246, 0.4)',
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#8B5CF6',
        shadowOpacity: 0.2,
        shadowRadius: 20,
        marginBottom: 20
    },
    appNameText: {
        color: '#FFFFFF',
        fontSize: 26,
        fontWeight: '900',
        letterSpacing: 2
    },
    appSubtitleText: {
        color: '#64748B',
        fontSize: 13,
        marginTop: 6,
        textAlign: 'center'
    },
    errorText: {
        color: '#EF4444',
        fontSize: 13,
        marginBottom: 20,
        textAlign: 'center',
        fontWeight: '600'
    },
    // Header Nav Bar
    topBrandNavHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B',
        backgroundColor: '#0A0E17'
    },
    brandHorizontalGroup: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    neonIconDot: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(139, 92, 246, 0.15)',
        borderColor: 'rgba(139, 92, 246, 0.3)',
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10
    },
    brandTitleText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 1
    },
    brandModeText: {
        color: '#8B5CF6',
        fontSize: 9,
        fontWeight: 'bold',
        letterSpacing: 0.5
    },
    floatingAddIconHeader: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#A78BFA',
        justifyContent: 'center',
        alignItems: 'center'
    },
    // Premium Translucent Glass Card Panels
    darkCardPanel: {
        backgroundColor: 'rgba(20, 26, 40, 0.7)',
        borderRadius: 16,
        borderColor: '#1E293B',
        borderWidth: 1,
        padding: 16,
        marginVertical: 8,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 3
    },
    cardHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B',
        paddingBottom: 10
    },
    cardHeaderTitle: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800'
    },
    cardHeaderSubText: {
        color: '#64748B',
        fontSize: 11,
        marginTop: 2
    },
    // Wealth Indices Layouts
    wealthIndexVisualContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'rgba(139, 92, 246, 0.08)',
        borderRadius: 20,
        borderColor: 'rgba(139, 92, 246, 0.2)',
        borderWidth: 1,
        padding: 18,
        marginVertical: 10
    },
    leftMetricsColumn: {
        flex: 1
    },
    smallOverlineLabel: {
        color: '#A78BFA',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1.5
    },
    largeTotalBalanceText: {
        color: '#F1F5F9',
        fontSize: 28,
        fontWeight: '900',
        marginTop: 4
    },
    cashInflowOutflowRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 10
    },
    flowBadgeGreen: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(16, 185, 129, 0.12)',
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 20,
        marginRight: 6
    },
    flowBadgeGreenText: {
        color: '#10B981',
        fontSize: 11,
        fontWeight: 'bold'
    },
    flowBadgeRed: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(239, 68, 68, 0.12)',
        paddingVertical: 4,
        paddingHorizontal: 8,
        borderRadius: 20
    },
    flowBadgeRedText: {
        color: '#EF4444',
        fontSize: 11,
        fontWeight: 'bold'
    },
    radialGaugeWrapper: {
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10
    },
    gaugeSubText: {
        color: '#94A3B8',
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 4
    },
    // Onboarding Screen Inputs
    headerSpacer: {
        height: 20
    },
    sectionHeaderTitle: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '800',
        marginTop: 16,
        marginBottom: 6,
        letterSpacing: 0.5
    },
    sectionSubTitle: {
        color: '#64748B',
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 16
    },
    inputHelperLabel: {
        color: '#94A3B8',
        fontSize: 11,
        marginVertical: 4
    },
    textInputElement: {
        backgroundColor: '#0F172A',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 8,
        color: '#FFFFFF',
        padding: 12,
        fontSize: 15,
        marginTop: 6
    },
    // Allocation sliders
    allocationRow: {
        marginVertical: 8
    },
    allocationLabel: {
        color: '#94A3B8',
        fontSize: 12,
        fontWeight: '600'
    },
    allocationValueText: {
        color: '#F1F5F9',
        fontSize: 13,
        fontWeight: 'bold'
    },
    trackProgressContainer: {
        height: 6,
        backgroundColor: '#1E293B',
        borderRadius: 3,
        marginTop: 6,
        overflow: 'hidden'
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 3
    },
    premiumQuoteBanner: {
        marginTop: 14,
        backgroundColor: 'rgba(245, 158, 11, 0.08)',
        borderColor: 'rgba(245, 158, 11, 0.2)',
        borderWidth: 1,
        borderRadius: 10,
        padding: 10
    },
    premiumQuoteText: {
        color: '#F59E0B',
        fontSize: 11,
        lineHeight: 16,
        fontStyle: 'italic'
    },
    // Graph styling
    graphAxisText: {
        color: '#475569',
        fontSize: 10,
        fontWeight: 'bold'
    },
    // Insights List Item
    insightAlertPill: {
        backgroundColor: 'rgba(20, 26, 40, 0.7)',
        borderRadius: 12,
        borderColor: '#1E293B',
        borderWidth: 1,
        borderLeftWidth: 4,
        padding: 12,
        marginVertical: 6
    },
    insightContentIconGroup: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    insightPillHeading: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '800'
    },
    insightPillText: {
        color: '#94A3B8',
        fontSize: 11,
        marginTop: 3,
        lineHeight: 16
    },
    // Search & Filter Bars
    searchBarContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 10
    },
    searchBoxElement: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(20, 26, 40, 0.7)',
        borderColor: '#1E293B',
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44
    },
    searchTextInput: {
        flex: 1,
        color: '#FFFFFF',
        fontSize: 14
    },
    exportReportButton: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#8B5CF6',
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 10
    },
    filterCarousel: {
        marginVertical: 6,
        maxHeight: 38
    },
    filterChip: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#1E293B',
        marginRight: 8,
        justifyContent: 'center'
    },
    filterChipActive: {
        backgroundColor: '#8B5CF6'
    },
    filterChipText: {
        color: '#94A3B8',
        fontSize: 11,
        fontWeight: 'bold'
    },
    filterChipTextActive: {
        color: '#FFFFFF'
    },
    // Ledger List Styling
    ledgerListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B'
    },
    ledgerIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: '#0F172A',
        borderColor: '#1E293B',
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center'
    },
    ledgerMerchantName: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700'
    },
    ledgerBankSourceLabel: {
        color: '#475569',
        fontSize: 11,
        marginTop: 2
    },
    badgeConfidenceText: {
        color: '#8B5CF6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        fontSize: 9,
        paddingHorizontal: 4,
        paddingVertical: 1,
        borderRadius: 4,
        marginLeft: 6,
        marginTop: 2,
        fontWeight: 'bold'
    },
    ledgerAmountText: {
        fontSize: 14,
        fontWeight: '800'
    },
    ledgerTimestampLabel: {
        color: '#475569',
        fontSize: 10,
        marginTop: 3
    },
    debitWhiteColor: {
        color: '#F1F5F9'
    },
    creditGreenColor: {
        color: '#10B981'
    },
    emptySearchHost: {
        paddingVertical: 40,
        alignItems: 'center',
        justifyContent: 'center'
    },
    emptySearchText: {
        color: '#475569',
        fontSize: 12
    },
    // Goals and limits grid lists
    goalLabelTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700'
    },
    goalMetricValue: {
        color: '#A78BFA',
        fontSize: 12,
        fontWeight: '800'
    },
    savingsPlanAutoText: {
        color: '#64748B',
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 6
    },
    savingsPlanPctText: {
        color: '#A78BFA',
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 6
    },
    budgetGridListItem: {
        marginVertical: 10
    },
    budgetNameLabel: {
        color: '#F1F5F9',
        fontSize: 12,
        fontWeight: 'bold'
    },
    budgetLimitsLabel: {
        color: '#94A3B8',
        fontSize: 11,
        fontWeight: 'bold'
    },
    // Bill items lists
    billGridRowItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B'
    },
    billNameTitle: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold'
    },
    billCycleDate: {
        color: '#475569',
        fontSize: 10,
        marginTop: 2
    },
    billPriceLabel: {
        color: '#F1F5F9',
        fontSize: 13,
        fontWeight: '800'
    },
    // Automation Sandbox
    inputSectionDividerLabel: {
        color: '#A78BFA',
        fontSize: 11,
        fontWeight: '800',
        marginTop: 10,
        marginBottom: 6,
        letterSpacing: 1
    },
    templateSelectionPill: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0F172A',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 8,
        padding: 10,
        marginVertical: 4
    },
    templateTextContent: {
        color: '#94A3B8',
        fontSize: 11,
        flex: 1
    },
    rawSmsInputArea: {
        backgroundColor: '#0F172A',
        borderColor: '#334155',
        borderWidth: 1,
        borderRadius: 10,
        color: '#FFFFFF',
        padding: 12,
        fontSize: 12,
        height: 70,
        textAlignVertical: 'top',
        marginBottom: 10
    },
    primaryActionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#A78BFA',
        borderRadius: 12,
        height: 46,
        marginTop: 12
    },
    primaryActionButtonText: {
        color: '#0A0E17',
        fontWeight: '900',
        fontSize: 14
    },
    secondaryTextButton: {
        alignItems: 'center',
        paddingVertical: 14
    },
    secondaryTextButtonText: {
        color: '#A78BFA',
        fontSize: 12,
        fontWeight: 'bold'
    },
    // Switch Toggle Lists
    switchListItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B'
    },
    switchLabelTitle: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '700'
    },
    switchLabelSubText: {
        color: '#64748B',
        fontSize: 11,
        marginTop: 2
    },
    // Telemetry Log Metrics
    telemetryGridRow: {
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#1E293B'
    },
    telemetryKeyLabel: {
        color: '#A78BFA',
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 1
    },
    telemetryValueText: {
        color: '#F1F5F9',
        fontSize: 11,
        marginTop: 4,
        lineHeight: 16
    },
    // Modals Styling
    modalBackdropMask: {
        flex: 1,
        backgroundColor: 'rgba(5, 7, 12, 0.85)',
        justifyContent: 'flex-end'
    },
    modalContentCard: {
        backgroundColor: '#0F172A',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderColor: '#1E293B',
        borderTopWidth: 1,
        padding: 24,
        maxHeight: '90%'
    },
    modalTitleText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: '800',
        marginBottom: 16,
        textAlign: 'center'
    },
    modalInputLabel: {
        color: '#94A3B8',
        fontSize: 11,
        fontWeight: 'bold',
        marginTop: 14,
        marginBottom: 6,
        letterSpacing: 0.5
    },
    toggleButtonGroup: {
        flexDirection: 'row',
        backgroundColor: '#020617',
        borderRadius: 8,
        padding: 4
    },
    toggleButtonItem: {
        flex: 1,
        paddingVertical: 8,
        alignItems: 'center',
        borderRadius: 6
    },
    toggleButtonActive: {
        backgroundColor: '#8B5CF6'
    },
    toggleButtonText: {
        color: '#64748B',
        fontSize: 12,
        fontWeight: 'bold'
    },
    toggleButtonTextActive: {
        color: '#FFFFFF'
    },
    modalTextInput: {
        backgroundColor: '#020617',
        borderColor: '#1E293B',
        borderWidth: 1,
        borderRadius: 8,
        color: '#FFFFFF',
        padding: 10,
        fontSize: 14
    },
    modalCategoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginVertical: 4
    },
    modalCategoryChip: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 16,
        backgroundColor: '#1E293B',
        borderWidth: 1,
        borderColor: 'transparent',
        marginRight: 6,
        marginBottom: 6
    },
    modalCategoryChipText: {
        color: '#F1F5F9',
        fontSize: 11,
        fontWeight: '600'
    },
    modalActionButtonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20
    },
    modalCancelButton: {
        flex: 1,
        paddingVertical: 12,
        alignItems: 'center',
        marginRight: 8,
        borderColor: '#1E293B',
        borderWidth: 1,
        borderRadius: 10
    },
    modalCancelButtonText: {
        color: '#94A3B8',
        fontSize: 13,
        fontWeight: 'bold'
    },
    modalConfirmButton: {
        flex: 2,
        paddingVertical: 12,
        alignItems: 'center',
        backgroundColor: '#8B5CF6',
        borderRadius: 10
    },
    modalConfirmButtonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: 'bold'
    },
    // Bottom Navigation Wrappers
    bottomTabNavWrapper: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 70,
        flexDirection: 'row',
        backgroundColor: '#0A0E17',
        borderTopWidth: 1,
        borderTopColor: '#1E293B',
        justifyContent: 'space-around',
        alignItems: 'center',
        paddingBottom: react_native_1.Platform.OS === 'ios' ? 12 : 0
    },
    tabNavigationItem: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1
    },
    tabNavigationItemActive: {
        transform: [{ scale: 1.05 }]
    },
    tabNavigationLabel: {
        color: '#94A3B8',
        fontSize: 9,
        marginTop: 4,
        fontWeight: '600'
    },
    tabNavigationLabelActive: {
        color: '#8B5CF6',
        fontWeight: 'bold'
    }
});
//# sourceMappingURL=App.js.map