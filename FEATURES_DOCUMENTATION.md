# Aegis 2.0 - Complete Feature Documentation (A to Z)

## Table of Contents
1. [Overview](#overview)
2. [Authentication & User Management](#authentication--user-management)
3. [Core Features & Pages](#core-features--pages)
4. [Data Models & Structures](#data-models--structures)
5. [Mathematical Models & Algorithms](#mathematical-models--algorithms)
6. [Database Schema](#database-schema)
7. [UI/UX Components](#uiux-components)
8. [API & Backend Functions](#api--backend-functions)
9. [Consent & Privacy Features](#consent--privacy-features)
10. [Fairness & Bias Detection](#fairness--bias-detection)
11. [Audit & Governance](#audit--governance)
12. [Technical Stack](#technical-stack)

---

## Overview

**Aegis 2.0** is a Personal AI Banking Advocate platform that provides transparent, explainable, and fair loan decision-making. It enables users to understand, control, and consent to AI-driven banking processes.

**Core Purpose**: Build trust in AI banking decisions through transparency, user control, and fairness monitoring.

---

## Authentication & User Management

### A. User Authentication
- **Email/Password Sign Up**
  - Email validation
  - Password strength requirements
  - Account creation with Supabase Auth
  - Email confirmation (optional)
  
- **Email/Password Sign In**
  - Session management
  - Persistent login state
  - Auto-redirect after authentication
  
- **Sign Out**
  - Session termination
  - State cleanup
  - Redirect to login page

### B. User Session Management
- Real-time auth state monitoring
- Protected routes (redirects unauthenticated users)
- User profile display (initials, email)
- Session persistence across page refreshes

---

## Core Features & Pages

### 1. **Check My Loan** (Decision Explorer)
**Route**: `/decision`

**Purpose**: Primary interface for users to check loan approval status and understand the decision.

**Features**:
- **Profile Input Form**:
  - Income (₹) - numeric input
  - Debt (₹) - numeric input
  - Late Payments (count) - numeric input
  - Credit Utilization (%) - numeric input
  - Age (years) - numeric input
  - Region Risk (0-1) - numeric input
  - Transaction Score (0-1) - numeric input

- **Decision Execution**:
  - "Check My Loan" button triggers decision
  - Real-time calculation
  - Loading states with spinner

- **Decision Results Display**:
  - **Status**: APPROVED / NOT APPROVED (visual indicators)
  - **Approval Probability**: Percentage (0-100%)
  - **Visual Progress Bar**: Color-coded (green for approved, red for denied)
  - **Narrative Explanation**: Natural language explanation of decision
  - **Top Factors**: Top 3 most influential factors with contributions
  - **Trust Score**: 0-100 scale with explanation
  - **Technical Snapshot**: Model version and methodology

- **Data Persistence**:
  - Saves decision to database
  - Logs audit event
  - Updates trust index

### 2. **My Profile** (Explain My Profile)
**Route**: `/explain-profile`

**Purpose**: Visual breakdown of what the AI sees in user's profile.

**Features**:
- **Profile Visualization**:
  - Current profile values display
  - Editable profile inputs
  
- **Analysis Sections**:
  - **Approval Probability**: Large display with progress bar
  - **Status**: Would be APPROVED/DENIED indicator
  - **Strengths**: List of positive factors with contributions
  - **Weaknesses**: List of negative factors with contributions
  - **AI Insights**: Personalized recommendations and warnings
  - **Feature Impact Breakdown**: Visual chart showing all feature contributions

- **Interactive Elements**:
  - Real-time updates when profile changes
  - Color-coded indicators (green/red)
  - Contribution values for each feature

### 3. **What If?** (What-If Simulator)
**Route**: `/what-if`

**Purpose**: Interactive scenario testing to see how changes affect approval probability.

**Features**:
- **Interactive Sliders**:
  - Income slider (₹20,000 - ₹200,000)
  - Debt slider (₹0 - ₹500,000)
  - Late Payments slider (0-5)
  - Credit Utilization slider (0-100%)
  - Transaction Score slider (0-1)

- **Real-Time Results**:
  - Live probability calculation as sliders move
  - Status indicator (APPROVED/DENIED)
  - Visual probability display

- **Suggestions**:
  - Actionable recommendations based on current profile
  - Prioritized list of improvements
  - Numbered suggestions with icons

- **Audit Logging**:
  - Logs what-if simulations
  - Tracks scenario testing

### 4. **Ask Questions** (AI Chat)
**Route**: `/ai-chat`

**Purpose**: Conversational interface for natural language queries about loan decisions.

**Features**:
- **Chat Interface**:
  - Message history display
  - User and AI message bubbles
  - Timestamp display
  - Auto-scroll to latest message

- **Suggested Questions**:
  - Pre-defined question buttons
  - Quick access to common queries
  - Examples:
    - "Why was my loan application denied?"
    - "What factors are most important for approval?"
    - "How can I improve my credit score?"
    - "What data are you using to make decisions?"
    - "Can you explain my current profile?"

- **AI Response Generation**:
  - Natural language explanations
  - Context-aware responses
  - Decision-related answers
  - Factor importance explanations
  - Data usage clarifications
  - Profile explanations

- **Loading States**:
  - Typing indicator
  - Animated dots during response generation

### 5. **Privacy Settings** (Consent Center)
**Route**: `/consent`

**Purpose**: User control over which data categories are used for decisions.

**Features**:
- **Consent Toggles** (3 categories):
  - **Transaction Data**: 
    - Toggle on/off
    - Description: "Your transaction history and spending patterns"
    - Icon: Database icon
    - Impact: When off, `txn_score` is masked to 0
  
  - **Location/Region Data**:
    - Toggle on/off
    - Description: "Geographic risk assessment based on your location"
    - Icon: Map pin icon
    - Impact: When off, `region_risk` is set to neutral (0.5)
  
  - **Behavioral History**:
    - Toggle on/off
    - Description: "Payment history and credit utilization patterns"
    - Icon: Activity icon
    - Impact: When off, `late_payments` = 0, `credit_util` = 30 (neutral)

- **Privacy Score Display**:
  - Real-time calculation: 100 - (enabled_count * 15)
  - Visual indicator
  - Updates as toggles change

- **Save Functionality**:
  - Saves consent preferences to database
  - Generates policy hash
  - Updates privacy score
  - Shows success/error feedback

- **Visual Feedback**:
  - Animated toggles
  - Color-coded states
  - Icons for each category

### 6. **Fairness Check** (Fairness Replay)
**Route**: `/fairness`

**Purpose**: Detect and visualize bias across different demographic/regional groups.

**Features**:
- **Fairness Analysis**:
  - Tests profile across 3 region risk groups:
    - Low-risk region (risk = 0.2)
    - Medium-risk region (risk = 0.5)
    - High-risk region (risk = 0.8)

- **Results Display**:
  - Table showing probability for each group
  - Status (APPROVED/DENIED) for each group
  - Fairness gap calculation (max - min probability)
  - Gap level indicator: OK / MEDIUM / HIGH
  - Alert flag if gap > 0.25

- **Visual Indicators**:
  - Color-coded gap levels
  - Warning badges for high gaps
  - Comparison charts

- **Profile Input**:
  - Editable profile fields
  - Real-time fairness calculation

### 7. **Download Report** (Evidence Packs)
**Route**: `/evidence`

**Purpose**: Generate downloadable evidence pack for regulatory/audit purposes.

**Features**:
- **Report Generation**:
  - Profile inputs snapshot
  - Decision result
  - Probability and status
  - Top contributing factors
  - Consent settings used
  - Timestamp
  - Model version
  - Trust index

- **Download Format**:
  - JSON format
  - Portable and verifiable
  - Includes all decision metadata

- **Profile Input**:
  - Editable fields for report generation
  - "Generate Evidence Pack" button

### 8. **Activity Log** (Governance Control Tower)
**Route**: `/governance`

**Purpose**: High-level dashboard showing system-wide metrics and audit trail.

**Features**:
- **Decision Summary**:
  - Total decisions count
  - Approvals count
  - Denials count
  - Approval rate percentage

- **Bias Alerts**:
  - Count of fairness alerts
  - High-risk gap indicators
  - Alert notifications

- **Audit Log Display**:
  - Recent activity list
  - Action types (decision, what_if, fairness_replay, consent_change)
  - Timestamps
  - User IDs
  - Payload data

- **Visual Dashboard**:
  - Statistics cards
  - Charts/graphs (if implemented)
  - Color-coded metrics

### 9. **Login Page**
**Route**: `/login`

**Features**:
- Email input field
- Password input field
- "Sign In" button
- Error message display
- Link to signup page
- Loading states
- Glassmorphism UI design

### 10. **Sign Up Page**
**Route**: `/signup`

**Features**:
- Email input field
- Password input field
- Confirm password field
- "Create Account" button
- Error message display
- Success feedback
- Link to login page
- Loading states
- Password validation

---

## Data Models & Structures

### Profile Interface
```typescript
interface Profile {
  income: number;           // Monthly income in ₹
  debt: number;             // Total debt in ₹
  late_payments: number;    // Count of late payments
  credit_util: number;      // Credit utilization percentage (0-100)
  age: number;              // Age in years
  region_risk: number;      // Regional risk score (0-1)
  txn_score: number;        // Transaction behavior score (0-1)
}
```

### Consent Interface
```typescript
interface Consent {
  transactions: boolean;    // Allow transaction data usage
  location: boolean;        // Allow location/region data usage
  behavior: boolean;        // Allow behavioral history usage
}
```

### Decision Result Interface
```typescript
interface DecisionResult {
  probability: number;     // Approval probability (0-1)
  status: 'approved' | 'denied';
}
```

### Contribution Interface
```typescript
interface Contribution {
  feature: string;         // Feature name (e.g., 'income', 'debt')
  contribution: number;     // Contribution value (can be positive/negative)
  value: number;           // Original feature value
}
```

### Fairness Row Interface
```typescript
interface FairnessRow {
  groupName: string;       // Group identifier (e.g., 'Low-risk region')
  region_risk: number;      // Region risk value used
  probability: number;     // Approval probability for this group
  status: 'approved' | 'denied';
}
```

### Fairness Snapshot Interface
```typescript
interface FairnessSnapshot {
  rows: FairnessRow[];     // Results for each test group
  gap: number;             // Fairness gap (max - min probability)
  level: 'ok' | 'medium' | 'high';  // Gap severity level
  alert: boolean;          // Whether to trigger alert
}
```

### Consent Policy (Database)
```typescript
interface ConsentPolicy {
  id: string;              // UUID
  user_id: string;         // User identifier
  transactions: boolean;
  location: boolean;
  behavior: boolean;
  policy_hash: string;      // Hash for verification
  created_at: string;       // Timestamp
}
```

### Audit Log (Database)
```typescript
interface AuditLog {
  id: number;              // BigSerial
  created_at: string;     // Timestamp
  user_id: string;
  action: string;          // Action type (decision, what_if, etc.)
  payload: any;           // JSONB payload
}
```

### Decision (Database)
```typescript
interface Decision {
  id: number;              // BigSerial
  created_at: string;      // Timestamp
  user_id: string;
  status: string;          // 'approved' | 'denied'
  probability: number;     // 0-1
  trust_index: number;     // 0-100
  model_version: string;   // e.g., 'v1.0-mock'
}
```

---

## Mathematical Models & Algorithms

### 1. **Linear Scoring Model**

**Formula**:
```
score = bias + (w_income × income) + (w_debt × debt) + 
        (w_late_payments × late_payments) + 
        (w_credit_util × credit_util) + (w_age × age) + 
        (w_region_risk × region_risk) + (w_txn_score × txn_score)
```

**Weights** (Hardcoded):
- `income`: 0.00002 (positive)
- `debt`: -0.00003 (negative)
- `late_payments`: -0.5 (negative)
- `credit_util`: -0.02 (negative)
- `age`: 0.01 (positive)
- `region_risk`: -0.3 (negative)
- `txn_score`: 0.4 (positive)
- `bias`: -1.0 (intercept)

### 2. **Logistic Function (Probability Conversion)**

**Formula**:
```
probability = 1 / (1 + e^(-score))
```

**Purpose**: Converts linear score to probability (0-1 range)

### 3. **Consent-Aware Feature Masking**

**Algorithm**:
```
IF consent.transactions == false:
    masked.txn_score = 0

IF consent.location == false:
    masked.region_risk = 0.5  // Neutral value

IF consent.behavior == false:
    masked.late_payments = 0
    masked.credit_util = 30   // Neutral value
```

### 4. **Feature Contribution Calculation**

**Formula** (for each feature):
```
contribution[feature] = weight[feature] × masked_value[feature]
```

**Sorting**: Contributions sorted by absolute value (descending)

### 5. **Trust Index Calculation**

**Formula**:
```
base_index = 55 + floor(probability × 30)  // Range: 55-85

IF consent.transactions: base_index += 2
IF consent.location: base_index += 2
IF consent.behavior: base_index += 2

gap_penalty = min(floor(fairness_gap × 50), 15)
final_index = base_index - gap_penalty

// Clamp to [40, 100]
trust_index = max(40, min(100, final_index))
```

**Components**:
- Base score: 55-85 (based on probability)
- Consent bonus: +2 per enabled category (max +6)
- Fairness penalty: -0 to -15 (based on gap)
- Final range: 40-100

### 6. **Fairness Gap Calculation**

**Algorithm**:
```
1. Test profile with 3 region_risk values: [0.2, 0.5, 0.8]
2. Calculate probability for each group
3. gap = max(probabilities) - min(probabilities)
4. Determine level:
   - gap > 0.25: 'high' (alert = true)
   - gap > 0.15: 'medium'
   - else: 'ok'
```

### 7. **Privacy Score Calculation**

**Formula**:
```
enabled_count = count(consent.transactions, consent.location, consent.behavior)
privacy_score = 100 - (enabled_count × 15)
```

**Range**: 55-100 (3 categories disabled = 55, all enabled = 100)

### 8. **Narrative Generation Algorithm**

**Steps**:
1. Determine status message (approved/denied with probability)
2. Extract top 2 factors from contributions
3. Map feature names to friendly names
4. Describe factor impact (positive/negative)
5. List enabled/disabled consent categories
6. Combine into natural language narrative

---

## Database Schema

### Table: `consent_policies`
```sql
- id: UUID (Primary Key)
- user_id: TEXT (Indexed)
- transactions: BOOLEAN
- location: BOOLEAN
- behavior: BOOLEAN
- policy_hash: TEXT
- created_at: TIMESTAMP (Indexed DESC)
```

**Indexes**:
- `idx_consent_policies_user_id` on `user_id`
- `idx_consent_policies_created_at` on `created_at DESC`

### Table: `audit_logs`
```sql
- id: BIGSERIAL (Primary Key)
- created_at: TIMESTAMP (Indexed DESC)
- user_id: TEXT (Indexed)
- action: TEXT (Indexed)
- payload: JSONB (GIN Index)
```

**Indexes**:
- `idx_audit_logs_user_id` on `user_id`
- `idx_audit_logs_action` on `action`
- `idx_audit_logs_created_at` on `created_at DESC`
- `idx_audit_logs_payload` on `payload` (GIN)

### Table: `decisions`
```sql
- id: BIGSERIAL (Primary Key)
- created_at: TIMESTAMP (Indexed DESC)
- user_id: TEXT (Indexed)
- status: TEXT CHECK (status IN ('approved', 'denied'))
- probability: DOUBLE PRECISION CHECK (0 <= probability <= 1)
- trust_index: INTEGER CHECK (0 <= trust_index <= 100)
- model_version: TEXT DEFAULT 'v1.0-mock'
```

**Indexes**:
- `idx_decisions_user_id` on `user_id`
- `idx_decisions_status` on `status`
- `idx_decisions_created_at` on `created_at DESC`

---

## UI/UX Components

### Design System
- **Glassmorphism**: Frosted glass effect with backdrop blur
- **Gradient Backgrounds**: Blue to indigo gradients
- **Color Scheme**:
  - Primary: Blue (#3B82F6) to Indigo (#6366F1)
  - Success: Green (#10B981) to Emerald (#059669)
  - Danger: Red (#EF4444) to Rose (#F43F5E)
  - Warning: Yellow (#F59E0B) to Amber (#D97706)
  - Purple: Purple (#A855F7) to Pink (#EC4899)

### Reusable Components
1. **TopBar**: Header with logo, user info, trust/privacy scores, alerts, sign out
2. **Sidebar**: Navigation menu with feature links and descriptions
3. **ProfileField**: Input field with label and optional tooltip
4. **ConsentToggle**: Toggle switch with icon, label, and description
5. **Slider**: Range input with label and value display
6. **Badge**: Status badge component
7. **Card**: Glassmorphic card container
8. **Button**: Gradient buttons with hover/active states

### Animations
- Fade in
- Slide up
- Scale on hover
- Pulse (for alerts)
- Smooth transitions (300ms)

### Dark Mode Support
- Theme context provider
- Toggle button in TopBar
- Dark mode styles for all components
- Persistent theme preference (localStorage)

---

## API & Backend Functions

### Supabase Client Functions

#### Authentication
- `signUp(email, password)`: Create new user account
- `signIn(email, password)`: Authenticate user
- `signOut()`: Terminate session
- `getCurrentUser()`: Get current authenticated user
- `onAuthStateChange(callback)`: Listen to auth state changes

#### Consent Management
- `getLatestConsent(userId)`: Fetch most recent consent policy
- `saveConsent(userId, transactions, location, behavior, policyHash)`: Save consent preferences

#### Audit Logging
- `logAuditEvent(userId, action, payload)`: Log user action
- `getAuditLogs(limit)`: Fetch recent audit logs

#### Decision Management
- `saveDecision(userId, status, probability, trustIndex, modelVersion)`: Save decision record
- `getDecisionsSummary()`: Get aggregate statistics
- `getBiasAlertsCount()`: Count fairness alerts

---

## Consent & Privacy Features

### Consent Categories
1. **Transaction Data** (`transactions`)
   - Controls: `txn_score` feature
   - When disabled: Set to 0 (neutral)

2. **Location/Region Data** (`location`)
   - Controls: `region_risk` feature
   - When disabled: Set to 0.5 (neutral)

3. **Behavioral History** (`behavior`)
   - Controls: `late_payments` and `credit_util` features
   - When disabled: `late_payments` = 0, `credit_util` = 30

### Privacy Score
- Calculated as: `100 - (enabled_count × 15)`
- Higher score = more privacy (fewer categories enabled)
- Range: 55-100

### Policy Hash
- Generated hash for consent policy verification
- Stored with each consent record
- Enables audit trail verification

---

## Fairness & Bias Detection

### Fairness Testing
- Tests profile across 3 region risk groups
- Calculates probability for each group
- Computes gap (max - min probability)

### Gap Levels
- **OK**: gap ≤ 0.15
- **MEDIUM**: 0.15 < gap ≤ 0.25
- **HIGH**: gap > 0.25 (triggers alert)

### Alert System
- Automatic alert when gap > 0.25
- Displayed in Governance Dashboard
- Logged in audit trail

---

## Audit & Governance

### Audit Event Types
1. **decision**: Loan decision made
2. **what_if**: Scenario simulation
3. **fairness_replay**: Fairness check performed
4. **consent_change**: Consent preferences updated

### Audit Log Payload
- Contains full context:
  - Profile data
  - Decision results
  - Consent settings
  - Fairness metrics

### Governance Metrics
- Total decisions
- Approval rate
- Bias alerts count
- Recent activity timeline

---

## Technical Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Routing**: React Router DOM v6
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Charts**: Recharts (if used)

### Backend/Database
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Client**: @supabase/supabase-js

### Environment Variables
- `VITE_SUPABASE_URL`: Supabase project URL
- `VITE_SUPABASE_ANON_KEY`: Supabase anonymous key

### Development Tools
- TypeScript for type safety
- ESLint/Prettier (if configured)
- Hot module replacement (Vite)

---

## Feature Summary Checklist

### Core Functionality
- [x] User authentication (signup/login/logout)
- [x] Profile input and editing
- [x] Loan decision calculation
- [x] Real-time probability display
- [x] Decision explanation (narrative)
- [x] Feature contribution analysis
- [x] Consent management
- [x] Privacy score calculation
- [x] Trust index calculation
- [x] Fairness gap detection
- [x] What-if scenario simulation
- [x] AI chat interface
- [x] Evidence pack generation
- [x] Audit logging
- [x] Governance dashboard

### Data Features
- [x] Profile masking based on consent
- [x] Consent policy storage
- [x] Decision history storage
- [x] Audit trail logging
- [x] Fairness snapshots

### UI/UX Features
- [x] Glassmorphism design
- [x] Dark mode support
- [x] Responsive design
- [x] Loading states
- [x] Error handling
- [x] Success feedback
- [x] Tooltips and help text
- [x] Visual indicators
- [x] Animations and transitions

### Mathematical Models
- [x] Linear scoring model
- [x] Logistic probability conversion
- [x] Feature contribution calculation
- [x] Trust index formula
- [x] Fairness gap calculation
- [x] Privacy score formula
- [x] Narrative generation algorithm

---

## ML Model Requirements for Jupyter Notebook

### Input Features (7 features)
1. `income` (numeric, continuous)
2. `debt` (numeric, continuous)
3. `late_payments` (numeric, integer)
4. `credit_util` (numeric, 0-100)
5. `age` (numeric, integer)
6. `region_risk` (numeric, 0-1)
7. `txn_score` (numeric, 0-1)

### Target Variable
- `status`: Binary classification ('approved' / 'denied')
- `probability`: Continuous (0-1)

### Model Architecture
- **Current**: Linear model with logistic regression
- **Weights**: Pre-defined (can be learned)
- **Activation**: Logistic function (sigmoid)

### Training Data Requirements
- Labeled dataset with:
  - All 7 input features
  - Approval status (approved/denied)
  - Optional: Approval probability

### Model Outputs
1. Approval probability (0-1)
2. Binary decision (approved/denied)
3. Feature contributions (SHAP values or similar)
4. Model interpretability metrics

### Evaluation Metrics
- Accuracy
- Precision/Recall
- F1-Score
- ROC-AUC
- Feature importance scores

### Consent-Aware Training
- Model should handle masked features
- Training with different consent combinations
- Robustness to missing features

---

## End-to-End User Flow

1. **Sign Up/Login** → User creates account or logs in
2. **Set Privacy Settings** → User configures consent preferences
3. **Check My Loan** → User enters profile, gets decision
4. **View Explanation** → User sees why decision was made
5. **Explore Profile** → User views detailed profile breakdown
6. **Try What-If** → User experiments with different scenarios
7. **Ask Questions** → User queries AI for clarifications
8. **Check Fairness** → User verifies no bias in decision
9. **Download Report** → User gets evidence pack
10. **View Activity** → User sees governance dashboard

---

## Additional Notes

- All calculations are deterministic (no randomness)
- Model version: `v1.0-mock`
- Default profile values provided for testing
- Real-time updates on profile changes
- All user actions are logged for audit
- Consent changes immediately affect calculations
- Trust index updates dynamically
- Privacy score updates with consent changes

---

**Document Version**: 1.0  
**Last Updated**: 2024  
**For**: ML Model Development & Documentation

