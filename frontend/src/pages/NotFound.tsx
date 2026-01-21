import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, ArrowLeft } from "lucide-react";
import Navigation from "@/components/Navigation";


const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-24 pb-12">
        <div className="text-center max-w-2xl mx-auto">
          <div className="glass-golden animate-slide-up">
            {/* Animated 404 */}
            <div className="mb-8">
              <h1 className="text-9xl font-bold gradient-text-golden animate-pulse-glow-golden">404</h1>
            </div>

            <h2 className="text-3xl font-bold mb-4">Page Not Found</h2>
            <p className="text-xl text-muted-foreground mb-8">
              Oops! The page you're looking for doesn't exist. It might have been moved or deleted.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Link to="/">
                <Button variant="golden" size="lg">
                  <Home className="w-5 h-5 mr-2" />
                  Go Home
                </Button>
              </Link>
              <Button variant="glass" size="lg" onClick={() => window.history.back()}>
                <ArrowLeft className="w-5 h-5 mr-2" />
                Go Back
              </Button>
            </div>

            {/* Decorative elements */}
            <div className="mt-12 grid grid-cols-3 gap-4 opacity-50">
              <div className="h-2 rounded-full bg-golden/30 animate-pulse" />
              <div className="h-2 rounded-full bg-golden/20 animate-pulse" style={{ animationDelay: "0.2s" }} />
              <div className="h-2 rounded-full bg-golden/10 animate-pulse" style={{ animationDelay: "0.4s" }} />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotFound;