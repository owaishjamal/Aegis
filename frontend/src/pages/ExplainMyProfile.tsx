import { useState, useEffect } from 'react';
import { Eye, TrendingUp, TrendingDown, AlertCircle, CheckCircle2, BarChart3 } from 'lucide-react';
import { scoreProfile, computeContributions, getFeatureName } from '../lib/scoring';
import type { Profile, Consent } from '../lib/scoring';

interface ExplainMyProfileProps {
  consent: Consent;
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

export default function ExplainMyProfile({ consent }: ExplainMyProfileProps) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [analysis, setAnalysis] = useState<any>(null);

  useEffect(() => {
    analyzeProfile();
  }, [profile, consent]);

  const analyzeProfile = () => {
    const result = scoreProfile(profile, consent);
    const contributions = computeContributions(profile, consent);
    
    // Categorize features
    const strengths = contributions.filter(c => c.contribution > 0).slice(0, 3);
    const weaknesses = contributions.filter(c => c.contribution < 0).slice(0, 3);
    
    // Generate insights
    const insights = [];
    if (profile.credit_util > 30) {
      insights.push({
        type: 'warning',
        message: `Your credit utilization (${profile.credit_util}%) is above the recommended 30%. Lowering it could improve your approval chances.`,
      });
    }
    if (profile.late_payments > 0) {
      insights.push({
        type: 'warning',
        message: `You have ${profile.late_payments} late payment(s) on record. Maintaining on-time payments will help your profile.`,
      });
    }
    if (profile.debt > profile.income * 3) {
      insights.push({
        type: 'warning',
        message: 'Your debt-to-income ratio is high. Consider reducing debt to improve your financial profile.',
      });
    }
    if (profile.txn_score > 0.7 && consent.transactions) {
      insights.push({
        type: 'success',
        message: 'Your transaction behavior shows strong financial discipline. Keep it up!',
      });
    }

    setAnalysis({
      result,
      contributions,
      strengths,
      weaknesses,
      insights,
    });
  };

  const handleChange = (key: keyof Profile, value: number) => {
    setProfile({ ...profile, [key]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg">
          <Eye className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">My Profile</h2>
          <p className="text-sm text-gray-600 mt-1">
            See what the AI knows about you and what helps or hurts your loan chances
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Inputs */}
        <div className="lg:col-span-1">
          <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Your Profile
            </h3>
            <div className="space-y-4">
              <ProfileField label="Income (₹)" value={profile.income} onChange={(v) => handleChange('income', v)} />
              <ProfileField label="Debt (₹)" value={profile.debt} onChange={(v) => handleChange('debt', v)} />
              <ProfileField label="Late Payments" value={profile.late_payments} onChange={(v) => handleChange('late_payments', v)} />
              <ProfileField label="Credit Util (%)" value={profile.credit_util} onChange={(v) => handleChange('credit_util', v)} />
              <ProfileField label="Age" value={profile.age} onChange={(v) => handleChange('age', v)} />
              <ProfileField label="Region Risk" value={profile.region_risk} onChange={(v) => handleChange('region_risk', v)} />
              <ProfileField label="Txn Score" value={profile.txn_score} onChange={(v) => handleChange('txn_score', v)} />
            </div>
          </div>
        </div>

        {/* Analysis Results */}
        <div className="lg:col-span-2 space-y-6">
          {analysis && (
            <>
              {/* Overall Score */}
              <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">AI Assessment</h3>
                  <div className={`px-4 py-2 rounded-xl font-bold text-lg ${
                    analysis.result.status === 'approved'
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                      : 'bg-gradient-to-r from-red-500 to-rose-500 text-white'
                  }`}>
                    {analysis.result.status.toUpperCase()}
                  </div>
                </div>
                <div className="flex items-end gap-4">
                  <div>
                    <div className="text-5xl font-bold gradient-text">
                      {(analysis.result.probability * 100).toFixed(1)}%
                    </div>
                    <p className="text-sm text-gray-600 mt-1">Approval Probability</p>
                  </div>
                  <div className="flex-1 ml-4">
                    <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          analysis.result.probability >= 0.5
                            ? 'bg-gradient-to-r from-green-500 to-emerald-500'
                            : 'bg-gradient-to-r from-red-500 to-rose-500'
                        }`}
                        style={{ width: `${analysis.result.probability * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Strengths</h3>
                  </div>
                  <div className="space-y-3">
                    {analysis.strengths.length > 0 ? (
                      analysis.strengths.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                          <div>
                            <p className="font-medium text-gray-900">{getFeatureName(item.feature)}</p>
                            <p className="text-xs text-gray-600">Value: {item.value.toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-green-600">+{item.contribution.toFixed(2)}</p>
                            <p className="text-xs text-gray-500">Impact</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">No significant strengths identified</p>
                    )}
                  </div>
                </div>

                <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingDown className="w-5 h-5 text-red-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Areas to Improve</h3>
                  </div>
                  <div className="space-y-3">
                    {analysis.weaknesses.length > 0 ? (
                      analysis.weaknesses.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200">
                          <div>
                            <p className="font-medium text-gray-900">{getFeatureName(item.feature)}</p>
                            <p className="text-xs text-gray-600">Value: {item.value.toLocaleString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-red-600">{item.contribution.toFixed(2)}</p>
                            <p className="text-xs text-gray-500">Impact</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500">No significant weaknesses identified</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Insights */}
              {analysis.insights.length > 0 && (
                <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Insights</h3>
                  <div className="space-y-3">
                    {analysis.insights.map((insight: any, idx: number) => (
                      <div
                        key={idx}
                        className={`flex items-start gap-3 p-4 rounded-xl ${
                          insight.type === 'success'
                            ? 'bg-green-50 border border-green-200'
                            : 'bg-yellow-50 border border-yellow-200'
                        }`}
                      >
                        {insight.type === 'success' ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                        ) : (
                          <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                        )}
                        <p className="text-sm text-gray-700">{insight.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Feature Impact Visualization */}
              <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Feature Impact Breakdown</h3>
                <div className="space-y-3">
                  {analysis.contributions.slice(0, 5).map((item: any, idx: number) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-gray-700">{getFeatureName(item.feature)}</span>
                        <span className={`font-bold ${item.contribution > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {item.contribution > 0 ? '+' : ''}{item.contribution.toFixed(3)}
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            item.contribution > 0
                              ? 'bg-gradient-to-r from-green-400 to-green-500'
                              : 'bg-gradient-to-r from-red-400 to-red-500'
                          }`}
                          style={{
                            width: `${Math.min(100, Math.abs(item.contribution) * 20)}%`,
                            marginLeft: item.contribution < 0 ? 'auto' : '0',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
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
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1.5">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
      />
    </div>
  );
}

