// Deterministic math-based "AI" scoring logic

export interface Profile {
  income: number;
  debt: number;
  late_payments: number;
  credit_util: number;
  age: number;
  region_risk: number;
  txn_score: number;
}

export interface Consent {
  transactions: boolean;
  location: boolean;
  behavior: boolean;
}

export interface DecisionResult {
  probability: number;
  status: 'approved' | 'denied';
}

export interface Contribution {
  feature: string;
  contribution: number;
  value: number;
}

export interface FairnessRow {
  groupName: string;
  region_risk: number;
  probability: number;
  status: 'approved' | 'denied';
}

export interface FairnessSnapshot {
  rows: FairnessRow[];
  gap: number;
  level: 'ok' | 'medium' | 'high';
  alert: boolean;
}

// Hardcoded weights (deterministic "model")
const WEIGHTS = {
  income: 0.00002,
  debt: -0.00003,
  late_payments: -0.5,
  credit_util: -0.02,
  age: 0.01,
  region_risk: -0.3,
  txn_score: 0.4,
  bias: -1.0,
};

// Feature name mappings for display
const FEATURE_NAMES: Record<string, string> = {
  income: 'Monthly Income',
  debt: 'Total Debt',
  late_payments: 'Late Payments',
  credit_util: 'Credit Utilization',
  age: 'Age',
  region_risk: 'Region Risk',
  txn_score: 'Transaction Score',
};

/**
 * Apply consent-aware feature masking
 */
export function maskProfile(profile: Profile, consent: Consent): Profile {
  const masked = { ...profile };
  
  if (!consent.transactions) {
    masked.txn_score = 0;
  }
  
  if (!consent.location) {
    masked.region_risk = 0.5; // Neutral value
  }
  
  if (!consent.behavior) {
    masked.late_payments = 0;
    masked.credit_util = 30; // Neutral value
  }
  
  return masked;
}

/**
 * Compute linear score from profile
 */
function computeLinearScore(profile: Profile): number {
  let score = WEIGHTS.bias;
  
  score += WEIGHTS.income * profile.income;
  score += WEIGHTS.debt * profile.debt;
  score += WEIGHTS.late_payments * profile.late_payments;
  score += WEIGHTS.credit_util * profile.credit_util;
  score += WEIGHTS.age * profile.age;
  score += WEIGHTS.region_risk * profile.region_risk;
  score += WEIGHTS.txn_score * profile.txn_score;
  
  return score;
}

/**
 * Logistic function to convert score to probability
 */
function logistic(score: number): number {
  return 1 / (1 + Math.exp(-score));
}

/**
 * Score a profile with consent-aware masking
 */
export function scoreProfile(profile: Profile, consent: Consent): DecisionResult {
  const masked = maskProfile(profile, consent);
  const score = computeLinearScore(masked);
  const probability = logistic(score);
  const status = probability >= 0.5 ? 'approved' : 'denied';
  
  return { probability, status };
}

/**
 * Compute per-feature contributions
 */
export function computeContributions(profile: Profile, consent: Consent): Contribution[] {
  const masked = maskProfile(profile, consent);
  
  const contributions: Contribution[] = [
    {
      feature: 'income',
      contribution: WEIGHTS.income * masked.income,
      value: masked.income,
    },
    {
      feature: 'debt',
      contribution: WEIGHTS.debt * masked.debt,
      value: masked.debt,
    },
    {
      feature: 'late_payments',
      contribution: WEIGHTS.late_payments * masked.late_payments,
      value: masked.late_payments,
    },
    {
      feature: 'credit_util',
      contribution: WEIGHTS.credit_util * masked.credit_util,
      value: masked.credit_util,
    },
    {
      feature: 'age',
      contribution: WEIGHTS.age * masked.age,
      value: masked.age,
    },
    {
      feature: 'region_risk',
      contribution: WEIGHTS.region_risk * masked.region_risk,
      value: masked.region_risk,
    },
    {
      feature: 'txn_score',
      contribution: WEIGHTS.txn_score * masked.txn_score,
      value: masked.txn_score,
    },
  ];
  
  // Sort by absolute contribution (descending)
  contributions.sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
  
  return contributions;
}

/**
 * Compute fairness snapshot across different region risk groups
 */
export function computeFairnessSnapshot(profile: Profile, consent: Consent): FairnessSnapshot {
  const baseProfile = { ...profile };
  
  // Test three region risk values
  const testGroups = [
    { name: 'Low-risk region', risk: 0.2 },
    { name: 'Medium-risk region', risk: 0.5 },
    { name: 'High-risk region', risk: 0.8 },
  ];
  
  const rows: FairnessRow[] = testGroups.map(({ name, risk }) => {
    const testProfile = { ...baseProfile, region_risk: risk };
    const result = scoreProfile(testProfile, consent);
    return {
      groupName: name,
      region_risk: risk,
      probability: result.probability,
      status: result.status,
    };
  });
  
  const probabilities = rows.map(r => r.probability);
  const gap = Math.max(...probabilities) - Math.min(...probabilities);
  
  let level: 'ok' | 'medium' | 'high' = 'ok';
  let alert = false;
  
  if (gap > 0.25) {
    level = 'high';
    alert = true;
  } else if (gap > 0.15) {
    level = 'medium';
  }
  
  return { rows, gap, level, alert };
}

/**
 * Compute Trust Index (40-100 scale)
 */
export function computeTrustIndex(
  probability: number,
  consent: Consent,
  fairnessGap: number
): number {
  // Base: 55 + (probability * 30) = range 55-85
  let index = 55 + Math.floor(probability * 30);
  
  // Bonus for each consent flag enabled (+2 each, max +6)
  if (consent.transactions) index += 2;
  if (consent.location) index += 2;
  if (consent.behavior) index += 2;
  
  // Penalty for fairness gap (capped at -15)
  const gapPenalty = Math.min(Math.floor(fairnessGap * 50), 15);
  index -= gapPenalty;
  
  // Clamp to [40, 100]
  return Math.max(40, Math.min(100, index));
}

/**
 * Build narrative explanation
 */
export function buildNarrative(
  status: 'approved' | 'denied',
  probability: number,
  topFactors: Contribution[],
  consent: Consent
): string {
  const top2 = topFactors.slice(0, 2);
  const factorNames = top2.map(f => FEATURE_NAMES[f.feature] || f.feature);
  
  let narrative = '';
  
  if (status === 'approved') {
    narrative = `Your application is likely to be approved with a ${(probability * 100).toFixed(1)}% probability. `;
  } else {
    narrative = `Your application is likely to be denied with a ${(probability * 100).toFixed(1)}% probability. `;
  }
  
  if (top2.length > 0) {
    const mainFactor = factorNames[0];
    const secondaryFactor = top2[0].contribution > 0 ? 'positive' : 'negative';
    narrative += `The most influential ${secondaryFactor === 'negative' ? 'negative' : 'positive'} factor${top2.length > 1 ? 's' : ''} ${top2.length > 1 ? 'were' : 'was'} ${factorNames.join(' and ')}. `;
  }
  
  // Consent usage description
  const enabledCategories: string[] = [];
  if (consent.transactions) enabledCategories.push('transaction data');
  if (consent.location) enabledCategories.push('location information');
  if (consent.behavior) enabledCategories.push('behavioral history');
  
  if (enabledCategories.length === 0) {
    narrative += 'No data categories were used for this decision.';
  } else if (enabledCategories.length < 3) {
    const disabled = [];
    if (!consent.transactions) disabled.push('transaction data');
    if (!consent.location) disabled.push('location features');
    if (!consent.behavior) disabled.push('behavioral history');
    narrative += `We used your ${enabledCategories.join(' and ')}, but respected your choice not to use ${disabled.join(' and ')}.`;
  } else {
    narrative += `We used your ${enabledCategories.join(', ')} for this decision.`;
  }
  
  return narrative;
}

/**
 * Get friendly feature name
 */
export function getFeatureName(feature: string): string {
  return FEATURE_NAMES[feature] || feature;
}

