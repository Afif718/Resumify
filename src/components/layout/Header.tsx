import React from 'react';
import { Button } from '../ui/button';
import { FileText, Info, Github, PenTool } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { prefetchStudio } from '../../utils/prefetchStudio';

export const Header: React.FC = () => {
  const location = useLocation();

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-2">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 hover:opacity-80 transition-opacity min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-gradient-primary flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-gradient truncate">Resumify</h1>
              <p className="text-[11px] sm:text-xs text-text-secondary -mt-1 hidden sm:block truncate">
                Professional Resume &amp; CV Studio
              </p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <Button
              asChild
              variant={location.pathname === '/resume-maker' ? 'secondary' : 'ghost'}
              size="sm"
              onMouseEnter={prefetchStudio}
              onTouchStart={prefetchStudio}
            >
              <Link to="/resume-maker" className="flex items-center gap-1.5">
                <PenTool className="w-4 h-4" />
                <span className="hidden sm:inline">Builder</span>
              </Link>
            </Button>

            <Button
              asChild
              variant={location.pathname === '/about' ? 'secondary' : 'ghost'}
              size="sm"
            >
              <Link to="/about" className="flex items-center gap-1.5">
                <Info className="w-4 h-4" />
                <span className="hidden sm:inline">About</span>
              </Link>
            </Button>

            <Button asChild variant="ghost" size="sm">
              <a
                href="https://github.com/Afif718"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5"
              >
                <Github className="w-4 h-4" />
                <span className="hidden sm:inline">GitHub</span>
              </a>
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
};
