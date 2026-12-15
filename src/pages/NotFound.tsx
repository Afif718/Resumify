import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Button } from '../components/ui/button';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    document.title = 'Page Not Found — Resumify';
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary mb-2">
            404 Error
          </p>
          <h1 className="text-4xl font-bold mb-3">Page Not Found</h1>
          <p className="text-text-secondary mb-6">
            The page you are looking for doesn&apos;t exist or has been moved.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/resume-maker" className="gap-2">
                Open Resume Builder
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/" className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Home
              </Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
