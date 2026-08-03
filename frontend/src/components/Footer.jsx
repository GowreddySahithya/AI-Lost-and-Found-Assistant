import React from 'react';

/**
 * Main Application Footer Component
 */
export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm text-slate-400">
          &copy; {new Date().getFullYear()} <span className="font-semibold text-slate-200">AI Lost & Found Assistant</span>. All rights reserved.
        </p>
        <p className="text-xs text-slate-400 mt-2">
          Production-Ready Clean Architecture Scaffold &bull; React 19 + FastAPI
        </p>
      </div>
    </footer>
  );
}
