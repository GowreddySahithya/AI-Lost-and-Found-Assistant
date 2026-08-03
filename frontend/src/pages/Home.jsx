import React from 'react';
import HealthBadge from '../components/HealthBadge';
import { Sparkles, Search, ShieldCheck, Zap, ArrowRight } from 'lucide-react';

/**
 * Home Page Component
 * Landing view demonstrating UI layout, tech stack highlights, and API health connection.
 */
export default function Home() {
  const techStack = [
    { name: 'React 19', category: 'Frontend UI Library', color: 'from-blue-500 to-cyan-400' },
    { name: 'Vite', category: 'Frontend Build Tool', color: 'from-purple-500 to-indigo-500' },
    { name: 'Tailwind CSS', category: 'Styling Engine', color: 'from-cyan-400 to-teal-400' },
    { name: 'React Router DOM', category: 'SPA Client Routing', color: 'from-rose-500 to-red-400' },
    { name: 'Axios & Hook Form', category: 'API & Form Management', color: 'from-amber-400 to-orange-500' },
    { name: 'FastAPI', category: 'Async Python Backend', color: 'from-emerald-400 to-teal-500' },
    { name: 'SQLAlchemy & SQLite', category: 'ORM & Database Storage', color: 'from-indigo-400 to-blue-600' },
    { name: 'Pydantic & JWT Libs', category: 'Validation & Security', color: 'from-pink-500 to-purple-600' },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative text-center py-12 px-4 rounded-3xl glass-panel border border-slate-800/80 overflow-hidden shadow-2xl">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Production-Ready Foundation</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            AI-Powered <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Lost & Found Assistant
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            A clean modular full-stack framework with React 19, Tailwind CSS, FastAPI, and SQLAlchemy. Ready for intelligent visual and text matching implementation.
          </p>
        </div>
      </section>

      {/* Grid Section: System Status & Features */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Live Backend Connection Status */}
        <div className="flex justify-center md:justify-start">
          <HealthBadge />
        </div>

        {/* Core Architecture Features */}
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">Clean Architecture</h2>
              <p className="text-xs text-slate-400">Modular design & separation of concerns</p>
            </div>
          </div>

          <ul className="space-y-2.5 text-sm text-slate-300 pt-2 border-t border-slate-800">
            <li className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <span>Configured CORS Middleware & Environment Loading</span>
            </li>
            <li className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-purple-400 flex-shrink-0" />
              <span>SQLAlchemy SQLite connection with custom session generator</span>
            </li>
            <li className="flex items-center space-x-2">
              <Zap className="w-4 h-4 text-pink-400 flex-shrink-0" />
              <span>Centralized Axios Client & React Router DOM configuration</span>
            </li>
          </ul>
        </div>
      </section>

      {/* Tech Stack Matrix */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-100">Configured Tech Stack</h2>
          <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Scaffold Verified</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {techStack.map((tech) => (
            <div
              key={tech.name}
              className="glass-card p-4 rounded-xl border border-slate-800/80 hover:border-slate-700/80 transition-all duration-200 group"
            >
              <div className={`w-8 h-1 rounded-full bg-gradient-to-r ${tech.color} mb-3`} />
              <h3 className="font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors">
                {tech.name}
              </h3>
              <p className="text-xs text-slate-400 mt-1">{tech.category}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
