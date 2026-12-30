import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/8 bg-[#0d0f12] px-4 py-4 text-xs text-gray-500 lg:px-6">
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-300">GameVerseX</span>
          <span>·</span>
          <span>Unified Gaming Platform Foundation</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/discovery" className="hover:text-gray-300 transition">
            Game Discovery
          </Link>
          <Link to="/guides" className="hover:text-gray-300 transition">
            Game Guide Hub
          </Link>
          <Link to="/marketplace" className="hover:text-gray-300 transition">
            Marketplace
          </Link>
          <Link to="/plugins" className="hover:text-gray-300 transition">
            Plugin Store
          </Link>
        </div>
      </div>
    </footer>
  );
};
