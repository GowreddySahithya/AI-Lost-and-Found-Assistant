import React, { useEffect, useState } from 'react';
import { itemService } from '../services/itemService';
import { PackageSearch, Search, MapPin, Calendar, Tag, Loader2, AlertCircle, Filter, SlidersHorizontal } from 'lucide-react';

const CATEGORIES = [
  'All', 'Electronics', 'Wallet / Purse', 'Keys', 'Clothing', 'Bags / Backpacks',
  'Books / Stationery', 'Jewellery', 'ID / Documents', 'Glasses / Eyewear',
  'Sports Equipment', 'Umbrella', 'Other'
];

const STATUS_COLORS = {
  active: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
  matched: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  unclaimed: 'bg-slate-500/15 text-slate-400 border-slate-500/25',
  recovered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  claimed: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
};

function ItemCard({ item, type }) {
  const statusClass = STATUS_COLORS[item.status] || STATUS_COLORS.active;
  const dateLabel = type === 'lost' ? 'Lost' : 'Found';
  const dateValue = type === 'lost' ? item.date_lost : item.date_found;

  return (
    <div className="glass-card rounded-2xl border border-slate-800 hover:border-slate-700 transition-all duration-200 overflow-hidden group">
      {/* Image */}
      <div className="h-40 bg-slate-900 flex items-center justify-center overflow-hidden border-b border-slate-800">
        {item.image_url ? (
          <img
            src={`http://localhost:8000${item.image_url}`}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-2">
            {type === 'lost'
              ? <Search className="w-10 h-10 text-slate-700" />
              : <PackageSearch className="w-10 h-10 text-slate-700" />
            }
            <span className="text-xs text-slate-700">No image</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-100 leading-snug group-hover:text-indigo-300 transition">{item.title}</h3>
          <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold border ${statusClass}`}>
            {item.status}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Tag className="w-3 h-3" />
          <span>{item.category}</span>
        </div>

        <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{item.description}</p>

        <div className="pt-2 border-t border-slate-800/60 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{item.location}</span>
          </div>
          {dateValue && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="w-3 h-3 flex-shrink-0" />
              <span>{dateLabel}: {new Date(dateValue).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ItemsGallery() {
  const [lostItems, setLostItems] = useState([]);
  const [foundItems, setFoundItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('lost');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [lost, found] = await Promise.all([
          itemService.getLostItems({ limit: 100 }),
          itemService.getFoundItems({ limit: 100 }),
        ]);
        setLostItems(Array.isArray(lost) ? lost : []);
        setFoundItems(Array.isArray(found) ? found : []);
      } catch (e) {
        setError(e.message || 'Failed to load items.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const items = tab === 'lost' ? lostItems : foundItems;
  const filtered = items.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const q = search.toLowerCase();
    const matchesSearch = !q || item.title.toLowerCase().includes(q) || item.description.toLowerCase().includes(q) || item.location.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="relative py-7 px-6 rounded-3xl glass-panel border border-slate-800/80 overflow-hidden">
        <div className="absolute -top-12 -right-12 w-40 h-40 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-white mb-1 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
              <PackageSearch className="w-5 h-5 text-indigo-400" />
            </div>
            Browse Items
          </h1>
          <p className="text-slate-400 text-sm ml-14">Search through all reported lost and found items.</p>
        </div>
      </section>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Tab Toggle */}
        <div className="flex rounded-xl bg-slate-900 border border-slate-800 p-1 flex-shrink-0">
          <button
            id="tab-lost"
            onClick={() => setTab('lost')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'lost' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            <Search className="w-4 h-4" />
            Lost Items
            <span className="text-xs opacity-70">({lostItems.length})</span>
          </button>
          <button
            id="tab-found"
            onClick={() => setTab('found')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'found' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
          >
            <PackageSearch className="w-4 h-4" />
            Found Items
            <span className="text-xs opacity-70">({foundItems.length})</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            id="gallery-search"
            type="text"
            placeholder="Search by name, description or location…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/60 focus:border-indigo-500/60 transition"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <select
            id="gallery-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/60 transition appearance-none cursor-pointer"
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Results Count */}
      {!loading && (
        <p className="text-xs text-slate-500">
          Showing <span className="text-slate-300 font-semibold">{filtered.length}</span> {tab} items
          {category !== 'All' && <> in <span className="text-indigo-300">{category}</span></>}
          {search && <> matching "<span className="text-indigo-300">{search}</span>"</>}
        </p>
      )}

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="w-8 h-8 text-indigo-400 animate-spin" />
            <p className="text-slate-400 text-sm">Loading items…</p>
          </div>
        </div>
      ) : error ? (
        <div className="flex items-center gap-3 p-5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <Filter className="w-10 h-10 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No items match your filters.</p>
          <button onClick={() => { setCategory('All'); setSearch(''); }} className="mt-3 text-sm text-indigo-400 hover:text-indigo-300 transition">
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((item) => (
            <ItemCard key={item.id} item={item} type={tab} />
          ))}
        </div>
      )}
    </div>
  );
}
