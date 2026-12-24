import React from 'react';
import { ExternalLink, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#1f1f1f] border-t border-gray-800 py-4 px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          {/* Left side - Sched branding */}
          <div className="flex items-center space-x-2">
            <img src="/schedLogoBgR.png" alt="Sched Logo" className="w-8 h-8" />
            <span className="text-white font-medium">Sched</span>
            <span className="text-gray-500 text-sm">© {new Date().getFullYear()}</span>
          </div>

          {/* Center - Tagline */}
          <div className="text-center">
            <div className="text-gray-400 text-sm">
              Streamline your productivity with intelligent task management
            </div>
          </div>

          {/* Right side - Made by Dejorix */}
          <div className="flex items-center space-x-2">
            <span className="text-gray-400 text-sm">Made with</span>
            <Heart className="w-4 h-4 text-red-500 fill-current" />
            <span className="text-gray-400 text-sm">by</span>
            <a
              href="https://api.example.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-1 text-[#5eead4] hover:text-[#4fd1c7] transition-colors font-medium text-sm"
            >
              <span>Dejorix</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};