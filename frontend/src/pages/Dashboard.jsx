import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { itemService } from '../services/itemService';
import { matchService } from '../services/matchService';
import {
  LayoutDashboard, Search, PackageSearch, GitMerge, PlusCircle,
  Clock, CheckCircle2, AlertCircle, TrendingUp, ArrowRight, Loader2
} from 'lucide-react';

function StatCard({ icon: Icon, label, value, color, sublabel }) {
  return (
    <div className="glass-card rounded-2xl p-5 border border-slate-800 hover:border-slate-700 transition-all duration-200 group">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</p>
          <p className={`text-3xl font-extrabold mt-1 ${color}`}>{value}</p>
          {sublabel && <p className="text-xs text-slate-500 mt-1">{sublabel}</p>}
        </div>
        <div className={`p-3 rounded-xl bg-slate-800/80 border border-slate-700/50 ${color} group-hover:scale-110 transition-transform`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

function ItemCard({ item, type }) {
  const statusColors = {
    active: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    matched: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    recovered: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    unclaimed: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
    claimed: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  };
  const statusClass = statusColors[item.status] || statusColors.active;

  return (
    <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition">
      {item.image_url ? (
        <img
          src={`http://localhost:8000${item.image_url}`}
          alt={item.title}
          className="w-12 h-12 rounded-lg object-cover flex-shrink-0 border border-slate-700"
        />
      ) : (
        <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 border border-slate-700">
          {type === 'lost' ? <Search className="w-5 h-5 text-slate-500" /> : <PackageSearch className="w-5 h-5 text-slate-500" />}
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-slate-200 truncate">{item.title}</p>
        <p className="text-xs text-slate-500 truncate">{item.category} · {item.location}</p>
      </div>
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border flex-shrink-0 ${statusClass}`}>
        {item.status}
      </span>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [lost, found, myMatches] = await Promise.all([
          itemService.getMyLostItems(),
          itemService.getMyFoundItems(),
          matchService.getMyMatches(),
        ]);
        setLostItems(Array.isArray(lost) ? lost : []);
        setFoundItems(Array.isArray(found) ? found : []);
        setMatches(Array.isArray(myMatches) ? myMatches : []);
      } catch (e) {
        console.error('Dashboard load error:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const activeLost = lostItems.filter((i) => i.status === 'active').length;
  const matchedCount = matches.filter((m) => m.status === 'pending' || m.status === 'verified').length;
  const recoveredCount = lostItems.filter((i) => i.status === 'recovered').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-slate-400 text-sm">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="relative py-8 px-6 rounded-3xl glass-panel border border-slate-800/80 overflow-hidden">
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                <LayoutDashboard className="w-5 h-5 text-indigo-400" />
              </div>
              <h1 className="text-2xl font-bold text-white">My Dashboard</h1>
            </div>
            <p className="text-slate-400">
              Welcome back, <span className="text-indigo-300 font-semibold">{user?.full_name}</span>! Here's your activity overview.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/report-lost"
              id="dashboard-report-lost"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 hover:text-indigo-200 text-sm font-semibold transition"
            >
              <PlusCircle className="w-4 h-4" />
              Report Lost
            </Link>
            <Link
              to="/report-found"
              id="dashboard-report-found"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600/30 hover:text-emerald-200 text-sm font-semibold transition"
            >
              <PackageSearch className="w-4 h-4" />
              Report Found
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Search} label="Active Lost" value={activeLost} color="text-indigo-400" sublabel="items reported" />
        <StatCard icon={GitMerge} label="Pending Matches" value={matchedCount} color="text-amber-400" sublabel="AI matches found" />
        <StatCard icon={CheckCircle2} label="Recovered" value={recoveredCount} color="text-emerald-400" sublabel="items returned" />
        <StatCard icon={PackageSearch} label="Found Reports" value={foundItems.length} color="text-purple-400" sublabel="items you found" />
      </section>

      {/* Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* My Lost Items */}
        <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20">
                <Search className="w-4 h-4 text-indigo-400" />
              </div>
              <h2 className="font-bold text-slate-100 text-sm">My Lost Items</h2>
            </div>
            <Link to="/report-lost" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition flex items-center gap-1">
              Add <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="p-4 space-y-3">
            {lostItems.length === 0 ? (
              <div className="text-center py-8">
                <Search className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No lost items reported yet.</p>
                <Link to="/report-lost" className="mt-3 inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 font-medium">
                  Report a lost item <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            ) : (
              lostItems.slice(0, 4).map((item) => (
                <ItemCard key={item.id} item={item} type="lost" />
              ))
            )}
          </div>
        </div>

        {/* AI Matches */}
        <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <GitMerge className="w-4 h-4 text-amber-400" />
              </div>
              <h2 className="font-bold text-slate-100 text-sm">AI Matches</h2>
            </div>
            <Link to="/matches" className="text-xs text-amber-400 hover:text-amber-300 font-medium transition flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="p-4 space-y-3">
            {matches.length === 0 ? (
              <div className="text-center py-8">
                <TrendingUp className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No matches found yet.</p>
                <p className="text-slate-600 text-xs mt-1">Matches appear when AI finds a found item similar to yours.</p>
              </div>
            ) : (
              matches.slice(0, 4).map((match) => (
                <div key={match.id} className="flex items-center gap-3 p-4 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-amber-500/30 transition group">
                  <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 flex-shrink-0">
                    <GitMerge className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-200 truncate">
                      {match.lost_item?.title || `Lost #${match.lost_item_id}`}
                    </p>
                    <p className="text-xs text-slate-500">Matched with found item</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold text-amber-400">{Math.round((match.similarity_score || 0) * 100)}%</div>
                    <div className="text-xs text-slate-600">confidence</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
