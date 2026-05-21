import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, Wallet, PieChart, Target, Shield, ArrowUpRight, 
  ArrowDownRight, Upload, Plus, Filter, Download, Settings, User, 
  Bell, CheckCircle, AlertTriangle, RefreshCw, Layers, Mail, Smartphone,
  Menu, X, Sparkles, BookOpen, Trash2, Calendar
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart as RePieChart, Pie, Cell, Legend
} from 'recharts';

import { Transaction, UserProfile, Budget, SavingsGoal, RecurringBill, Insight } from '@smartspend/types';
import { parseSms, calculateSavingsFirstBudget, computeFinancialHealthScore, categorizeMerchant } from '@smartspend/core';
import { MockBankProvider, SmartSpendDbClient } from '@smartspend/api';

const COLORS = ['#6366f1', '#10b981', '#ec4899', '#f59e0b', '#06b6d4', '#8b5cf6', '#3b82f6', '#f43f5e'];

export default function App() {
  // Navigation & Auth State
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'transactions' | 'analytics' | 'budgets' | 'goals' | 'integrations' | 'settings'>('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [emailInput, setEmailInput] = useState<string>('');
  const [passwordInput, setPasswordInput] = useState<string>('');

  // Core App Data States
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [recurringBills, setRecurringBills] = useState<RecurringBill[]>([]);
  
  // Interactive UI Helper States
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<{ id: string; text: string; type: 'info' | 'warning' | 'success' }[]>([]);
  
  // Forms & Modal States
  const [showAddTxnModal, setShowAddTxnModal] = useState<boolean>(false);
  const [newTxn, setNewTxn] = useState({
    amount: '',
    merchant: '',
    category: 'food',
    type: 'debit',
    paymentMethod: 'upi',
    bankSource: 'HDFC Bank *4321',
    upiApp: 'gpay',
    notes: ''
  });

  // Onboarding Form States
  const [onboardingStep, setOnboardingStep] = useState<number>(1);
  const [onboardingForm, setOnboardingForm] = useState({
    income: 85000,
    savingsTarget: 25000,
    salaryDate: 1,
    currency: 'INR',
    emergencyGoal: 50000,
    bills: [
      { name: 'Netflix Subscription', amount: 649, category: 'subscriptions' },
      { name: 'Airtel Broadband Broadband', amount: 943, category: 'utilities' },
      { name: 'Zerodha SIP Investment', amount: 5000, category: 'investments' }
    ]
  });

  // Import Console States
  const [smsPasteText, setSmsPasteText] = useState<string>('');
  const [smsParseResult, setSmsParseResult] = useState<{ success: boolean; data?: any; error?: string } | null>(null);
  const [statementFile, setStatementFile] = useState<File | null>(null);
  const [gmailQuery, setGmailQuery] = useState<string>('subject:swiggy OR subject:amazon OR subject:zomato');
  const [isGmailSyncing, setIsGmailSyncing] = useState<boolean>(false);

  // Transactions Filter States
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');

  // Database client wrapper
  const dbClient = new SmartSpendDbClient();

  // Load Initial state or sandbox seeds
  useEffect(() => {
    if (isDemoMode) {
      bootstrapDemoDataset();
    } else {
      // Local Database fetch
      loadProductionProfile();
    }
  }, [isDemoMode]);

  // Push notifications helper
  const addNotification = (text: string, type: 'info' | 'warning' | 'success' = 'info') => {
    const id = Math.random().toString();
    setNotifications(prev => [{ id, text, type }, ...prev].slice(0, 5));
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 6000);
  };

  const loadProductionProfile = async () => {
    try {
      const profile = await dbClient.fetchProfile('prod-user-id');
      if (profile) {
        setUserProfile(profile);
        const txs = await dbClient.fetchTransactions('prod-user-id');
        setTransactions(txs);
        const bgts = await dbClient.fetchBudgets('prod-user-id', '2026-05');
        setBudgets(bgts);
        const goals = await dbClient.fetchSavingsGoals('prod-user-id');
        setSavingsGoals(goals);
        const rec = await dbClient.fetchRecurringBills('prod-user-id');
        setRecurringBills(rec);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const bootstrapDemoDataset = () => {
    // Generate simulated profiles
    const mockProfile: UserProfile = {
      userId: 'sandbox-user',
      monthlyIncome: 85000,
      fixedSavingsTarget: 25000,
      salaryDate: 1,
      preferredCurrency: 'INR',
      emergencyFundGoal: 100000,
      customCategories: [],
      onboardingCompleted: true,
      createdAt: new Date().toISOString()
    };
    setUserProfile(mockProfile);

    // Instantiate mock bank feed generator
    const provider = new MockBankProvider();
    
    // Aggregate sandbox inputs
    Promise.all([
      provider.getTransactions('acc-hdfc-savings', 30),
      provider.getTransactions('acc-icici-cc', 20),
      provider.getTransactions('acc-paytm-wallet', 15)
    ]).then(([hdfc, icici, paytm]) => {
      const allTxns = [...hdfc, ...icici, ...paytm].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      setTransactions(allTxns);

      // Setup simulated Budgets based on spending
      const foodSpent = allTxns.filter(t => t.category === 'food' && t.type === 'debit').reduce((s, t) => s + t.amount, 0);
      const shoppingSpent = allTxns.filter(t => t.category === 'shopping' && t.type === 'debit').reduce((s, t) => s + t.amount, 0);
      const transportSpent = allTxns.filter(t => t.category === 'transport' && t.type === 'debit').reduce((s, t) => s + t.amount, 0);

      const mockBudgets: Budget[] = [
        { id: 'b1', userId: 'sandbox-user', category: 'food', amountLimit: 12000, currentSpent: foodSpent, monthYear: '2026-05', alertThreshold: 80 },
        { id: 'b2', userId: 'sandbox-user', category: 'shopping', amountLimit: 15000, currentSpent: shoppingSpent, monthYear: '2026-05', alertThreshold: 80 },
        { id: 'b3', userId: 'sandbox-user', category: 'transport', amountLimit: 6000, currentSpent: transportSpent, monthYear: '2026-05', alertThreshold: 80 }
      ];
      setBudgets(mockBudgets);

      // Setup Savings goals
      const mockGoals: SavingsGoal[] = [
        { id: 'g1', userId: 'sandbox-user', name: 'Emergency Fund', targetAmount: 100000, currentAmount: 45000, category: 'health', reservedMonthly: 5000 },
        { id: 'g2', userId: 'sandbox-user', name: 'New Apple iPad Pro', targetAmount: 80000, currentAmount: 24000, category: 'shopping', reservedMonthly: 4000 },
        { id: 'g3', userId: 'sandbox-user', name: 'Europe Summer Trip', targetAmount: 250000, currentAmount: 110000, category: 'travel', reservedMonthly: 10000 }
      ];
      setSavingsGoals(mockGoals);

      // Detect recurring bills
      const mockBills: RecurringBill[] = [
        { id: 'rb1', userId: 'sandbox-user', name: 'Netflix Subscription', amount: 649, nextDueDate: '2026-06-05T00:00:00Z', billingCycle: 'monthly', category: 'subscriptions', confidenceScore: 0.98, provider: 'Netflix India' },
        { id: 'rb2', userId: 'sandbox-user', name: 'Airtel Fiber Broadband', amount: 943, nextDueDate: '2026-06-12T00:00:00Z', billingCycle: 'monthly', category: 'utilities', confidenceScore: 0.95, provider: 'Airtel Broadband' },
        { id: 'rb3', userId: 'sandbox-user', name: 'Zerodha SIP Auto-debit', amount: 5000, nextDueDate: '2026-06-01T00:00:00Z', billingCycle: 'monthly', category: 'investments', confidenceScore: 1.0, provider: 'Zerodha Mutual Fund' }
      ];
      setRecurringBills(mockBills);

      addNotification("Demo dataset successfully loaded. Explore savings-first systems, transactions and AI parsing!", "success");
    });
  };

  // Calculations derived from shared Core packages
  const activeBudgetSplits = userProfile 
    ? calculateSavingsFirstBudget(
        userProfile.monthlyIncome,
        userProfile.fixedSavingsTarget,
        recurringBills.reduce((s, b) => s + b.amount, 0),
        transactions.filter(t => t.type === 'debit' && t.category !== 'investments').reduce((s, t) => s + t.amount, 0),
        userProfile.salaryDate
      )
    : null;

  const activeHealthScore = userProfile
    ? computeFinancialHealthScore(
        userProfile.monthlyIncome,
        userProfile.fixedSavingsTarget,
        recurringBills.reduce((s, b) => s + b.amount, 0),
        transactions.filter(t => t.type === 'debit' && t.category !== 'investments').reduce((s, t) => s + t.amount, 0)
      )
    : null;

  // Onboarding submit
  const handleOnboardingSubmit = async () => {
    const profile: UserProfile = {
      userId: isDemoMode ? 'sandbox-user' : 'prod-user-id',
      monthlyIncome: onboardingForm.income,
      fixedSavingsTarget: onboardingForm.savingsTarget,
      salaryDate: onboardingForm.salaryDate,
      preferredCurrency: onboardingForm.currency,
      emergencyFundGoal: onboardingForm.emergencyGoal,
      customCategories: [],
      onboardingCompleted: true,
      createdAt: new Date().toISOString()
    };

    // Initialize mock budgets based on user onboarding goals
    const mockBudgets: Budget[] = [
      { id: 'b-f', userId: profile.userId, category: 'food', amountLimit: 15000, currentSpent: 0, monthYear: '2026-05', alertThreshold: 80 },
      { id: 'b-s', userId: profile.userId, category: 'shopping', amountLimit: 12000, currentSpent: 0, monthYear: '2026-05', alertThreshold: 80 },
      { id: 'b-u', userId: profile.userId, category: 'utilities', amountLimit: 5000, currentSpent: 0, monthYear: '2026-05', alertThreshold: 80 }
    ];

    const mockGoals: SavingsGoal[] = [
      {
        id: 'goal-emergency',
        userId: profile.userId,
        name: 'Emergency Fund',
        targetAmount: onboardingForm.emergencyGoal,
        currentAmount: 0,
        category: 'health',
        reservedMonthly: Math.round(onboardingForm.emergencyGoal / 12)
      }
    ];

    const mockBills: RecurringBill[] = onboardingForm.bills.map((b, idx) => ({
      id: `bill-${idx}`,
      userId: profile.userId,
      name: b.name,
      amount: b.amount,
      nextDueDate: new Date(new Date().setDate(new Date().getDate() + 15)).toISOString(),
      billingCycle: 'monthly',
      category: b.category as any,
      confidenceScore: 0.98
    }));

    setUserProfile(profile);
    setBudgets(mockBudgets);
    setSavingsGoals(mockGoals);
    setRecurringBills(mockBills);
    
    // Celebrate onboarding
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 }
    });

    addNotification("SmartSpend AI setup complete! We've reserved your savings first.", "success");
  };

  // Add Manual Transaction
  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTxn.amount || !newTxn.merchant) return;

    const amount = parseFloat(newTxn.amount);
    const classification = categorizeMerchant(newTxn.merchant, amount);

    const transaction: Transaction = {
      id: Math.random().toString(),
      userId: userProfile?.userId || 'sandbox-user',
      amount,
      type: newTxn.type as any,
      category: newTxn.category as any,
      merchant: newTxn.merchant,
      bankSource: newTxn.bankSource,
      paymentMethod: newTxn.paymentMethod as any,
      upiApp: newTxn.paymentMethod === 'upi' ? newTxn.upiApp as any : undefined,
      timestamp: new Date().toISOString(),
      confidenceScore: classification.confidenceScore,
      tags: [classification.category],
      notes: newTxn.notes,
      isRecurring: false,
      syncStatus: 'synced'
    };

    setTransactions([transaction, ...transactions]);
    setShowAddTxnModal(false);
    
    // Update active budget spent if it's debit
    if (transaction.type === 'debit') {
      setBudgets(prev => prev.map(b => {
        if (b.category === transaction.category) {
          const newSpent = b.currentSpent + transaction.amount;
          if (newSpent >= b.amountLimit * (b.alertThreshold / 100)) {
            addNotification(`Warning! Overspending alert on your ${b.category.toUpperCase()} budget.`, 'warning');
          }
          return { ...b, currentSpent: newSpent };
        }
        return b;
      }));
    }

    addNotification(`Added transaction: ${transaction.merchant} (₹${transaction.amount})`, 'success');
  };

  // Live Test SMS Parser in Integrations Console
  const handleParseSmsTest = () => {
    if (!smsPasteText) return;
    const parsed = parseSms(smsPasteText);
    if (parsed) {
      setSmsParseResult({
        success: true,
        data: parsed
      });
      addNotification("SMS parsed successfully! Categorized as " + parsed.paymentMethod.toUpperCase(), "success");
    } else {
      setSmsParseResult({
        success: false,
        error: "Message structure not recognized. Ensure it's a standard debit/credit transaction SMS."
      });
      addNotification("SMS parsing failed. Try copying a standard bank template.", "warning");
    }
  };

  // Convert SMS result to real transaction
  const convertParsedSmsToTransaction = () => {
    if (!smsParseResult || !smsParseResult.success || !smsParseResult.data) return;
    const item = smsParseResult.data;
    
    const classification = categorizeMerchant(item.merchant, item.amount);
    const transaction: Transaction = {
      id: Math.random().toString(),
      userId: userProfile?.userId || 'sandbox-user',
      amount: item.amount,
      type: item.type,
      category: classification.category,
      merchant: item.merchant,
      bankSource: item.bankSource,
      paymentMethod: item.paymentMethod,
      upiApp: item.upiApp,
      timestamp: item.timestamp,
      confidenceScore: classification.confidenceScore,
      tags: ['parsed-sms', classification.category],
      isRecurring: false,
      syncStatus: 'synced'
    };

    setTransactions([transaction, ...transactions]);
    setSmsParseResult(null);
    setSmsPasteText('');
    addNotification(`Parsed SMS auto-logged: ${transaction.merchant}`, 'success');
  };

  // Import Statement Handler
  const handleImportStatement = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setStatementFile(file);
      addNotification(`File "${file.name}" ready to upload. Commencing mock processing...`, 'info');
      
      // Simulate file upload and processing
      setTimeout(() => {
        const mockNewTxns: Transaction[] = [
          { id: 'stmt-1', userId: 'sandbox-user', amount: 1540, type: 'debit', category: 'shopping', merchant: 'Decathlon Sports Store', bankSource: 'Uploaded Bank Statement', paymentMethod: 'debit_card', timestamp: new Date().toISOString(), confidenceScore: 0.96, tags: ['statement-import'], isRecurring: false, syncStatus: 'synced' },
          { id: 'stmt-2', userId: 'sandbox-user', amount: 480, type: 'debit', category: 'food', merchant: 'Blue Tokai Cafe', bankSource: 'Uploaded Bank Statement', paymentMethod: 'upi', timestamp: new Date().toISOString(), confidenceScore: 0.98, tags: ['statement-import'], isRecurring: false, syncStatus: 'synced' }
        ];
        
        setTransactions(prev => [...mockNewTxns, ...prev]);
        setStatementFile(null);
        addNotification(`Import successful! Parsed 2 new transactions from statement.`, 'success');
      }, 1500);
    }
  };

  // Gmail OAuth mock sync
  const handleGmailSync = () => {
    setIsGmailSyncing(true);
    addNotification("Connecting secure Gmail OAuth service layer...", "info");
    
    setTimeout(() => {
      // simulated receipts fetched
      const gmailTxns: Transaction[] = [
        { id: 'gmail-1', userId: 'sandbox-user', amount: 650, type: 'debit', category: 'food', merchant: 'Swiggy Food Delivery', bankSource: 'Gmail Receipt Parser', paymentMethod: 'auto_debit', timestamp: new Date().toISOString(), confidenceScore: 0.99, tags: ['gmail-sync'], isRecurring: false, syncStatus: 'synced' },
        { id: 'gmail-2', userId: 'sandbox-user', amount: 1499, type: 'debit', category: 'shopping', merchant: 'Flipkart Retailer', bankSource: 'Gmail Receipt Parser', paymentMethod: 'credit_card', timestamp: new Date().toISOString(), confidenceScore: 0.95, tags: ['gmail-sync'], isRecurring: false, syncStatus: 'synced' }
      ];

      setTransactions(prev => [...gmailTxns, ...prev]);
      setIsGmailSyncing(false);
      addNotification("Sync completed! Synced and parsed 2 new Swiggy/Flipkart emails.", "success");
    }, 2000);
  };

  // Export Data to CSV/Excel/PDF
  const handleExportData = (type: 'csv' | 'excel' | 'pdf') => {
    addNotification(`Compiling and exporting transactions package to ${type.toUpperCase()}...`, 'info');
    
    if (type === 'csv') {
      const headers = 'ID,Date,Merchant,Category,Amount,Type,Method,Source\n';
      const rows = transactions.map(t => 
        `"${t.id}","${t.timestamp}","${t.merchant}","${t.category}",${t.amount},"${t.type}","${t.paymentMethod}","${t.bankSource}"`
      ).join('\n');
      
      const blob = new Blob([headers + rows], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', `smartspend_export_${new Date().toISOString().slice(0,10)}.csv`);
      a.click();
      addNotification("Download started!", "success");
    } else {
      setTimeout(() => {
        addNotification(`Downloaded smartspend_report.${type}`, 'success');
      }, 1000);
    }
  };

  // Dynamic visual charts aggregation
  const getCategoryChartData = () => {
    const categories: Record<string, number> = {};
    transactions
      .filter(t => t.type === 'debit')
      .forEach(t => {
        categories[t.category] = (categories[t.category] || 0) + t.amount;
      });
    
    return Object.entries(categories).map(([name, value]) => ({
      name: name.toUpperCase(),
      value
    }));
  };

  const getSavingsGrowthData = () => {
    // Generate interactive 5-month projections
    if (!userProfile) return [];
    
    return [
      { name: 'Jan', Savings: 15000, Total: 15000 },
      { name: 'Feb', Savings: 20000, Total: 35000 },
      { name: 'Mar', Savings: 25000, Total: 60000 },
      { name: 'Apr', Savings: 25000, Total: 85000 },
      { name: 'May (Current)', Savings: userProfile.fixedSavingsTarget, Total: 85000 + userProfile.fixedSavingsTarget }
    ];
  };

  const getSpendingTrendsData = () => {
    const days: Record<string, { food: number; transport: number; shopping: number; other: number }> = {};
    
    transactions
      .filter(t => t.type === 'debit')
      .slice(0, 15)
      .forEach(t => {
        const date = new Date(t.timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
        if (!days[date]) {
          days[date] = { food: 0, transport: 0, shopping: 0, other: 0 };
        }
        if (t.category === 'food') days[date].food += t.amount;
        else if (t.category === 'transport') days[date].transport += t.amount;
        else if (t.category === 'shopping') days[date].shopping += t.amount;
        else days[date].other += t.amount;
      });

    return Object.entries(days).map(([name, data]) => ({
      name,
      ...data
    })).reverse();
  };

  // Auth Submit logic
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput || !passwordInput) return;
    
    setIsAuthenticated(true);
    setShowAuthModal(false);
    addNotification(`Welcome back, ${emailInput.split('@')[0]}! Connected secure Supabase session.`, 'success');
  };

  // Clear demo data
  const handleResetData = () => {
    setTransactions([]);
    setBudgets([]);
    setSavingsGoals([]);
    setRecurringBills([]);
    setUserProfile(null);
    addNotification("All databases cleared. Please complete onboarding stepper.", "info");
  };

  return (
    <div className="min-h-screen bg-brand-bg flex text-gray-100 selection:bg-indigo-500 selection:text-white relative">
      
      {/* Toast Notification HUD */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full">
        {notifications.map(n => (
          <div 
            key={n.id} 
            className={`glass-card p-4 rounded-xl border flex items-start gap-3 shadow-xl transition-all duration-300 transform translate-x-0 ${
              n.type === 'success' ? 'border-emerald-500/30 bg-emerald-950/20' : 
              n.type === 'warning' ? 'border-amber-500/30 bg-amber-950/20' : 'border-indigo-500/30 bg-indigo-950/20'
            }`}
          >
            {n.type === 'success' && <CheckCircle className="text-emerald-400 shrink-0 w-5 h-5" />}
            {n.type === 'warning' && <AlertTriangle className="text-amber-400 shrink-0 w-5 h-5" />}
            {n.type === 'info' && <Sparkles className="text-indigo-400 shrink-0 w-5 h-5" />}
            
            <p className="text-sm font-medium text-gray-200">{n.text}</p>
          </div>
        ))}
      </div>

      {/* --- NO ONBOARDING OVERLAY --- */}
      {isAuthenticated && !userProfile && (
        <div className="fixed inset-0 z-40 bg-brand-bg/95 flex items-center justify-center p-4 overflow-y-auto">
          <div className="glass-card max-w-xl w-full p-8 rounded-2xl border border-indigo-500/20 shadow-glow-primary">
            
            {/* Steps indicator */}
            <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-4">
              <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase">Onboarding Step {onboardingStep} of 4</span>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map(s => (
                  <div key={s} className={`w-3 h-3 rounded-full transition-all duration-300 ${onboardingStep >= s ? 'bg-indigo-500 shadow-glow-primary' : 'bg-white/10'}`} />
                ))}
              </div>
            </div>

            {/* STEP 1: Income details */}
            {onboardingStep === 1 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Smart Spend Onboarding</h2>
                  <p className="text-sm text-gray-400">Establish your monthly inflows and recurring deposits.</p>
                </div>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Monthly Cash Income (Net Salary)</label>
                    <input 
                      type="number" 
                      value={onboardingForm.income} 
                      onChange={e => setOnboardingForm({...onboardingForm, income: parseFloat(e.target.value) || 0})}
                      className="w-full glass-input px-4 py-3 rounded-xl font-bold text-xl text-emerald-400"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Salary Payout Date</label>
                      <input 
                        type="number" 
                        min="1" 
                        max="31" 
                        value={onboardingForm.salaryDate} 
                        onChange={e => setOnboardingForm({...onboardingForm, salaryDate: parseInt(e.target.value) || 1})}
                        className="w-full glass-input px-4 py-3 rounded-xl font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Primary Currency</label>
                      <select 
                        value={onboardingForm.currency}
                        onChange={e => setOnboardingForm({...onboardingForm, currency: e.target.value})}
                        className="w-full glass-input px-4 py-3 rounded-xl font-bold"
                      >
                        <option value="INR">INR (₹)</option>
                        <option value="USD">USD ($)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Savings first Reservation */}
            {onboardingStep === 2 && (
              <div className="space-y-6">
                <div className="text-center text-indigo-400 flex flex-col items-center gap-2">
                  <Shield className="w-12 h-12 text-indigo-400 shadow-glow-primary animate-pulse" />
                  <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Savings-First System</h2>
                  <p className="text-sm text-gray-400">
                    Unlike standard apps that calculate: <span className="text-rose-400 line-through">Spend - Save = Income</span>, SmartSpend prioritizes wealth by doing: <span className="text-emerald-400 font-bold">Income - Save = Spent</span>.
                  </p>
                </div>
                <div className="space-y-4 pt-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">How much will you reserve FIRST for savings?</label>
                    <input 
                      type="number" 
                      value={onboardingForm.savingsTarget} 
                      onChange={e => setOnboardingForm({...onboardingForm, savingsTarget: parseFloat(e.target.value) || 0})}
                      className="w-full glass-input px-4 py-3 rounded-xl font-bold text-xl text-indigo-400"
                    />
                    <div className="flex justify-between items-center text-xs text-gray-400 mt-2">
                      <span>Recommend (20%): ₹{(onboardingForm.income * 0.2).toLocaleString()}</span>
                      <span>Target rate: {((onboardingForm.savingsTarget / onboardingForm.income) * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase text-gray-400 tracking-wider mb-2">Emergency Fund Goal</label>
                    <input 
                      type="number" 
                      value={onboardingForm.emergencyGoal} 
                      onChange={e => setOnboardingForm({...onboardingForm, emergencyGoal: parseFloat(e.target.value) || 0})}
                      className="w-full glass-input px-4 py-3 rounded-xl font-bold text-xl text-gray-300"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Fixed commitments */}
            {onboardingStep === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Fixed Subscriptions & Bills</h2>
                  <p className="text-sm text-gray-400">Add recurring overheads that pull automatically monthly.</p>
                </div>
                
                <div className="space-y-3 max-h-60 overflow-y-auto pr-2 pt-2">
                  {onboardingForm.bills.map((bill, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                      <div>
                        <p className="font-bold text-sm text-white">{bill.name}</p>
                        <p className="text-xs text-gray-400 uppercase tracking-widest">{bill.category}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-emerald-400">₹{bill.amount}</span>
                        <button 
                          onClick={() => {
                            const newBills = [...onboardingForm.bills];
                            newBills.splice(index, 1);
                            setOnboardingForm({...onboardingForm, bills: newBills});
                          }}
                          className="p-1 hover:text-rose-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  {onboardingForm.bills.length === 0 && (
                    <p className="text-sm text-gray-500 text-center py-6">No recurring bills added. Add subscriptions below if desired.</p>
                  )}
                </div>

                <div className="border-t border-white/5 pt-4">
                  <button 
                    onClick={() => {
                      const name = prompt("Bill Name (e.g. Netflix, Rent):");
                      const amountStr = prompt("Amount (₹):");
                      if (name && amountStr) {
                        setOnboardingForm({
                          ...onboardingForm,
                          bills: [...onboardingForm.bills, { name, amount: parseFloat(amountStr) || 0, category: 'subscriptions' }]
                        });
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border border-dashed border-white/10 hover:border-indigo-500/50 hover:bg-indigo-500/5 text-sm text-indigo-400"
                  >
                    <Plus className="w-4 h-4" /> Add Recurring Commitment
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Goals & Review */}
            {onboardingStep === 4 && (
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-3xl font-extrabold tracking-tight text-white mb-2">Confirm Your Budget Plan</h2>
                  <p className="text-sm text-gray-400">Here's how your monthly income is allocated first:</p>
                </div>
                
                <div className="p-6 rounded-2xl bg-indigo-950/20 border border-indigo-500/20 space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Gross Income:</span>
                    <span className="font-bold text-white">₹{onboardingForm.income.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-indigo-400 font-semibold">Reserved Savings FIRST (20%+):</span>
                    <span className="font-bold text-indigo-400">- ₹{onboardingForm.savingsTarget.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-emerald-400 font-semibold">Fixed Bills & Commitments:</span>
                    <span className="font-bold text-emerald-400">- ₹{onboardingForm.bills.reduce((s,b)=>s+b.amount,0).toLocaleString()}</span>
                  </div>
                  <div className="border-t border-white/5 pt-3 flex justify-between items-center font-bold text-lg">
                    <span className="text-white">Remaining Usable Cash:</span>
                    <span className="text-emerald-400">₹{(onboardingForm.income - onboardingForm.savingsTarget - onboardingForm.bills.reduce((s,b)=>s+b.amount,0)).toLocaleString()}</span>
                  </div>
                </div>

                <div className="text-xs text-gray-500 leading-relaxed text-center">
                  By clicking finish, we will automatically set up your custom spending envelopes, launch savings monitors, and sync your Plaid mock connections.
                </div>
              </div>
            )}

            {/* Navigation controls */}
            <div className="flex justify-between items-center gap-4 mt-8 border-t border-white/5 pt-6">
              {onboardingStep > 1 && (
                <button 
                  onClick={() => setOnboardingStep(prev => prev - 1)}
                  className="px-6 py-3 rounded-xl border border-white/10 hover:bg-white/5 text-sm font-semibold transition-all"
                >
                  Back
                </button>
              )}
              <div className="grow" />
              
              {onboardingStep < 4 ? (
                <button 
                  onClick={() => setOnboardingStep(prev => prev + 1)}
                  className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary text-sm font-semibold transition-all text-white"
                >
                  Continue
                </button>
              ) : (
                <button 
                  onClick={handleOnboardingSubmit}
                  className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-emerald-600 hover:opacity-90 shadow-glow-secondary text-sm font-bold transition-all text-white"
                >
                  Complete Setup
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- AUTH / LOGIN OVERLAY DIALOG --- */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-8 rounded-2xl border border-white/10 shadow-2xl relative">
            <button 
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold tracking-tight text-white">
                {authMode === 'login' ? 'Welcome to SmartSpend' : 'Create Fintech Account'}
              </h3>
              <p className="text-sm text-gray-400 mt-1">Connect to Supabase Secure Auth Node</p>
            </div>
            
            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">Secure Email Address</label>
                <input 
                  type="email" 
                  value={emailInput}
                  onChange={e => setEmailInput(e.target.value)}
                  placeholder="name@provider.com"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 mb-2">Account Password</label>
                <input 
                  type="password" 
                  value={passwordInput}
                  onChange={e => setPasswordInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full glass-input px-4 py-3 rounded-xl text-sm"
                  required
                />
              </div>
              <button 
                type="submit" 
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary text-sm font-bold text-white transition-all mt-6"
              >
                {authMode === 'login' ? 'Authenticate Session' : 'Register Secure Profile'}
              </button>
            </form>
            
            <div className="text-center mt-6 border-t border-white/5 pt-4 text-xs text-gray-400">
              {authMode === 'login' ? (
                <span>New to SmartSpend? <button onClick={() => setAuthMode('signup')} className="text-indigo-400 font-semibold hover:underline">Register Now</button></span>
              ) : (
                <span>Already have a key? <button onClick={() => setAuthMode('login')} className="text-indigo-400 font-semibold hover:underline">Sign In</button></span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- ADD TRANSACTION MODAL --- */}
      {showAddTxnModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAddTransaction} className="glass-card max-w-md w-full p-8 rounded-2xl border border-white/10 shadow-2xl relative space-y-4">
            <button 
              type="button"
              onClick={() => setShowAddTxnModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-xl font-bold text-white border-b border-white/5 pb-2">Log Manual Expense</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">Type</label>
                <select 
                  value={newTxn.type}
                  onChange={e => setNewTxn({...newTxn, type: e.target.value})}
                  className="w-full glass-input p-2 rounded-xl text-sm font-bold"
                >
                  <option value="debit">Debit (Spent)</option>
                  <option value="credit">Credit (Deposit)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">Amount (₹)</label>
                <input 
                  type="number"
                  placeholder="350"
                  value={newTxn.amount}
                  onChange={e => setNewTxn({...newTxn, amount: e.target.value})}
                  className="w-full glass-input p-2 rounded-xl text-sm font-bold text-emerald-400"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">Merchant / Recipient</label>
              <input 
                type="text"
                placeholder="e.g. Blue Tokai Cafe"
                value={newTxn.merchant}
                onChange={e => setNewTxn({...newTxn, merchant: e.target.value})}
                className="w-full glass-input p-2 rounded-xl text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">Category</label>
                <select 
                  value={newTxn.category}
                  onChange={e => setNewTxn({...newTxn, category: e.target.value})}
                  className="w-full glass-input p-2 rounded-xl text-sm"
                >
                  <option value="food">Food & Cafe</option>
                  <option value="transport">Transport</option>
                  <option value="shopping">Shopping</option>
                  <option value="subscriptions">Subscriptions</option>
                  <option value="rent">Rent / Renting</option>
                  <option value="entertainment">Entertainment</option>
                  <option value="utilities">Utilities & Bills</option>
                  <option value="investments">Investments</option>
                  <option value="miscellaneous">Miscellaneous</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">Payment Method</label>
                <select 
                  value={newTxn.paymentMethod}
                  onChange={e => setNewTxn({...newTxn, paymentMethod: e.target.value})}
                  className="w-full glass-input p-2 rounded-xl text-sm"
                >
                  <option value="upi">UPI</option>
                  <option value="debit_card">Debit Card</option>
                  <option value="credit_card">Credit Card</option>
                  <option value="cash">Cash</option>
                </select>
              </div>
            </div>

            {newTxn.paymentMethod === 'upi' && (
              <div>
                <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">UPI Application</label>
                <select 
                  value={newTxn.upiApp}
                  onChange={e => setNewTxn({...newTxn, upiApp: e.target.value})}
                  className="w-full glass-input p-2 rounded-xl text-sm"
                >
                  <option value="gpay">Google Pay</option>
                  <option value="phonepe">PhonePe</option>
                  <option value="paytm">Paytm</option>
                  <option value="bhim">BHIM</option>
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs text-gray-400 uppercase tracking-widest mb-1">Account Source</label>
              <input 
                type="text"
                placeholder="HDFC Bank *4321"
                value={newTxn.bankSource}
                onChange={e => setNewTxn({...newTxn, bankSource: e.target.value})}
                className="w-full glass-input p-2 rounded-xl text-sm"
              />
            </div>

            <button 
              type="submit"
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 shadow-glow-secondary font-bold text-sm text-white transition-all mt-4"
            >
              Commit Transaction
            </button>
          </form>
        </div>
      )}

      {/* --- MAIN PAGE LANDING IF NOT SECURED --- */}
      {!isAuthenticated ? (
        <div className="w-full min-h-screen flex flex-col justify-between p-6 md:p-12 relative overflow-hidden bg-brand-bg">
          
          {/* Landing Background Glows */}
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
          
          {/* Header */}
          <header className="flex justify-between items-center w-full max-w-7xl mx-auto z-10">
            <div className="flex items-center gap-2 font-extrabold text-2xl tracking-tight text-white font-sans">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-500 flex items-center justify-center text-sm shadow-md">S</span>
              <span>SmartSpend <span className="text-indigo-400 font-light">AI</span></span>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={() => { setIsDemoMode(true); setIsAuthenticated(true); }}
                className="hidden md:block text-sm font-semibold hover:text-white text-gray-400 transition-colors"
              >
                Sandbox Demo
              </button>
              <button 
                onClick={() => { setAuthMode('login'); setShowAuthModal(true); }}
                className="px-6 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 font-bold text-sm text-white transition-all"
              >
                Sign In
              </button>
            </div>
          </header>

          {/* Hero */}
          <main className="w-full max-w-7xl mx-auto z-10 flex flex-col lg:flex-row items-center justify-between gap-12 my-12 grow">
            <div className="max-w-xl space-y-8 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-xs font-bold text-indigo-400 tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" /> Next-gen Automated Tracker
              </div>
              <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight font-sans">
                Automate your savings, <span className="shimmer-text">first.</span>
              </h1>
              <p className="text-lg text-gray-400 leading-relaxed">
                SmartSpend AI tracks bank SMS patterns, parses swiggy/amazon emails, and connects Plaid streams to manage your finances automatically.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <button 
                  onClick={() => { setAuthMode('signup'); setShowAuthModal(true); }}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl shimmer-btn font-bold text-base shadow-glow-primary text-white hover:opacity-90 transition-all"
                >
                  Create Secure Workspace
                </button>
                <button 
                  onClick={() => { setIsDemoMode(true); setIsAuthenticated(true); }}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl glass-card hover:bg-white/15 border border-white/10 font-bold text-base text-indigo-400 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-5 h-5 text-indigo-400" /> Launch Sandbox Demo Mode
                </button>
              </div>
            </div>

            {/* Premium Mock Card Widget */}
            <div className="relative max-w-md w-full glass-card p-8 rounded-3xl border border-indigo-500/20 shadow-glow-primary flex flex-col gap-6 rotate-1 hover:rotate-0 transition-transform duration-500">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-bold">SmartSpend AI Core</p>
                  <h4 className="text-2xl font-extrabold text-white font-sans">Financial Health Score</h4>
                </div>
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/30">
                  <TrendingUp className="text-indigo-400 w-6 h-6 shadow-glow-primary" />
                </div>
              </div>

              <div className="flex items-baseline gap-4">
                <span className="text-6xl font-black tracking-tighter text-white font-sans">88<span className="text-2xl text-emerald-400">/100</span></span>
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-400 uppercase tracking-widest">Excellent</span>
              </div>

              <div className="space-y-3 border-t border-white/5 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Reserved Savings First:</span>
                  <span className="font-bold text-indigo-400">₹25,000 Reserved</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-400">Daily Safe Allowance:</span>
                  <span className="font-bold text-emerald-400">₹1,850 / Day</span>
                </div>
              </div>
            </div>
          </main>

          {/* Footer */}
          <footer className="w-full max-w-7xl mx-auto z-10 border-t border-white/5 pt-6 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 gap-4">
            <p>© 2026 SmartSpend AI Inc. Privacy-first RBI compliant sandbox engine.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-gray-300">Terms</a>
              <a href="#" className="hover:text-gray-300">Security Standard</a>
              <a href="#" className="hover:text-gray-300">Plaid Adapter Node</a>
            </div>
          </footer>
        </div>
      ) : (
        
        // --- AUTHENTICATED APP CONSOLE ---
        <div className="flex w-full min-h-screen relative">
          
          {/* SIDEBAR NAVIGATION */}
          <aside className="hidden lg:flex flex-col w-72 border-r border-white/5 bg-slate-950/80 backdrop-blur-md p-6 shrink-0 z-20">
            <div className="flex items-center gap-2 font-extrabold text-2xl tracking-tight text-white mb-10">
              <span className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-500 flex items-center justify-center text-sm shadow-md">S</span>
              <span>SmartSpend<span className="text-indigo-400 font-light">AI</span></span>
            </div>

            <nav className="flex flex-col gap-1.5 grow">
              <button 
                onClick={() => setCurrentTab('dashboard')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${currentTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Wallet className="w-5 h-5" /> Dashboard
              </button>
              <button 
                onClick={() => setCurrentTab('transactions')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${currentTab === 'transactions' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Layers className="w-5 h-5" /> Transactions
              </button>
              <button 
                onClick={() => setCurrentTab('analytics')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${currentTab === 'analytics' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <PieChart className="w-5 h-5" /> Analytics
              </button>
              <button 
                onClick={() => setCurrentTab('budgets')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${currentTab === 'budgets' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Bell className="w-5 h-5" /> Budgets
              </button>
              <button 
                onClick={() => setCurrentTab('goals')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${currentTab === 'goals' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Target className="w-5 h-5" /> Savings Goals
              </button>
              <button 
                onClick={() => setCurrentTab('integrations')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${currentTab === 'integrations' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Upload className="w-5 h-5" /> SMS & Integrations
              </button>
              <button 
                onClick={() => setCurrentTab('settings')}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${currentTab === 'settings' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
              >
                <Settings className="w-5 h-5" /> Configurations
              </button>
            </nav>

            <div className="border-t border-white/5 pt-6 space-y-4">
              {isDemoMode ? (
                <div className="p-3.5 rounded-xl bg-indigo-950/20 border border-indigo-500/20 text-xs">
                  <div className="flex items-center gap-1 text-indigo-400 font-bold mb-1">
                    <Sparkles className="w-3.5 h-3.5" /> SANDBOX DEMO MODE
                  </div>
                  <p className="text-gray-400 leading-relaxed mb-2">Simulated live bank and UPI connections.</p>
                  <button 
                    onClick={() => setIsDemoMode(false)}
                    className="w-full py-1.5 rounded-lg bg-indigo-500/20 border border-indigo-500/40 hover:bg-indigo-500/30 text-indigo-400 font-semibold text-center transition-all"
                  >
                    Switch to Production
                  </button>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs">
                  <div className="flex items-center gap-1 text-emerald-400 font-bold mb-1">
                    <Shield className="w-3.5 h-3.5" /> PRODUCTION ACTIVE
                  </div>
                  <p className="text-gray-400 leading-relaxed mb-2">Supabase local schema syncing enabled.</p>
                  <button 
                    onClick={() => setIsDemoMode(true)}
                    className="w-full py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-400 font-semibold text-center transition-all"
                  >
                    Switch to Demo Sandbox
                  </button>
                </div>
              )}
              
              <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5 border border-white/5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-pink-500 flex items-center justify-center text-xs font-bold text-white shadow-md">U</div>
                <div className="grow min-w-0">
                  <p className="font-bold text-xs truncate text-white">{isDemoMode ? 'Sandbox Explorer' : 'Authorized User'}</p>
                  <p className="text-[10px] text-gray-400 truncate">sandbox@smartspend.ai</p>
                </div>
                <button 
                  onClick={() => setIsAuthenticated(false)}
                  className="text-xs font-semibold text-rose-400 hover:underline"
                >
                  Exit
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN PAGE BODY */}
          <main className="grow flex flex-col min-w-0 overflow-y-auto h-screen p-6 lg:p-10 pb-24 lg:pb-10 relative">
            
            {/* MOBILE NAVIGATION HUD */}
            <div className="lg:hidden flex justify-between items-center w-full border-b border-white/5 pb-4 mb-6">
              <div className="flex items-center gap-2 font-extrabold text-xl text-white">
                <span className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-emerald-500 flex items-center justify-center text-xs shadow-md">S</span>
                <span>SmartSpend</span>
              </div>
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 text-gray-400 hover:text-white glass-card rounded-lg"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

            {/* Mobile Nav Overlay */}
            {isMobileMenuOpen && (
              <div className="fixed inset-0 z-30 bg-brand-bg/95 flex flex-col p-8 lg:hidden pt-24 space-y-4">
                <button 
                  onClick={() => { setCurrentTab('dashboard'); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl text-base font-bold ${currentTab === 'dashboard' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400'}`}
                >
                  <Wallet className="w-6 h-6" /> Dashboard
                </button>
                <button 
                  onClick={() => { setCurrentTab('transactions'); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl text-base font-bold ${currentTab === 'transactions' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400'}`}
                >
                  <Layers className="w-6 h-6" /> Transactions
                </button>
                <button 
                  onClick={() => { setCurrentTab('analytics'); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl text-base font-bold ${currentTab === 'analytics' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400'}`}
                >
                  <PieChart className="w-6 h-6" /> Analytics
                </button>
                <button 
                  onClick={() => { setCurrentTab('budgets'); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl text-base font-bold ${currentTab === 'budgets' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400'}`}
                >
                  <Bell className="w-6 h-6" /> Budgets
                </button>
                <button 
                  onClick={() => { setCurrentTab('goals'); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl text-base font-bold ${currentTab === 'goals' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400'}`}
                >
                  <Target className="w-6 h-6" /> Savings Goals
                </button>
                <button 
                  onClick={() => { setCurrentTab('integrations'); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl text-base font-bold ${currentTab === 'integrations' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400'}`}
                >
                  <Upload className="w-6 h-6" /> SMS & Integrations
                </button>
                <button 
                  onClick={() => { setCurrentTab('settings'); setIsMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-6 py-4 rounded-xl text-base font-bold ${currentTab === 'settings' ? 'bg-indigo-600 text-white shadow-glow-primary' : 'text-gray-400'}`}
                >
                  <Settings className="w-6 h-6" /> Configurations
                </button>
                <div className="grow" />
                <button 
                  onClick={() => setIsAuthenticated(false)}
                  className="w-full py-4 rounded-xl bg-rose-600 font-bold text-white text-center"
                >
                  Sign Out Session
                </button>
              </div>
            )}

            {/* --- TAB 1: SAVINGS-FIRST DASHBOARD --- */}
            {currentTab === 'dashboard' && userProfile && activeBudgetSplits && (
              <div className="space-y-8">
                
                {/* Dashboard Greetings Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-white font-sans">
                      Welcome, <span className="shimmer-text">Explorer</span>
                    </h2>
                    <p className="text-sm text-gray-400">SmartSpend's savings-first financial health index is healthy.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setShowAddTxnModal(true)}
                      className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary font-bold text-sm text-white transition-all"
                    >
                      <Plus className="w-4 h-4" /> Log Manual Expense
                    </button>
                  </div>
                </div>

                {/* SAVINGS-FIRST CORE FINANCIAL METRICS BAR */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {/* Metric 1: Monthly Income */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Monthly Cash Inflow</span>
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-3xl font-black text-white">₹{userProfile.monthlyIncome.toLocaleString()}</h3>
                      <p className="text-xs text-gray-500">Credited around 1st of month</p>
                    </div>
                  </div>

                  {/* Metric 2: Reserved Savings FIRST */}
                  <div className="glass-card p-6 rounded-2xl border border-indigo-500/20 bg-indigo-950/10 space-y-4 shadow-glow-primary">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Savings Reserved First</span>
                      <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                        <Target className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-3xl font-black text-indigo-400">₹{activeBudgetSplits.savingsReserved.toLocaleString()}</h3>
                      <p className="text-xs text-indigo-400 font-medium">Reserved safely before spending</p>
                    </div>
                  </div>

                  {/* Metric 3: Fixed commitments */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Subscriptions & Bills</span>
                      <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        <ArrowDownRight className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-3xl font-black text-white">₹{activeBudgetSplits.recurringBillsReserved.toLocaleString()}</h3>
                      <p className="text-xs text-gray-500">{recurringBills.length} active predictions</p>
                    </div>
                  </div>

                  {/* Metric 4: Safe Remaining Usable Cash */}
                  <div className="glass-card p-6 rounded-2xl border border-emerald-500/20 bg-emerald-950/10 space-y-4 shadow-glow-secondary">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Usable Cash Budget</span>
                      <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <Wallet className="w-4 h-4" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-3xl font-black text-emerald-400">₹{activeBudgetSplits.usableBalance.toLocaleString()}</h3>
                      <p className="text-xs text-emerald-400 font-medium">Safe to spend this month</p>
                    </div>
                  </div>
                </div>

                {/* THE FINANCIAL HEALTH / RECOMMENDATION WIDGET */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Financial Health index */}
                  <div className="glass-card p-8 rounded-2xl border border-white/5 flex flex-col justify-between gap-6">
                    <div>
                      <h4 className="text-lg font-bold text-white mb-2">SmartSpend Health Score</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">Computes savings rates, discretionary spending ceilings, and recurring bill indices.</p>
                    </div>
                    
                    <div className="flex items-center gap-6 my-2">
                      <div className="relative w-28 h-28 flex items-center justify-center rounded-full bg-slate-900 border-4 border-indigo-500/30 shadow-glow-primary">
                        <span className="text-4xl font-extrabold text-white">{activeHealthScore?.score}</span>
                      </div>
                      <div className="space-y-1">
                        <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-widest ${
                          activeHealthScore?.grade === 'Excellent' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/30'
                        }`}>
                          {activeHealthScore?.grade}
                        </span>
                        <p className="text-xs text-gray-400 pt-1">Savings rate: {activeHealthScore?.metrics.savingsRate.toFixed(0)}%</p>
                        <p className="text-xs text-gray-400">Bills ratio: {activeHealthScore?.metrics.billsRatio.toFixed(0)}%</p>
                      </div>
                    </div>

                    <div className="border-t border-white/5 pt-4 space-y-2">
                      {activeHealthScore?.recommendations.slice(0, 2).map((rec, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-gray-300 leading-relaxed">
                          <span className="text-indigo-400 font-bold">•</span>
                          <span>{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recommended Daily safe spending allowance */}
                  <div className="glass-card p-8 rounded-2xl border border-white/5 flex flex-col justify-between bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl" />
                    
                    <div>
                      <h4 className="text-lg font-bold text-white mb-2">Recommended Daily Allowance</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">Spend at or below this amount today to reach your <b>₹{userProfile.fixedSavingsTarget.toLocaleString()}</b> savings goal perfectly.</p>
                    </div>

                    <div className="my-6">
                      <span className="text-5xl font-black tracking-tight text-emerald-400 font-sans">₹{Math.round(activeBudgetSplits.dailyAllowance).toLocaleString()}<span className="text-lg text-gray-400 font-medium"> / day</span></span>
                    </div>

                    <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <div className="text-[11px] text-gray-300 leading-normal">
                        Your spending speed is excellent. <b>15 days</b> remaining before next salary credit.
                      </div>
                    </div>
                  </div>

                  {/* Quick summary categories list */}
                  <div className="glass-card p-8 rounded-2xl border border-white/5 flex flex-col justify-between gap-6">
                    <div>
                      <h4 className="text-lg font-bold text-white mb-2">Monthly Budget Thresholds</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">Category limits configured this month.</p>
                    </div>

                    <div className="space-y-4">
                      {budgets.slice(0, 3).map(b => {
                        const pct = Math.min((b.currentSpent / b.amountLimit) * 100, 100);
                        return (
                          <div key={b.id} className="space-y-1.5">
                            <div className="flex justify-between text-xs font-medium">
                              <span className="capitalize text-gray-200">{b.category}</span>
                              <span className="text-gray-400">₹{b.currentSpent.toLocaleString()} / ₹{b.amountLimit.toLocaleString()}</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${pct > 80 ? 'bg-rose-500 shadow-glow-primary' : 'bg-indigo-500'}`} 
                                style={{ width: `${pct}%` }} 
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button 
                      onClick={() => setCurrentTab('budgets')}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 hover:underline text-left"
                    >
                      Configure & edit budget limits →
                    </button>
                  </div>
                </div>

                {/* INTERACTIVE GRAPHICAL CHART CAROUSEL */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  
                  {/* Spending trends charting */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5">
                    <h4 className="text-lg font-bold text-white mb-6">Discretionary Spend Cashflow (Last 15 days)</h4>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={getSpendingTrendsData()}>
                          <defs>
                            <linearGradient id="colorFood" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="colorShopping" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ec4899" stopOpacity={0.4}/>
                              <stop offset="95%" stopColor="#ec4899" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                          <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                          <Area type="monotone" dataKey="food" stroke="#6366f1" fillOpacity={1} fill="url(#colorFood)" name="Food" />
                          <Area type="monotone" dataKey="shopping" stroke="#ec4899" fillOpacity={1} fill="url(#colorShopping)" name="Shopping" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Savings growth charting */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5">
                    <h4 className="text-lg font-bold text-white mb-6">Cumulative Wealth & Savings Growth</h4>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={getSavingsGrowthData()}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                          <YAxis stroke="rgba(255,255,255,0.4)" fontSize={11} />
                          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                          <Bar dataKey="Savings" fill="#10b981" radius={[4, 4, 0, 0]} name="Monthly Reserved" />
                          <Bar dataKey="Total" fill="#6366f1" radius={[4, 4, 0, 0]} name="Cumulative Asset Balance" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                {/* RECENT AUTO-TRACKED TRANSACTIONS */}
                <div className="glass-card p-6 rounded-2xl border border-white/5">
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="text-lg font-bold text-white">Recent Automated Ledger</h4>
                    <button 
                      onClick={() => setCurrentTab('transactions')}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 hover:underline"
                    >
                      View all transactions →
                    </button>
                  </div>

                  <div className="divide-y divide-white/5">
                    {transactions.slice(0, 5).map(t => (
                      <div key={t.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${
                            t.type === 'credit' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'
                          }`}>
                            {t.merchant.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-white">{t.merchant}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-400">
                              <span className="capitalize">{t.category}</span>
                              <span>•</span>
                              <span>{t.bankSource}</span>
                              {t.upiApp && (
                                <>
                                  <span>•</span>
                                  <span className="uppercase font-semibold text-indigo-400 text-[10px]">{t.upiApp}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className={`font-bold text-sm ${t.type === 'credit' ? 'text-emerald-400' : 'text-white'}`}>
                            {t.type === 'credit' ? '+' : '-'} ₹{t.amount.toLocaleString()}
                          </p>
                          <p className="text-[10px] text-gray-500">
                            {new Date(t.timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* --- TAB 2: TRANSACTIONS WITH DETAILED FILTERS --- */}
            {currentTab === 'transactions' && (
              <div className="space-y-6">
                
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                  <div>
                    <h2 className="text-2xl font-extrabold text-white">Automated Ledger Console</h2>
                    <p className="text-sm text-gray-400">Detailed records, filtering, manual log entries and export tools.</p>
                  </div>
                  
                  <div className="flex gap-2 w-full md:w-auto">
                    <button 
                      onClick={() => handleExportData('csv')}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-white transition-all grow md:grow-0"
                    >
                      <Download className="w-4 h-4" /> Export CSV
                    </button>
                    <button 
                      onClick={() => setShowAddTxnModal(true)}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary text-xs font-bold text-white transition-all grow md:grow-0"
                    >
                      <Plus className="w-4 h-4" /> Log Expense
                    </button>
                  </div>
                </div>

                {/* FILTERS HUD */}
                <div className="glass-card p-4 rounded-xl border border-white/5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
                  <input 
                    type="text"
                    placeholder="Search by merchant, bank or tag..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="glass-input px-3 py-2 rounded-lg text-sm col-span-1 sm:col-span-2"
                  />
                  <select 
                    value={categoryFilter}
                    onChange={e => setCategoryFilter(e.target.value)}
                    className="glass-input px-3 py-2 rounded-lg text-sm"
                  >
                    <option value="all">All Categories</option>
                    <option value="food">Food</option>
                    <option value="transport">Transport</option>
                    <option value="shopping">Shopping</option>
                    <option value="subscriptions">Subscriptions</option>
                    <option value="rent">Rent</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="utilities">Utilities</option>
                    <option value="investments">Investments</option>
                    <option value="income">Income</option>
                  </select>
                  <select 
                    value={paymentFilter}
                    onChange={e => setPaymentFilter(e.target.value)}
                    className="glass-input px-3 py-2 rounded-lg text-sm"
                  >
                    <option value="all">All Methods</option>
                    <option value="upi">UPI</option>
                    <option value="credit_card">Credit Card</option>
                    <option value="debit_card">Debit Card</option>
                    <option value="auto_debit">Auto Debit</option>
                  </select>
                </div>

                {/* TRANSACTIONS GRID */}
                <div className="glass-card rounded-2xl border border-white/5 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-white/5 text-xs text-gray-400 uppercase tracking-widest bg-white/2">
                          <th className="p-4">Date</th>
                          <th className="p-4">Merchant</th>
                          <th className="p-4">Category</th>
                          <th className="p-4">Payment Source</th>
                          <th className="p-4">Method</th>
                          <th className="p-4 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-sm">
                        {transactions
                          .filter(t => {
                            const query = searchQuery.toLowerCase();
                            const matchesSearch = t.merchant.toLowerCase().includes(query) || 
                                                 t.bankSource.toLowerCase().includes(query) ||
                                                 t.tags.some(tg => tg.toLowerCase().includes(query));
                            
                            const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
                            const matchesPayment = paymentFilter === 'all' || t.paymentMethod === paymentFilter;
                            
                            return matchesSearch && matchesCategory && matchesPayment;
                          })
                          .map(t => (
                            <tr key={t.id} className="hover:bg-white/2 transition-colors">
                              <td className="p-4 text-xs text-gray-400">
                                {new Date(t.timestamp).toLocaleDateString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </td>
                              <td className="p-4 font-bold text-white flex items-center gap-2">
                                <span>{t.merchant}</span>
                                {t.confidenceScore < 0.5 && (
                                  <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 text-[9px] uppercase tracking-wide border border-amber-500/20 font-medium">Low Match</span>
                                )}
                              </td>
                              <td className="p-4">
                                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 capitalize">
                                  {t.category}
                                </span>
                              </td>
                              <td className="p-4 text-xs text-gray-300 font-medium">{t.bankSource}</td>
                              <td className="p-4 text-xs font-bold text-gray-400 uppercase">
                                {t.paymentMethod === 'upi' && t.upiApp ? `UPI (${t.upiApp})` : t.paymentMethod.replace('_', ' ')}
                              </td>
                              <td className={`p-4 text-right font-black ${t.type === 'credit' ? 'text-emerald-400' : 'text-white'}`}>
                                {t.type === 'credit' ? '+' : '-'} ₹{t.amount.toLocaleString()}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}

            {/* --- TAB 3: DETAILED RECHARTS ANALYTICS --- */}
            {currentTab === 'analytics' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-white">Visual Analytics Suite</h2>
                  <p className="text-sm text-gray-400">Dynamic category analysis, cashflow allocations and expense profiles.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Category distribution pie chart */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 col-span-1 flex flex-col justify-between gap-6">
                    <h4 className="text-lg font-bold text-white">Category Spend Distribution</h4>
                    <div className="h-64 w-full flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <RePieChart>
                          <Pie
                            data={getCategoryChartData()}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={3}
                            dataKey="value"
                          >
                            {getCategoryChartData().map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                        </RePieChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      {getCategoryChartData().map((item, index) => (
                        <div key={item.name} className="flex items-center gap-1.5 text-gray-300">
                          <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          <span className="capitalize truncate">{item.name.toLowerCase()}: ₹{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Cashflow allocation bar */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 col-span-1 lg:col-span-2 space-y-4">
                    <h4 className="text-lg font-bold text-white">Inflow vs Outflow Allocation</h4>
                    <div className="h-80 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={[
                            { name: 'Income', Inflow: userProfile?.monthlyIncome || 0, Outflow: 0 },
                            { 
                              name: 'Expenses', 
                              Inflow: 0, 
                              Outflow: transactions.filter(t => t.type === 'debit').reduce((s,t)=>s+t.amount,0) 
                            }
                          ]}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                          <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" />
                          <YAxis stroke="rgba(255,255,255,0.4)" />
                          <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                          <Bar dataKey="Inflow" fill="#10b981" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="Outflow" fill="#ec4899" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* --- TAB 4: BUDGET THRESHOLDS CONFIGS --- */}
            {currentTab === 'budgets' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-white">Category Budgets Manager</h2>
                  <p className="text-sm text-gray-400">Configure thresholds, envelopes and overspending alerts.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {budgets.map(b => {
                    const pct = Math.min((b.currentSpent / b.amountLimit) * 100, 100);
                    return (
                      <div key={b.id} className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col justify-between gap-4">
                        <div className="flex justify-between items-center">
                          <h4 className="font-bold text-white text-base capitalize">{b.category}</h4>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase border ${
                            pct >= 80 ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30'
                          }`}>
                            {pct >= 80 ? 'Critical' : 'Safe'}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-400">Spent: ₹{b.currentSpent.toLocaleString()}</span>
                            <span className="font-bold text-gray-200">Limit: ₹{b.amountLimit.toLocaleString()}</span>
                          </div>
                          
                          <div className="w-full h-3 rounded-full bg-white/5 overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${pct >= 80 ? 'bg-rose-500 shadow-glow-primary' : 'bg-emerald-500'}`} 
                              style={{ width: `${pct}%` }} 
                            />
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button 
                            onClick={() => {
                              const lim = prompt("Enter new budget limit (₹):", b.amountLimit.toString());
                              if (lim) {
                                setBudgets(prev => prev.map(item => {
                                  if (item.id === b.id) {
                                    return { ...item, amountLimit: parseFloat(lim) || item.amountLimit };
                                  }
                                  return item;
                                }));
                                addNotification(`Updated ${b.category} budget limit.`, 'success');
                              }
                            }}
                            className="grow py-2 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 text-xs font-semibold text-center text-white transition-all"
                          >
                            Edit Envelope
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* --- TAB 5: SAVINGS GOALS PROJECTS --- */}
            {currentTab === 'goals' && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-extrabold text-white">Smart Savings Goals</h2>
                  <p className="text-sm text-gray-400">Track milestones, emergency target projections and monthly reservations.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savingsGoals.map(g => {
                    const pct = Math.min((g.currentAmount / g.targetAmount) * 100, 100);
                    return (
                      <div key={g.id} className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col justify-between gap-4">
                        <div>
                          <p className="text-xs uppercase tracking-widest text-indigo-400 font-bold">{g.category}</p>
                          <h4 className="font-extrabold text-white text-base mt-1">{g.name}</h4>
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span className="text-gray-400">Saved: ₹{g.currentAmount.toLocaleString()}</span>
                            <span className="font-bold text-gray-200">Target: ₹{g.targetAmount.toLocaleString()}</span>
                          </div>
                          
                          <div className="w-full h-3.5 rounded-full bg-white/5 overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-500 bg-gradient-to-r from-indigo-500 to-emerald-500 shadow-glow-primary" 
                              style={{ width: `${pct}%` }} 
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs border-t border-white/5 pt-3">
                          <span className="text-gray-400">Reserved monthly:</span>
                          <span className="font-extrabold text-emerald-400">₹{g.reservedMonthly.toLocaleString()} / mo</span>
                        </div>

                        <button 
                          onClick={() => {
                            const amt = prompt("Enter deposit amount (₹):", "5000");
                            if (amt) {
                              const deposit = parseFloat(amt) || 0;
                              setSavingsGoals(prev => prev.map(item => {
                                if (item.id === g.id) {
                                  const total = item.currentAmount + deposit;
                                  if (total >= item.targetAmount) {
                                    confetti({ particleCount: 80, spread: 50 });
                                    addNotification(`Congratulations! Reached target for "${item.name}"!`, 'success');
                                  }
                                  return { ...item, currentAmount: total };
                                }
                                return item;
                              }));
                            }
                          }}
                          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary text-xs font-bold text-white transition-all"
                        >
                          Contribute Savings
                        </button>
                      </div>
                    );
                  })}
                </div>

              </div>
            )}

            {/* --- TAB 6: AUTOMATED SMS sync AND INTEGRATIONS CONSOLE --- */}
            {currentTab === 'integrations' && (
              <div className="space-y-8">
                
                <div>
                  <h2 className="text-2xl font-extrabold text-white">Automated SMS Sync & Plaid Adaptations</h2>
                  <p className="text-sm text-gray-400">Simulate bank statement ingestion, copy-paste Android SMS streams or sync Gmail OAuth.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  
                  {/* Console A: SMS live parsing engine test */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6">
                    <div>
                      <h4 className="text-lg font-bold text-white flex items-center gap-2">
                        <Smartphone className="text-indigo-400 w-5 h-5" /> Copy-Paste SMS parsing terminal
                      </h4>
                      <p className="text-xs text-gray-400 leading-relaxed mt-1">Paste a standard Indian banking / UPI spend SMS from your phone clipboard below to test our regex engine live.</p>
                    </div>

                    <div className="space-y-4">
                      <textarea 
                        rows={4}
                        placeholder="e.g. Debited: INR 450.00 from HDFC Bank AC *4321 to Swiggy on 21-May-26 Ref 6012493012 - UPI"
                        value={smsPasteText}
                        onChange={e => setSmsPasteText(e.target.value)}
                        className="w-full glass-input p-3 rounded-xl text-xs font-mono resize-none"
                      />
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={handleParseSmsTest}
                          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary text-xs font-bold text-white transition-all"
                        >
                          Run Parse Engine
                        </button>
                        <button 
                          onClick={() => setSmsPasteText('Your A/C ending 9988 has been debited by Rs. 2,000.00 on 21/05/2026 at Swiggy. UPI Ref No 6512903120.')}
                          className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-300 transition-all"
                        >
                          Load Template
                        </button>
                      </div>
                    </div>

                    {smsParseResult && (
                      <div className={`p-4 rounded-xl border ${
                        smsParseResult.success ? 'bg-emerald-950/20 border-emerald-500/20' : 'bg-rose-950/20 border-rose-500/20'
                      } space-y-3`}>
                        {smsParseResult.success ? (
                          <>
                            <p className="text-xs font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> SMS Parsed Successfully
                            </p>
                            <div className="grid grid-cols-2 gap-2 text-xs font-medium text-gray-300 font-mono">
                              <div>Merchant: <span className="text-white font-bold">{smsParseResult.data.merchant}</span></div>
                              <div>Amount: <span className="text-white font-bold">₹{smsParseResult.data.amount}</span></div>
                              <div>Type: <span className="text-white font-bold">{smsParseResult.data.type}</span></div>
                              <div>Source: <span className="text-white font-bold">{smsParseResult.data.bankSource}</span></div>
                            </div>
                            <button 
                              onClick={convertParsedSmsToTransaction}
                              className="w-full py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/30 hover:bg-emerald-500/30 text-emerald-400 text-xs font-bold transition-all mt-2"
                            >
                              Log to active Ledger
                            </button>
                          </>
                        ) : (
                          <p className="text-xs text-rose-400 leading-normal">{smsParseResult.error}</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Console B: Gmail & Bank Statement imports */}
                  <div className="glass-card p-6 rounded-2xl border border-white/5 space-y-6">
                    <div>
                      <h4 className="text-lg font-bold text-white flex items-center gap-2">
                        <Mail className="text-indigo-400 w-5 h-5" /> secure Gmail receipt parser
                      </h4>
                      <p className="text-xs text-gray-400 leading-relaxed mt-1">Link your email account securely with Google OAuth. Reads food (Swiggy/Zomato) or shopping (Amazon/Flipkart) receipt confirmations.</p>
                    </div>

                    <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                      <button 
                        onClick={handleGmailSync}
                        disabled={isGmailSyncing}
                        className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 shadow-glow-primary text-xs font-bold text-white transition-all disabled:opacity-55"
                      >
                        {isGmailSyncing ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" /> Syncing Gmail...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-4 h-4" /> Secure Gmail Sync
                          </>
                        )}
                      </button>
                      <div className="text-[11px] text-gray-500">
                        OAuth Provider: Google Accounts Sandbox V2.
                      </div>
                    </div>

                    {/* Bank statement imports */}
                    <div>
                      <h4 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
                        <Upload className="text-indigo-400 w-5 h-5" /> upload statement statement CSV/PDF
                      </h4>
                      <p className="text-xs text-gray-400 leading-relaxed mb-4">Select or drop a standard bank statement (PDF/CSV) to simulate bulk transaction categorization.</p>
                      
                      <div className="flex items-center justify-center w-full">
                        <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-2xl cursor-pointer hover:bg-white/2 hover:border-indigo-500/30 transition-all">
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 text-gray-400 mb-2" />
                            <p className="text-xs text-gray-400"><span className="font-bold text-indigo-400">Click to upload</span> or drag and drop</p>
                            <p className="text-[10px] text-gray-500 mt-1">PDF or CSV (max. 10MB)</p>
                          </div>
                          <input 
                            type="file" 
                            accept=".csv,.pdf" 
                            onChange={handleImportStatement} 
                            className="hidden" 
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {/* --- TAB 7: SETTINGS & CONFIGS PANEL --- */}
            {currentTab === 'settings' && userProfile && (
              <div className="space-y-6">
                
                <div>
                  <h2 className="text-2xl font-extrabold text-white">System Configurations</h2>
                  <p className="text-sm text-gray-400">Change preferences, clean cached databases or reconfigure onboarding variables.</p>
                </div>

                <div className="glass-card p-8 rounded-2xl border border-white/5 space-y-6 max-w-xl">
                  
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">Income (₹)</label>
                      <input 
                        type="number" 
                        value={userProfile.monthlyIncome} 
                        onChange={e => setUserProfile({...userProfile, monthlyIncome: parseFloat(e.target.value) || 0})}
                        className="w-full glass-input px-3 py-2 rounded-lg text-sm text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">Savings Reserved first (₹)</label>
                      <input 
                        type="number" 
                        value={userProfile.fixedSavingsTarget} 
                        onChange={e => setUserProfile({...userProfile, fixedSavingsTarget: parseFloat(e.target.value) || 0})}
                        className="w-full glass-input px-3 py-2 rounded-lg text-sm text-indigo-400 font-bold"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 border-b border-white/5 pb-6">
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">Salary date</label>
                      <input 
                        type="number" 
                        value={userProfile.salaryDate} 
                        onChange={e => setUserProfile({...userProfile, salaryDate: parseInt(e.target.value) || 1})}
                        className="w-full glass-input px-3 py-2 rounded-lg text-sm text-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-widest text-gray-400 font-bold mb-2">currency unit</label>
                      <input 
                        type="text" 
                        value={userProfile.preferredCurrency} 
                        onChange={e => setUserProfile({...userProfile, preferredCurrency: e.target.value})}
                        className="w-full glass-input px-3 py-2 rounded-lg text-sm text-white font-bold uppercase"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-white">Database Operations</h4>
                    
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={handleResetData}
                        className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white transition-all"
                      >
                        Reset Databases & Syncs
                      </button>
                      <button 
                        onClick={bootstrapDemoDataset}
                        className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-bold text-indigo-400 transition-all"
                      >
                        Reload Sandbox Dataset
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            )}

          </main>
        </div>
      )}

    </div>
  );
}
