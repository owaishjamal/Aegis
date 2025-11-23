import { useState } from 'react';
import { computeFairnessSnapshot, scoreProfile } from '../lib/scoring';
import { logAuditEvent } from '../lib/supabase';
import type { Profile, Consent } from '../lib/scoring';

interface FairnessReplayProps {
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

export default function FairnessReplay({ consent, userId }: FairnessReplayProps) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [snapshot, setSnapshot] = useState<ReturnType<typeof computeFairnessSnapshot> | null>(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (key: keyof Profile, value: number) => {
    setProfile({ ...profile, [key]: value });
  };

  const runFairnessReplay = async () => {
    setLoading(true);
    
    const fairness = computeFairnessSnapshot(profile, consent);
    setSnapshot(fairness);

    // Log to audit
    await logAuditEvent(userId, 'fairness_replay', {
      profile,
      snapshot: fairness,
    });

    setLoading(false);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-1">Fairness Check</h2>
      <p className="text-sm text-gray-600 mb-6">
        Check if the loan decision is fair across different regions and groups
      </p>

      <div className="max-w-4xl">
        <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">Profile Inputs</h3>
          <div className="grid grid-cols-3 gap-4">
            <ProfileField
              label="Income (₹)"
              value={profile.income}
              onChange={(v) => handleChange('income', v)}
            />
            <ProfileField
              label="Debt (₹)"
              value={profile.debt}
              onChange={(v) => handleChange('debt', v)}
            />
            <ProfileField
              label="Late Payments"
              value={profile.late_payments}
              onChange={(v) => handleChange('late_payments', v)}
            />
            <ProfileField
              label="Credit Util (%)"
              value={profile.credit_util}
              onChange={(v) => handleChange('credit_util', v)}
            />
            <ProfileField
              label="Age"
              value={profile.age}
              onChange={(v) => handleChange('age', v)}
            />
            <ProfileField
              label="Txn Score"
              value={profile.txn_score}
              onChange={(v) => handleChange('txn_score', v)}
            />
          </div>
          <button
            onClick={runFairnessReplay}
            disabled={loading}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Running...' : 'Run Fairness Replay'}
          </button>
        </div>

        {snapshot && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Fairness Summary</h3>
            
            <div className="mb-6 space-y-2">
              <p className="text-sm text-gray-700">
                <strong>Gap between best and worst group:</strong>{' '}
                <span className="font-semibold text-gray-900">
                  {(snapshot.gap * 100).toFixed(1)} percentage points
                </span>
              </p>
              <p className="text-sm text-gray-700">
                <strong>Bias level:</strong>{' '}
                <span className={`font-semibold ${
                  snapshot.level === 'high' ? 'text-red-600' :
                  snapshot.level === 'medium' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {snapshot.level.toUpperCase()}
                </span>
                {snapshot.alert && (
                  <span className="ml-2 text-red-600">— bias-check recommended</span>
                )}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">
                      Group
                    </th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">
                      Region Risk
                    </th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">
                      Approval Probability
                    </th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {snapshot.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="border border-gray-200 px-4 py-2 text-sm text-gray-700">
                        {row.groupName}
                      </td>
                      <td className="border border-gray-200 px-4 py-2 text-sm text-gray-700">
                        {row.region_risk.toFixed(1)}
                      </td>
                      <td className="border border-gray-200 px-4 py-2 text-sm text-gray-700">
                        <span className={`font-medium ${
                          row.probability >= 0.5 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {(row.probability * 100).toFixed(1)}%
                        </span>
                      </td>
                      <td className="border border-gray-200 px-4 py-2 text-sm">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          row.status === 'approved'
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {row.status.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-gray-500">
              <div className="w-3 h-3 bg-green-100 border border-green-300 rounded"></div>
              <span>High approval probability</span>
              <div className="w-3 h-3 bg-red-100 border border-red-300 rounded ml-4"></div>
              <span>Low approval probability</span>
            </div>
          </div>
        )}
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
      <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="w-full px-2 py-1.5 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
      />
    </div>
  );
}

