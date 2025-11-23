import { useState } from 'react';
import { scoreProfile, computeFairnessSnapshot } from '../lib/scoring';
import { logAuditEvent } from '../lib/supabase';
import { computeHash, downloadJSON } from '../lib/utils';
import type { Profile, Consent } from '../lib/scoring';

interface EvidencePacksProps {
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

export default function EvidencePacks({ consent, userId }: EvidencePacksProps) {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [evidenceHash, setEvidenceHash] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleChange = (key: keyof Profile, value: number) => {
    setProfile({ ...profile, [key]: value });
  };

  const generateEvidencePack = async () => {
    setLoading(true);

    const result = scoreProfile(profile, consent);
    const fairness = computeFairnessSnapshot(profile, consent);

    const pack = {
      user_id: userId,
      model_version: 'v1.0-mock',
      timestamp: new Date().toISOString(),
      status: result.status,
      probability: result.probability,
      profile: profile,
      maskedProfile: profile, // In real app, this would be the masked version
      consent: consent,
      fairness_snapshot: fairness,
    };

    const hash = await computeHash(pack);
    setEvidenceHash(hash);

    const evidencePack = {
      hash,
      pack,
    };

    // Download JSON
    downloadJSON(evidencePack, 'evidence_pack.json');

    // Log to audit
    await logAuditEvent(userId, 'evidence_pack', {
      hash,
      pack,
    });

    setLoading(false);
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold text-gray-900 mb-1">Download Report</h2>
      <p className="text-sm text-gray-600 mb-6">
        Download a complete report of your loan decision with all the details
      </p>

      <div className="max-w-2xl">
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
              label="Region Risk"
              value={profile.region_risk}
              onChange={(v) => handleChange('region_risk', v)}
            />
            <ProfileField
              label="Txn Score"
              value={profile.txn_score}
              onChange={(v) => handleChange('txn_score', v)}
            />
          </div>
          <button
            onClick={generateEvidencePack}
            disabled={loading}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Generating...' : 'Generate Evidence Pack'}
          </button>
        </div>

        {evidenceHash && (
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Evidence Pack Generated</h3>
            <p className="text-xs text-gray-600 mb-3">
              The evidence pack has been downloaded. Hash:
            </p>
            <code className="block text-xs text-gray-700 bg-gray-50 p-3 rounded border border-gray-200 break-all font-mono">
              {evidenceHash}
            </code>
            <p className="text-xs text-gray-500 mt-3">
              This hash can be used to verify the integrity of the evidence pack. The JSON file contains all decision data, consent state, and fairness analysis.
            </p>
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

