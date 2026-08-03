import React, { useEffect, useState } from 'react';
import { matchService } from '../services/matchService';
import { GitMerge, Search, PackageSearch, AlertCircle, Loader2, CheckCircle2, XCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react';

const STATUS_CONFIG = {
  pending:  { label: 'Pending Review',  color: 'bg-amber-500/15 text-amber-400 border-amber-500/30',   icon: Clock },
  verified: { label: 'Verified',        color: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30', icon: CheckCircle2 },
  claimed:  { label: 'Claimed',         color: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30', icon: CheckCircle2 },
  rejected: { label: 'Rejected',        color: 'bg-red-500/15 text-red-400 border-red-500/30',           icon: XCircle },
};

function ScoreBar({ label, value, color }) {
  const pct = Math.round((value || 0) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span className="text-slate-500">{label}</span>
        <span className={`font-bold ${color}`}>{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${pct > 70 ? 'bg-emerald-400' : pct > 50 ? 'bg-amber-400' : 'bg-slate-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function MatchCard({ match, onUpdateStatus }) {
  const [expanded, setExpanded] = useState(false);
  const [updating, setUpdating] = useState(false);
  const cfg = STATUS_CONFIG[match.status] || STATUS_CONFIG.pending;
  const StatusIcon = cfg.icon;
  const overall = Math.round((match.similarity_score || 0) * 100);

  const handleStatus = async (status) => {
    setUpdating(true);
    try {
      await onUpdateStatus(match.id, status);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl border border-slate-800 hover:border-slate-700 transition overflow-hidden">
      {/* Match Header */}
      <div
        className="flex items-center gap-4 p-5 cursor-pointer"
        onClick={() => setExpanded(!expanded)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setExpanded(!expanded)}
      >
        {/* Score Circle */}
        <div className={`relative flex-shrink-0 w-14 h-14 rounded-full flex items-center justify-center font-extrabold text-lg border-2 ${overall >= 70 ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10' : overall >= 55 ? 'border-amber-500/50 text-amber-400 bg-amber-500/10' : 'border-slate-600 text-slate-400 bg-slate-800'}`}>
          {overall}%
        </div>

        {/* Item Titles */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Search className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
            <span className="text-sm font-semibold text-slate-200 truncate">
              {match.lost_item?.title || `Lost Item #${match.lost_item_id}`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <GitMerge className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span className="text-sm text-slate-400 truncate">
              {match.found_item?.title || `Found Item #${match.found_item_id}`}
            </span>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-3">
          <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.color}`}>
            <StatusIcon className="w-3 h-3" />
            {cfg.label}
          </span>
          {expanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div className="px-5 pb-5 pt-0 border-t border-slate-800/60">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
            {/* Lost Item */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-indigo-400" /> Your Lost Item
              </h3>
              {match.lost_item?.image_url && (
                <img
                  src={`http://localhost:8000${match.lost_item.image_url}`}
                  alt={match.lost_item.title}
                  className="w-full h-36 object-cover rounded-xl border border-slate-700"
                />
              )}
              <div className="space-y-1.5 text-sm text-slate-400">
                <p><span className="text-slate-500 text-xs">Name:</span> <span className="text-slate-200">{match.lost_item?.title}</span></p>
                <p><span className="text-slate-500 text-xs">Category:</span> {match.lost_item?.category}</p>
                <p><span className="text-slate-500 text-xs">Location:</span> {match.lost_item?.location}</p>
                {match.lost_item?.description && (
                  <p className="text-xs leading-relaxed">{match.lost_item.description.slice(0, 120)}…</p>
                )}
              </div>
            </div>

            {/* Found Item */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <PackageSearch className="w-3.5 h-3.5 text-emerald-400" /> Matched Found Item
              </h3>
              {match.found_item?.image_url && (
                <img
                  src={`http://localhost:8000${match.found_item.image_url}`}
                  alt={match.found_item.title}
                  className="w-full h-36 object-cover rounded-xl border border-slate-700"
                />
              )}
              <div className="space-y-1.5 text-sm text-slate-400">
                <p><span className="text-slate-500 text-xs">Name:</span> <span className="text-slate-200">{match.found_item?.title}</span></p>
                <p><span className="text-slate-500 text-xs">Category:</span> {match.found_item?.category}</p>
                <p><span className="text-slate-500 text-xs">Found at:</span> {match.found_item?.location}</p>
                {match.found_item?.collection_point && (
                  <p><span className="text-slate-500 text-xs">Collect at:</span> <span className="text-emerald-400 font-medium">{match.found_item.collection_point}</span></p>
                )}
              </div>
            </div>
          </div>

          {/* Similarity Scores */}
          <div className="mt-5 p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">AI Similarity Scores</h3>
            <ScoreBar label="Overall Confidence" value={match.similarity_score} color={overall >= 70 ? 'text-emerald-400' : 'text-amber-400'} />
            <ScoreBar label="Text Similarity" value={match.text_score} color="text-indigo-400" />
            <ScoreBar label="Image Similarity" value={match.image_score || 0} color="text-purple-400" />
          </div>

          {/* Action Buttons */}
          {match.status === 'pending' && (
            <div className="mt-5 flex gap-3 flex-wrap">
              <button
                id={`match-verify-${match.id}`}
                disabled={updating}
                onClick={() => handleStatus('verified')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600/30 text-sm font-semibold transition disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" /> Verify Match
              </button>
              <button
                id={`match-claim-${match.id}`}
                disabled={updating}
                onClick={() => handleStatus('claimed')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-sm font-semibold transition disabled:opacity-50"
              >
                <PackageSearch className="w-4 h-4" /> Mark as Claimed
              </button>
              <button
                id={`match-reject-${match.id}`}
                disabled={updating}
                onClick={() => handleStatus('rejected')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/10 border border-red-500/20 text-red-400 hover:bg-red-600/20 text-sm font-semibold transition disabled:opacity-50"
              >
                <XCircle className="w-4 h-4" /> Not My Item
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MatchHistory() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMatches = async () => {
    try {
      const data = await matchService.getMyMatches();
      setMatches(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Failed to load matches.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMatches(); }, []);

  const handleUpdateStatus = async (matchId, status) => {
    await matchService.updateMatchStatus(matchId, status);
    await fetchMatches();
  };

  const pending  = matches.filter(m => m.status === 'pending');
  const resolved = matches.filter(m => m.status !== 'pending');

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Header */}
      <section className="relative py-7 px-6 rounded-3xl glass-panel border border-slate-800/80 overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20">
            <GitMerge className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Match History</h1>
            <p className="text-slate-400 text-sm">{matches.length} {matches.length === 1 ? 'match' : 'matches'} found for your lost items</p>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
            <p className="text-slate-400 text-sm">Loading your matches…</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      ) : matches.length === 0 ? (
        <div className="text-center py-16">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-slate-800 border border-slate-700 mb-5">
            <GitMerge className="w-8 h-8 text-slate-600" />
          </div>
          <h2 className="text-xl font-semibold text-slate-300 mb-2">No Matches Yet</h2>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Matches appear here when our AI finds a found item that resembles one of your lost items. Check back later!
          </p>
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-400" /> Pending Review ({pending.length})
              </h2>
              {pending.map((m) => <MatchCard key={m.id} match={m} onUpdateStatus={handleUpdateStatus} />)}
            </div>
          )}
          {resolved.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Resolved ({resolved.length})
              </h2>
              {resolved.map((m) => <MatchCard key={m.id} match={m} onUpdateStatus={handleUpdateStatus} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
