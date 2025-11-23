# Aegis 2.0 - Quick Reference Guide

## 🎯 Core Purpose
Transparent, explainable, and fair AI-powered loan decision system with user control and consent management.

---

## 📋 All Features (Quick List)

### Authentication
- ✅ Email/Password Sign Up
- ✅ Email/Password Sign In  
- ✅ Sign Out
- ✅ Session Management
- ✅ Protected Routes

### Main Features (8 Pages)
1. **Check My Loan** (`/decision`) - Primary loan decision interface
2. **My Profile** (`/explain-profile`) - Profile breakdown and analysis
3. **What If?** (`/what-if`) - Scenario simulation with sliders
4. **Ask Questions** (`/ai-chat`) - Conversational AI interface
5. **Privacy Settings** (`/consent`) - Consent management
6. **Fairness Check** (`/fairness`) - Bias detection across groups
7. **Download Report** (`/evidence`) - Evidence pack generation
8. **Activity Log** (`/governance`) - Governance dashboard

---

## 📊 Data Models

### Profile (7 features)
```typescript
{
  income: number,           // ₹
  debt: number,            // ₹
  late_payments: number,   // count
  credit_util: number,     // 0-100%
  age: number,             // years
  region_risk: number,     // 0-1
  txn_score: number        // 0-1
}
```

### Consent (3 categories)
```typescript
{
  transactions: boolean,   // Transaction data
  location: boolean,       // Location/region data
  behavior: boolean        // Behavioral history
}
```

---

## 🧮 Mathematical Formulas

### 1. Linear Score
```
score = -1.0 + (0.00002 × income) + (-0.00003 × debt) + 
        (-0.5 × late_payments) + (-0.02 × credit_util) + 
        (0.01 × age) + (-0.3 × region_risk) + (0.4 × txn_score)
```

### 2. Probability (Logistic)
```
probability = 1 / (1 + e^(-score))
```

### 3. Trust Index
```
base = 55 + floor(probability × 30)
+2 per consent category enabled
-penalty based on fairness gap (max -15)
clamp to [40, 100]
```

### 4. Privacy Score
```
privacy_score = 100 - (enabled_consent_count × 15)
```

### 5. Fairness Gap
```
gap = max(probabilities) - min(probabilities)
Level: gap ≤ 0.15 = OK, > 0.15 = MEDIUM, > 0.25 = HIGH (alert)
```

---

## 🗄️ Database Tables

1. **consent_policies** - User consent preferences
2. **audit_logs** - All user actions (JSONB payload)
3. **decisions** - Loan decision records

---

## 🎨 UI Components

- Glassmorphism design
- Dark mode support
- Gradient buttons
- Animated transitions
- Loading states
- Error handling
- Tooltips

---

## 🔐 Consent Masking Rules

| Consent | Feature Affected | When Disabled |
|---------|-----------------|---------------|
| `transactions` | `txn_score` | Set to 0 |
| `location` | `region_risk` | Set to 0.5 |
| `behavior` | `late_payments` | Set to 0 |
| `behavior` | `credit_util` | Set to 30 |

---

## 📈 Model Weights

| Feature | Weight | Impact |
|---------|--------|--------|
| income | +0.00002 | Positive |
| debt | -0.00003 | Negative |
| late_payments | -0.5 | Negative |
| credit_util | -0.02 | Negative |
| age | +0.01 | Positive |
| region_risk | -0.3 | Negative |
| txn_score | +0.4 | Positive |
| bias | -1.0 | Intercept |

---

## 🔄 User Flow

```
Sign Up → Login → Privacy Settings → Check Loan → 
View Explanation → Explore Profile → Try Scenarios → 
Ask Questions → Check Fairness → Download Report → 
View Activity Log
```

---

## 📝 Audit Events

- `decision` - Loan decision made
- `what_if` - Scenario simulation
- `fairness_replay` - Fairness check
- `consent_change` - Consent updated

---

## 🎯 ML Model Requirements

**Input**: 7 features (Profile)
**Output**: 
- Binary: approved/denied
- Probability: 0-1
- Contributions: per-feature impact

**Model Type**: Logistic Regression (linear + sigmoid)

**Special Requirements**:
- Consent-aware (handle masked features)
- Explainable (feature contributions)
- Fairness-aware (bias detection)

---

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Icons**: Lucide React

---

## 📦 Key Files

- `frontend/src/lib/scoring.ts` - All math/logic
- `frontend/src/lib/supabase.ts` - Database functions
- `supabase/schema.sql` - Database schema
- `frontend/src/pages/*.tsx` - All feature pages

---

**For detailed documentation, see `FEATURES_DOCUMENTATION.md`**

