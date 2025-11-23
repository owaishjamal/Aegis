import { useState, useEffect } from 'react';
import { Sliders, TrendingUp, TrendingDown, Lightbulb, ArrowRight } from 'lucide-react';
import { scoreProfile, computeContributions, buildNarrative } from '../lib/scoring';
import { logAuditEvent } from '../lib/supabase';
import type { Profile, Consent } from '../lib/scoring';

interface WhatIfSimulatorProps {
  consent: Consent;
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

export default function WhatIfSimulator({ consent, userId }: WhatIfSimulatorProps) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [result, setResult] = useState<{
    probability: number;
    status: 'approved' | 'denied';
    suggestions: string[];
  } | null>(null);

  useEffect(() => {
    updateResult();
  }, [profile, consent]);

  const updateResult = async () => {
    const decisionResult = scoreProfile(profile, consent);
    const contributions = computeContributions(profile, consent);
    
    // Generate suggestions based on negative contributions
    const suggestions: string[] = [];
    const negativeContribs = contributions
      .filter(c => c.contribution < 0)
      .sort((a, b) => a.contribution - b.contribution)
      .slice(0, 3);

    negativeContribs.forEach((contrib) => {
      if (contrib.feature === 'debt' && contrib.contribution < -2) {
        suggestions.push('Reduce total debt to improve approval chances');
      } else if (contrib.feature === 'late_payments' && contrib.contribution < -0.5) {
        suggestions.push('Avoid late payments for the next few months');
      } else if (contrib.feature === 'credit_util' && profile.credit_util > 30) {
        suggestions.push('Lower credit utilization below 30%');
      } else if (contrib.feature === 'region_risk' && profile.region_risk > 0.6) {
        suggestions.push('Consider relocating to a lower-risk region if possible');
      }
    });

    if (suggestions.length === 0 && decisionResult.status === 'denied') {
      suggestions.push('Improve overall financial profile to increase approval probability');
    }

    setResult({
      probability: decisionResult.probability,
      status: decisionResult.status,
      suggestions: suggestions.length > 0 ? suggestions : ['Your profile looks good!'],
    });

    // Log what-if simulation
    await logAuditEvent(userId, 'what_if', {
      profile,
      result: decisionResult,
    });
  };

  const handleSliderChange = (key: keyof Profile, value: number) => {
    setProfile({ ...profile, [key]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg">
          <Sliders className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">What If?</h2>
          <p className="text-sm text-gray-600 mt-1">
            Try different scenarios - move the sliders to see how changes affect your loan approval chances
          </p>
        </div>
      </div>

      {!result && (
        <div className="glass rounded-xl border border-blue-200 p-4 bg-blue-50/50 mb-4">
          <p className="text-sm text-gray-700 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-blue-600" />
            <span>Adjust the sliders below to see how different values affect your approval probability in real-time.</span>
          </p>
        </div>
      )}

      <div className="max-w-4xl">
        <div className="glass rounded-2xl border border-white/30 p-6 mb-6 card-hover">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-600" />
            Adjust Your Profile
          </h3>
          <div className="space-y-6">
            <Slider
              label="Income (₹)"
              min={20000}
              max={200000}
              step={5000}
              value={profile.income}
              onChange={(v) => handleSliderChange('income', v)}
            />
            <Slider
              label="Debt (₹)"
              min={0}
              max={500000}
              step={10000}
              value={profile.debt}
              onChange={(v) => handleSliderChange('debt', v)}
            />
            <Slider
              label="Late Payments"
              min={0}
              max={5}
              step={1}
              value={profile.late_payments}
              onChange={(v) => handleSliderChange('late_payments', v)}
            />
            <Slider
              label="Credit Utilization (%)"
              min={0}
              max={100}
              step={1}
              value={profile.credit_util}
              onChange={(v) => handleSliderChange('credit_util', v)}
            />
            <Slider
              label="Transaction Score (0-1)"
              min={0}
              max={1}
              step={0.05}
              value={profile.txn_score}
              onChange={(v) => handleSliderChange('txn_score', v)}
            />
          </div>
        </div>

        {result && (
          <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                <div className="mb-2">
                  <div className="text-4xl font-bold gradient-text mb-1">
                    {(result.probability * 100).toFixed(1)}%
                  </div>
                  <p className="text-sm text-gray-600">Approval Probability</p>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mt-4 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      result.status === 'approved'
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                        : 'bg-gradient-to-r from-red-500 to-rose-500'
                    }`}
                    style={{ width: `${result.probability * 100}%` }}
                  />
                </div>
              </div>

              <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
                <div className="flex items-center gap-2 mb-3">
                  {result.status === 'approved' ? (
                    <TrendingUp className="w-5 h-5 text-green-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-600" />
                  )}
                  <p className="text-sm font-semibold text-gray-900">Status</p>
                </div>
                <p className={`text-lg font-bold ${
                  result.status === 'approved' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {result.status === 'approved' ? 'Would be APPROVED' : 'Would be DENIED'}
                </p>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl border border-yellow-200">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-5 h-5 text-yellow-600" />
                <h4 className="text-sm font-semibold text-gray-900">Suggested Actions</h4>
              </div>
              <ul className="space-y-2">
                {result.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                    <ArrowRight className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Slider({
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const percentage = ((value - min) / (max - min)) * 100;
  
  return (
    <div className="p-4 bg-white/50 rounded-xl border border-gray-200">
      <div className="flex justify-between items-center mb-3">
        <label className="text-sm font-semibold text-gray-900">{label}</label>
        <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-lg font-mono">
          {value.toLocaleString()}
        </span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full h-3 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`
          }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-500 mt-1">
        <span>{min.toLocaleString()}</span>
        <span>{max.toLocaleString()}</span>
      </div>
    </div>
  );
}

