import React, { useEffect, useState } from 'react';
import { checkHealth } from '../services/api';
import { Activity, CheckCircle2, XCircle, Loader2, RefreshCw } from 'lucide-react';

/**
 * Health Check Indicator Component
 * Queries the GET /api/health endpoint via Axios and displays backend status.
 */
export default function HealthBadge({ compact = false }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await checkHealth();
      setHealth(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to backend server');
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs">
        {loading ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span className="text-slate-400">Connecting to API…</span>
          </>
        ) : error ? (
          <>
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            <span className="text-rose-400">Backend Offline</span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 font-medium">Backend System Online</span>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-6 border border-slate-800 shadow-xl max-w-md w-full">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-100">Backend API Health</h3>
            <p className="text-xs text-slate-400">GET /api/health status monitor</p>
          </div>
        </div>
        <button
          onClick={fetchHealth}
          disabled={loading}
          className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors disabled:opacity-50"
          title="Refresh Health Check"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-800/80">
        {loading ? (
          <div className="flex items-center justify-center space-x-2 py-3 text-slate-400 text-sm">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
            <span>Checking API status...</span>
          </div>
        ) : error ? (
          <div className="flex items-start space-x-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm">
            <XCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Connection Offline</p>
              <p className="text-xs text-rose-400/90 mt-0.5">{error}</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
            <div className="flex items-center space-x-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span className="font-semibold">Backend Operational</span>
            </div>
            <code className="text-xs font-mono px-2 py-1 bg-emerald-950/60 rounded text-emerald-300 border border-emerald-800/40">
              {JSON.stringify(health)}
            </code>
          </div>
        )}
      </div>
    </div>
  );
}
