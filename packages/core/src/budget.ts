export interface BudgetSplit {
  monthlyIncome: number;
  savingsReserved: number;
  recurringBillsReserved: number;
  usableBalance: number;
  dailyAllowance: number;
  savingsRate: number;
}

export interface FinancialHealth {
  score: number; // 0 to 100
  grade: 'Excellent' | 'Good' | 'Fair' | 'Critical';
  metrics: {
    savingsRate: number;
    billsRatio: number;
    discretionaryRatio: number;
  };
  recommendations: string[];
}

/**
 * Calculates a user's savings-first budget breakdown.
 */
export function calculateSavingsFirstBudget(
  income: number,
  savingsTarget: number,
  recurringBillsTotal: number,
  currentSpent: number,
  salaryDate: number = 1
): BudgetSplit {
  // Determine days remaining until next salary date
  const now = new Date();
  const currentDay = now.getDate();
  const year = now.getFullYear();
  const month = now.getMonth();
  
  let daysRemaining = 0;
  if (currentDay < salaryDate) {
    daysRemaining = salaryDate - currentDay;
  } else {
    // Next salary is in the next month
    const daysInCurrentMonth = new Date(year, month + 1, 0).getDate();
    daysRemaining = (daysInCurrentMonth - currentDay) + salaryDate;
  }
  if (daysRemaining <= 0) daysRemaining = 1;
  
  // Savings are reserved first!
  const savingsReserved = Math.min(savingsTarget, income);
  
  // Net usable balance is income minus savings and minus fixed recurring commitments
  const initialUsableBalance = income - savingsReserved - recurringBillsTotal;
  const usableBalance = Math.max(initialUsableBalance - currentSpent, 0);
  
  // Recommended daily spending allowance
  const dailyAllowance = Math.max(usableBalance / daysRemaining, 0);
  
  // Calculate raw savings percentage
  const savingsRate = income > 0 ? (savingsReserved / income) * 100 : 0;
  
  return {
    monthlyIncome: income,
    savingsReserved,
    recurringBillsReserved: recurringBillsTotal,
    usableBalance,
    dailyAllowance,
    savingsRate
  };
}

/**
 * Computes a customized financial health score based on user balances, savings targets, and actual spending.
 */
export function computeFinancialHealthScore(
  income: number,
  savingsTarget: number,
  recurringBillsTotal: number,
  discretionarySpent: number
): FinancialHealth {
  if (income <= 0) {
    return {
      score: 50,
      grade: 'Fair',
      metrics: { savingsRate: 0, billsRatio: 0, discretionaryRatio: 0 },
      recommendations: ['Establish an income source to begin automatic tracking and savings budgeting.']
    };
  }

  const savingsRate = (savingsTarget / income) * 100;
  const billsRatio = (recurringBillsTotal / income) * 100;
  const discretionaryRatio = (discretionarySpent / income) * 100;
  
  // Calculate basic sub-components of our health score
  // 1. Savings Rate contribution (ideal is >= 20% of income)
  const savingsComponent = Math.min((savingsRate / 20) * 40, 40); 
  
  // 2. Fixed Bills constraint (ideal is <= 50% of income - the 50/30/20 rule)
  const billsComponent = billsRatio <= 50 ? 30 : Math.max(30 - (billsRatio - 50), 0);
  
  // 3. Discretionary spending safety (ideal is <= 30% of income)
  const discretionaryComponent = discretionaryRatio <= 30 ? 30 : Math.max(30 - (discretionaryRatio - 30) * 1.5, 0);
  
  const score = Math.round(savingsComponent + billsComponent + discretionaryComponent);
  
  let grade: 'Excellent' | 'Good' | 'Fair' | 'Critical' = 'Fair';
  if (score >= 85) grade = 'Excellent';
  else if (score >= 70) grade = 'Good';
  else if (score >= 45) grade = 'Fair';
  else grade = 'Critical';
  
  // Dynamic alerts & recommendations
  const recommendations: string[] = [];
  
  if (savingsRate < 20) {
    recommendations.push(`Your savings rate is ${savingsRate.toFixed(0)}%. Increasing it to 20% (₹${(income * 0.2).toLocaleString()}) will build security faster.`);
  } else {
    recommendations.push('Superb! You are prioritizing savings first. Keep up the high savings rate.');
  }
  
  if (billsRatio > 50) {
    recommendations.push(`Fixed bills occupy ${billsRatio.toFixed(0)}% of your cashflow. Try negotiating subscriptions or utility rates to free up capital.`);
  }
  
  if (discretionaryRatio > 40) {
    recommendations.push('Your discretionary spending is higher than average. Review shopping and miscellaneous items for potential cuts.');
  } else {
    recommendations.push('Great job controlling impulse shopping and miscellaneous expenditures this month.');
  }
  
  return {
    score,
    grade,
    metrics: { savingsRate, billsRatio, discretionaryRatio },
    recommendations
  };
}
