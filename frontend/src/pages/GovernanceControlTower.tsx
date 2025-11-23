import { useState, useEffect } from 'react';
import { getAuditLogs, getDecisionsSummary, getBiasAlertsCount } from '../lib/supabase';
import type { AuditLog } from '../lib/supabase';

export default function GovernanceControlTower({ userId: _userId }: { userId: string }) {
  const [summary, setSummary] = useState<{
    totalEvents: number;
    approvals: number;
    denials: number;
    approvalRate: number;
    biasAlerts: number;
  } | null>(null);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    
    const [auditLogs, decisionsSummary, biasAlerts] = await Promise.all([
      getAuditLogs(15),
      getDecisionsSummary(),
      getBiasAlertsCount(),
    ]);

    setLogs(auditLogs);
    setSummary({
      totalEvents: auditLogs.length,
      approvals: decisionsSummary.approvals,
      denials: decisionsSummary.denials,
      approvalRate: decisionsSummary.approvalRate,
      biasAlerts,
    });

    setLoading(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-1">Activity Log</h2>
          <p className="text-sm text-gray-600">
            View all your loan activities, decisions, and account history in one place
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {summary && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
            <MetricCard label="Total Events" value={summary.totalEvents.toString()} />
            <MetricCard label="Approvals" value={summary.approvals.toString()} />
            <MetricCard label="Denials" value={summary.denials.toString()} />
            <MetricCard
              label="Approval Rate"
              value={`${(summary.approvalRate * 100).toFixed(1)}%`}
            />
            <MetricCard label="Bias Alerts" value={summary.biasAlerts.toString()} />
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Audit Log</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700">
                      ID
                    </th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700">
                      Time
                    </th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700">
                      User
                    </th>
                    <th className="border border-gray-200 px-4 py-2 text-left text-xs font-medium text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length > 0 ? (
                    logs.map((log) => (
                      <tr key={log.id} className="hover:bg-gray-50">
                        <td className="border border-gray-200 px-4 py-2 text-xs text-gray-700">
                          {log.id}
                        </td>
                        <td className="border border-gray-200 px-4 py-2 text-xs text-gray-700">
                          {new Date(log.created_at).toLocaleString()}
                        </td>
                        <td className="border border-gray-200 px-4 py-2 text-xs text-gray-700">
                          {log.user_id}
                        </td>
                        <td className="border border-gray-200 px-4 py-2 text-xs text-gray-700">
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            {log.action}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="border border-gray-200 px-4 py-4 text-center text-sm text-gray-500">
                        No audit logs yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="text-xs text-gray-500 mb-1">{label}</div>
      <div className="text-2xl font-semibold text-gray-900">{value}</div>
    </div>
  );
}

