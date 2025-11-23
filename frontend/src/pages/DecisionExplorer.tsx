import { useState } from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Shield, TrendingUp, Info } from 'lucide-react';
import { scoreProfile, computeContributions, computeFairnessSnapshot, computeTrustIndex, buildNarrative, getFeatureName } from '../lib/scoring';
import { logAuditEvent, saveDecision } from '../lib/supabase';
import type { Profile, Consent } from '../lib/scoring';

interface DecisionExplorerProps {
  consent: Consent;
  setConsent: (consent: Consent) => void;
  onProfileChange: (profile: Profile) => void;
  userId: string;
}

const DEFAULT_PROFILE: Profile = {
  income: 60000,
  debt: 200000,
  late_payments: 1,
  credit_util: 45,
  age: 30,
  region_risk: 0.5,
  txn_score: 0.6,
};

export default function DecisionExplorer({ consent, onProfileChange, userId }: DecisionExplorerProps) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [result, setResult] = useState<{
    status: 'approved' | 'denied';
    probability: number;
    narrative: string;
    trustIndex: number;
    topFactors: Array<{ feature: string; contribution: number }>;
    fairnessGap: number;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (key: keyof Profile, value: number) => {
    const updated = { ...profile, [key]: value };
    setProfile(updated);
    onProfileChange(updated);
  };

  const runDecision = async () => {
    setLoading(true);
    
    const decisionResult = scoreProfile(profile, consent);
    const contributions = computeContributions(profile, consent);
    const fairness = computeFairnessSnapshot(profile, consent);
    const trustIndex = computeTrustIndex(decisionResult.probability, consent, fairness.gap);
    const narrative = buildNarrative(
      decisionResult.status,
      decisionResult.probability,
      contributions,
      consent
    );

    const topFactors = contributions.slice(0, 3).map(c => ({
      feature: getFeatureName(c.feature),
      contribution: c.contribution,
    }));

    const resultData = {
      status: decisionResult.status,
      probability: decisionResult.probability,
      narrative,
      trustIndex,
      topFactors,
      fairnessGap: fairness.gap,
    };

    setResult(resultData);

    // Log to audit and save decision
    await logAuditEvent(userId, 'decision', {
      profile: profile,
      maskedProfile: profile, // In real app, this would be the masked version
      result: decisionResult,
      fairness,
    });

    await saveDecision(userId, decisionResult.status, decisionResult.probability, trustIndex);

    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-2 animate-slide-down">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg hover:scale-110 transition-transform duration-200">
          <Shield className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Check My Loan</h2>
          <p className="text-sm text-gray-600 mt-1">
            Enter your details below to see if your loan will be approved and understand why
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Profile Inputs */}
        <div className="glass rounded-2xl border border-white/30 p-6 card-hover animate-slide-up">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Profile Inputs
          </h3>
          <div className="space-y-4">
            <ProfileField
              label="Income (₹)"
              value={profile.income}
              onChange={(v) => handleChange('income', v)}
              tooltip="Monthly income in rupees"
            />
            <ProfileField
              label="Debt (₹)"
              value={profile.debt}
              onChange={(v) => handleChange('debt', v)}
              tooltip="Total outstanding debt"
            />
            <ProfileField
              label="Late Payments"
              value={profile.late_payments}
              onChange={(v) => handleChange('late_payments', v)}
              tooltip="Number of late payments in last 12 months"
            />
            <ProfileField
              label="Credit Utilization (%)"
              value={profile.credit_util}
              onChange={(v) => handleChange('credit_util', v)}
              tooltip="Percentage of credit limit used"
            />
            <ProfileField
              label="Age"
              value={profile.age}
              onChange={(v) => handleChange('age', v)}
              tooltip="Age in years"
            />
            <ProfileField
              label="Region Risk (0-1)"
              value={profile.region_risk}
              onChange={(v) => handleChange('region_risk', v)}
              tooltip="Regional risk score, 0 = low risk, 1 = high risk"
            />
            <ProfileField
              label="Transaction Score (0-1)"
              value={profile.txn_score}
              onChange={(v) => handleChange('txn_score', v)}
              tooltip="Transaction behavior score"
            />
          </div>
          <button
            onClick={runDecision}
            disabled={loading}
            className="mt-6 w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {loading ? 'Evaluating...' : 'Run Decision'}
          </button>
        </div>

        {/* Right: Decision Result */}
        <div className="glass rounded-2xl border border-white/30 p-6 card-hover animate-slide-up" style={{ animationDelay: '100ms' }}>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Your Loan Decision</h3>
          {result ? (
            <div className="space-y-6 animate-fade-in">
              <div className="relative">
                <div className={`flex items-center gap-3 mb-4 ${
                  result.status === 'approved' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {result.status === 'approved' ? (
                    <CheckCircle2 className="w-10 h-10" />
                  ) : (
                    <XCircle className="w-10 h-10" />
                  )}
                  <div>
                    <div className="text-3xl font-bold">
                      {result.status === 'approved' ? 'APPROVED' : 'NOT APPROVED'}
                    </div>
                    <p className="text-sm font-medium opacity-80 mt-1">
                      {result.status === 'approved' ? 'Congratulations!' : 'Here\'s what you can improve'}
                    </p>
                  </div>
                </div>
                <div className="mt-4 p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                  <div className="flex items-end gap-4">
                    <div>
                      <div className="text-4xl font-bold gradient-text">
                        {(result.probability * 100).toFixed(1)}%
                      </div>
                      <p className="text-sm text-gray-600 mt-1">Chance of Approval</p>
                    </div>
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden shadow-inner">
                        <div
                          className={`h-full rounded-full transition-all duration-500 shadow-sm ${
                            result.status === 'approved'
                              ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                              : 'bg-gradient-to-r from-red-500 to-rose-500'
                          }`}
                          style={{ width: `${result.probability * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 bg-blue-50/50 rounded-xl border-l-4 border-blue-500">
                <h4 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-600" />
                  Why this decision?
                </h4>
                <p className="text-sm text-gray-700 leading-relaxed">{result.narrative}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge label="Consent-Checked" type="success" />
                <Badge label="Sandbox Verified" type="info" />
                {result.fairnessGap > 0.25 && (
                  <Badge label="Bias-Check Recommended" type="warning" />
                )}
              </div>

              <div className="p-5 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-600" />
                  What matters most?
                </h4>
                <div className="space-y-2">
                  {result.topFactors.map((factor, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200 hover:scale-105 transition-all duration-200 hover:shadow-md">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${factor.contribution > 0 ? 'bg-green-500' : 'bg-red-500'}`}></span>
                        <span className="text-sm font-medium text-gray-700">{factor.feature}</span>
                      </div>
                      <span className={`text-sm font-bold px-2 py-1 rounded ${factor.contribution > 0 ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
                        {factor.contribution > 0 ? '+' : ''}{factor.contribution.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3 italic">
                  Positive numbers help your approval, negative numbers hurt it
                </p>
              </div>

              <div className="p-5 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <Shield className="w-4 h-4 text-blue-600" />
                    Trust Score
                  </h4>
                  <p className="text-lg font-bold text-blue-700">{result.trustIndex}/100</p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-5 overflow-hidden shadow-inner">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 h-5 rounded-full transition-all duration-500 shadow-sm flex items-center justify-end pr-2"
                    style={{ width: `${result.trustIndex}%` }}
                  >
                    {result.trustIndex > 15 && (
                      <span className="text-xs font-bold text-white">{result.trustIndex}%</span>
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-2">
                  Higher score = more transparent and fair decision process
                </p>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  <strong>Technical Snapshot:</strong> Model v1.0-mock, deterministic scoring
                </p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-500">Run a decision to see results here.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileField({
  label,
  value,
  onChange,
  tooltip,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  tooltip?: string;
}) {
  return (
    <div className="animate-fade-in">
      <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1">
        {label}
        {tooltip && (
          <div className="group relative">
            <Info className="w-3 h-3 text-gray-400 cursor-help" />
            <span className="absolute left-0 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg z-10">
              {tooltip}
            </span>
          </div>
        )}
      </label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-900 transition-all hover:border-blue-400"
      />
    </div>
  );
}

function Badge({ label, type }: { label: string; type: 'success' | 'info' | 'warning' }) {
  const styles = {
    success: 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-green-300',
    info: 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-300',
    warning: 'bg-gradient-to-r from-red-50 to-rose-50 text-red-700 border-red-300',
  };

  const icons = {
    success: <CheckCircle2 className="w-3 h-3" />,
    info: <Info className="w-3 h-3" />,
    warning: <AlertTriangle className="w-3 h-3" />,
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${styles[type]}`}>
      {icons[type]}
      {label}
    </span>
  );
}

