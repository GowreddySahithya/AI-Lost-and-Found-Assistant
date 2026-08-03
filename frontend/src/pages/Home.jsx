import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import HealthBadge from '../components/HealthBadge';
import {
  Sparkles, Search, PackageSearch, GitMerge, Mail, ShieldCheck, Zap,
  Brain, ArrowRight, Star, CheckCircle2
} from 'lucide-react';

const FEATURES = [
  {
    icon: Brain,
    title: 'AI-Powered Matching',
    desc: 'Sentence Transformers + OpenCLIP analyze text and images for semantic similarity — far beyond keyword search.',
    color: 'from-indigo-500 to-purple-500',
    bg: 'bg-indigo-500/10 border-indigo-500/20',
    iconColor: 'text-indigo-400',
  },
  {
    icon: Mail,
    title: 'Instant Notifications',
    desc: 'When a match exceeds our confidence threshold, the owner is automatically emailed with full details and collection info.',
    color: 'from-emerald-500 to-teal-500',
    bg: 'bg-emerald-500/10 border-emerald-500/20',
    iconColor: 'text-emerald-400',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Authentication',
    desc: 'JWT-based authentication protects all your reports and matches. Your data is yours alone.',
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-500/10 border-amber-500/20',
    iconColor: 'text-amber-400',
  },
  {
    icon: Zap,
    title: 'Real-Time Results',
    desc: 'Every new report instantly triggers FAISS vector search across all existing items for immediate match detection.',
    color: 'from-pink-500 to-rose-500',
    bg: 'bg-pink-500/10 border-pink-500/20',
    iconColor: 'text-pink-400',
  },
];

const STEPS = [
  { num: '01', title: 'Report Your Item', desc: 'Fill in details and upload a photo of your lost or found item.', icon: Search, color: 'text-indigo-400' },
  { num: '02', title: 'AI Analyzes & Matches', desc: 'Our AI compares text descriptions and images using semantic embeddings.', icon: Brain, color: 'text-purple-400' },
  { num: '03', title: 'Get Notified', desc: 'Receive an email when a high-confidence match is found with collection info.', icon: Mail, color: 'text-emerald-400' },
  { num: '04', title: 'Reunite!', desc: 'Visit the collection point, verify ownership, and recover your item.', icon: CheckCircle2, color: 'text-amber-400' },
];

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="space-y-20">
      {/* ── Hero Section ─────────────────────────────────────── */}
      <section className="relative text-center py-16 px-4 rounded-3xl glass-panel border border-slate-800/80 overflow-hidden shadow-2xl">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-950/20 via-transparent to-purple-950/20 pointer-events-none" />

        <div className="relative z-10 max-w-4xl mx-auto space-y-7">
          <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>AI-Powered Lost &amp; Found</span>
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.05]">
            Reunite People
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              with Their Items
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Our AI analyzes both text descriptions and uploaded images to automatically match lost items with found reports — and notifies owners instantly.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/report-lost"
                  id="hero-report-lost"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
                >
                  <Search className="w-4 h-4" /> Report Lost Item
                </Link>
                <Link
                  to="/report-found"
                  id="hero-report-found"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm transition-all hover:scale-105"
                >
                  <PackageSearch className="w-4 h-4" /> Report Found Item
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/register"
                  id="hero-register"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-lg shadow-indigo-500/30 transition-all hover:scale-105"
                >
                  <Sparkles className="w-4 h-4" /> Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/items"
                  id="hero-browse"
                  className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm transition-all hover:scale-105"
                >
                  <PackageSearch className="w-4 h-4" /> Browse Items
                </Link>
              </>
            )}
          </div>

          {/* Live API Badge */}
          <div className="flex justify-center pt-2">
            <HealthBadge compact />
          </div>
        </div>
      </section>

      {/* ── Stats Bar ────────────────────────────────────────── */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { val: '55%+', label: 'Match Confidence Threshold' },
          { val: '2× Faster', label: 'Recovery vs Manual Search' },
          { val: '100%', label: 'Automated Notifications' },
          { val: 'FAISS', label: 'Vector Similarity Engine' },
        ].map(({ val, label }) => (
          <div key={label} className="glass-card rounded-2xl border border-slate-800 p-5 text-center">
            <div className="text-2xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">{val}</div>
            <div className="text-xs text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </section>

      {/* ── Features Grid ─────────────────────────────────────── */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white">Why AI Lost &amp; Found?</h2>
          <p className="text-slate-400 text-sm">Intelligent automation at every step of the recovery process.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc, bg, iconColor }) => (
            <div key={title} className="glass-card rounded-2xl border border-slate-800 p-6 hover:border-slate-700 transition-all duration-200 group">
              <div className={`inline-flex p-3 rounded-xl border ${bg} mb-4`}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <h3 className="text-base font-bold text-slate-100 mb-2 group-hover:text-indigo-300 transition">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────── */}
      <section className="space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-white">How It Works</h2>
          <p className="text-slate-400 text-sm">From report to recovery in four simple steps.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map(({ num, title, desc, icon: Icon, color }, idx) => (
            <div key={num} className="relative glass-card rounded-2xl border border-slate-800 p-6 hover:border-slate-700 transition group">
              {idx < STEPS.length - 1 && (
                <div className="hidden lg:block absolute top-8 right-0 translate-x-1/2 z-10">
                  <ArrowRight className="w-4 h-4 text-slate-700" />
                </div>
              )}
              <div className="text-3xl font-black text-slate-800 mb-3">{num}</div>
              <div className={`inline-flex p-2.5 rounded-xl bg-slate-800 border border-slate-700 mb-3`}>
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <h3 className="text-sm font-bold text-slate-100 mb-1.5 group-hover:text-indigo-300 transition">{title}</h3>
              <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ────────────────────────────────────────────────── */}
      {!isAuthenticated && (
        <section className="relative py-14 px-6 rounded-3xl overflow-hidden text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-purple-900/30 to-pink-900/20 rounded-3xl border border-indigo-500/20" />
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="relative z-10 space-y-5 max-w-xl mx-auto">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-xl shadow-indigo-500/30 mb-2">
              <Star className="w-7 h-7 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-white">Ready to Recover Your Items?</h2>
            <p className="text-slate-400 text-sm">Join now and let AI do the searching while you focus on what matters.</p>
            <Link
              to="/register"
              id="cta-register"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-500/30 transition-all hover:scale-105"
            >
              <Sparkles className="w-4 h-4" /> Create Free Account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
