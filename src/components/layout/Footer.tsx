import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="relative z-10 border-t border-white/12 bg-black px-5 py-6 text-xs text-[#9a9a9a] sm:px-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold tracking-tight text-white">
            GameVerse<span className="font-normal text-[#9a9a9a]">X</span>
          </span>
          <span className="text-white/25">·</span>
          <span>Unified Gaming Platform</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <Link to="/discovery" className="transition hover:text-white">
            Discovery
          </Link>
          <Link to="/guides" className="transition hover:text-white">
            Guides
          </Link>
          <Link to="/plugins" className="transition hover:text-white">
            Plugins
          </Link>
          <Link to="/news-hub" className="transition hover:text-white">
            News Hub
          </Link>
          <Link to="/download" className="transition hover:text-white">
            Download
          </Link>
        </div>
      </div>
    </footer>
  );
};
