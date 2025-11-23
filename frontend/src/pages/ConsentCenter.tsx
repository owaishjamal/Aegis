import { useState, useEffect } from 'react';
import { Lock, Shield, Eye, Database, MapPin, Activity, CheckCircle2 } from 'lucide-react';
import { getLatestConsent, saveConsent, logAuditEvent } from '../lib/supabase';
import { computeHash } from '../lib/utils';
import type { Consent } from '../lib/scoring';

interface ConsentCenterProps {
  consent: Consent;
  setConsent: (consent: Consent) => void;
  setPrivacyScore: (score: number) => void;
  userId: string;
}

export default function ConsentCenter({ consent, setConsent, setPrivacyScore, userId }: ConsentCenterProps) {
  const [localConsent, setLocalConsent] = useState<Consent>(consent);
  const [policyHash, setPolicyHash] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadConsent();
  }, [userId]);

  const loadConsent = async () => {
    const policy = await getLatestConsent(userId);
    if (policy) {
      const loadedConsent = {
        transactions: policy.transactions,
        location: policy.location,
        behavior: policy.behavior,
      };
      setLocalConsent(loadedConsent);
      setConsent(loadedConsent);
      setPolicyHash(policy.policy_hash);
    } else {
      // Compute hash for default consent
      const hash = await computeHash(localConsent);
      setPolicyHash(hash);
    }
  };

  const handleToggle = (key: keyof Consent) => {
    const updated = { ...localConsent, [key]: !localConsent[key] };
    setLocalConsent(updated);
  };

  const handleSave = async () => {
    setLoading(true);
    
    const hash = await computeHash(localConsent);
    const saved = await saveConsent(
      userId,
      localConsent.transactions,
      localConsent.location,
      localConsent.behavior,
      hash
    );

    if (saved) {
      setConsent(localConsent);
      setPolicyHash(hash);
      
      // Update privacy score
      const enabledCount = [localConsent.transactions, localConsent.location, localConsent.behavior].filter(Boolean).length;
      setPrivacyScore(100 - (enabledCount * 15));
      
      // Log consent update
      await logAuditEvent(userId, 'update_consent', {
        consent: localConsent,
        policy_hash: hash,
      });
    }

    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-600 to-emerald-600 flex items-center justify-center shadow-lg">
          <Lock className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Privacy Settings</h2>
          <p className="text-sm text-gray-600 mt-1">
            Choose what information can be used for your loan decision. You're in control.
          </p>
        </div>
      </div>

      <div className="max-w-4xl">
        <div className="glass rounded-2xl border border-white/30 p-6 mb-6 card-hover">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-green-600" />
              <h3 className="text-lg font-semibold text-gray-900">Your Privacy Choices</h3>
            </div>
            <p className="text-sm text-gray-600 ml-7">
              Turn on or off what information we can use for your loan decision
            </p>
          </div>
          
          <div className="space-y-4">
            <ConsentToggle
              icon={<Database className="w-5 h-5" />}
              label="Allow transaction data for credit scoring"
              description="Your transaction history and spending patterns"
              checked={localConsent.transactions}
              onChange={() => handleToggle('transactions')}
            />
            <ConsentToggle
              icon={<MapPin className="w-5 h-5" />}
              label="Allow region/location features"
              description="Geographic risk assessment based on your location"
              checked={localConsent.location}
              onChange={() => handleToggle('location')}
            />
            <ConsentToggle
              icon={<Activity className="w-5 h-5" />}
              label="Allow behavioral history (late payments, utilization)"
              description="Payment history and credit utilization patterns"
              checked={localConsent.behavior}
              onChange={() => handleToggle('behavior')}
            />
          </div>

          <button
            onClick={handleSave}
            disabled={loading}
            className="mt-6 w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Save Privacy Settings</span>
              </>
            )}
          </button>
        </div>

        {policyHash && (
          <div className="glass rounded-2xl border border-white/30 p-6 card-hover">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Consent Policy Token</h3>
            </div>
            <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200">
              <code className="block text-xs text-gray-700 break-all font-mono">
                {policyHash}
              </code>
            </div>
            <p className="text-sm text-gray-600 mt-4 flex items-start gap-2">
              <Shield className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <span>This token is a cryptographic summary of your consent preferences. It changes whenever you update your consent settings.</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ConsentToggle({
  icon,
  label,
  description,
  checked,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  description?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
      checked
        ? 'bg-blue-50 border-blue-300 shadow-sm'
        : 'bg-white border-gray-200 hover:border-gray-300'
    }`}>
      <div className={`mt-1 ${checked ? 'text-blue-600' : 'text-gray-400'}`}>
        {icon}
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={checked}
            onChange={onChange}
            className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
          />
          <span className={`text-sm font-semibold ${checked ? 'text-gray-900' : 'text-gray-700'}`}>
            {label}
          </span>
        </div>
        {description && (
          <p className="text-xs text-gray-500 mt-1 ml-8">{description}</p>
        )}
      </div>
    </label>
  );
}

