import { Button } from "@/components/ui/button";
import { ArrowRight, Droplet, TrendingDown, Shield } from "lucide-react";
import heroImage from "@/assets/hero-healthy-cooking.jpg";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const navigate = useNavigate();
  
  const handleGetStartedClick = () => {
    // Validate the destination path before navigating
    const targetPath = '/user/dashboard';
    
    // Additional security checks
    if (isSafePath(targetPath)) {
      // Ensure navigation stays within the application
      navigate(targetPath);
    } else {
      console.error('Invalid navigation path detected');
      // Optionally, navigate to a safe default page
      navigate('/');
    }
  };
  
  // Security function to validate paths
  const isSafePath = (path: string): boolean => {
    // Only allow paths that start with / and don't contain .. or protocols
    if (!path.startsWith('/')) return false;
    if (path.includes('..') || path.includes('://') || path.includes(':')) return false;
    return true;
  };
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 sm:px-6 lg:px-8 pt-16">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-golden/10 rounded-full blur-3xl animate-pulse-glow-golden" />
      </div>

      <div className="container mx-auto relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8 animate-slide-up">
            <div className="inline-block">
              <div className="glass-golden px-4 py-2 rounded-full inline-flex items-center gap-2 animate-glow-border-golden">
                <Droplet className="w-4 h-4 text-golden" />
                <span className="text-sm font-medium">Track Your Oil, Transform Your Health</span>
              </div>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight">
              <span className="gradient-text-golden">LiteBite</span>
              <br />
              <span className="text-foreground">Healthier Living Starts Here</span>
            </h1>

            <p className="text-xl text-muted-foreground max-w-xl">
              Monitor your oil consumption, get personalized health recommendations, and join the movement toward cleaner, healthier eating habits.
            </p>

            <div className="flex flex-wrap gap-4">
              <Button 
                variant="hero" 
                size="xl" 
                className="group"
                onClick={handleGetStartedClick}
              >
                Get Started for Free
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>

            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 pt-8">
              {[
                { value: "30%", label: "Oil Reduction" },
                { value: "4.9★", label: "User Rating" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl font-bold text-golden">{stat.value}</div>
                  <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right content - Image with glass effect */}
          <div className="relative animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="glass-card overflow-hidden hover-lift hover-glow-golden">
              <img
                src={heroImage}
                alt="Healthy cooking with fresh vegetables"
                className="w-full h-auto rounded-xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              
              {/* Floating stats cards */}
              <div className="absolute top-4 right-4 glass-card backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-accent" />
                  <div>
                    <div className="text-xs text-muted-foreground">Oil Saved</div>
                    <div className="text-lg font-bold">127ml</div>
                  </div>
                </div>
              </div>

              <div className="absolute bottom-4 left-4 glass-card backdrop-blur-md">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-primary" />
                  <div>
                    <div className="text-xs text-muted-foreground">Health Score</div>
                    <div className="text-lg font-bold">85/100</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;