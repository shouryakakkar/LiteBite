import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";

const CTA = () => {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 relative">
      <div className="container mx-auto">
        <div className="glass-golden relative overflow-hidden animate-slide-up">
          {/* Background effects */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-96 h-96 bg-golden/20 rounded-full blur-3xl animate-pulse-glow-golden" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-golden/10 rounded-full blur-3xl animate-pulse-glow-golden" style={{ animationDelay: "1.5s" }} />
          </div>

          <div className="relative z-10 text-center max-w-3xl mx-auto py-16 px-4">
            <div className="inline-flex items-center gap-2 glass-golden px-4 py-2 rounded-full mb-6">
              <Sparkles className="w-4 h-4 text-golden" />
              <span className="text-sm font-medium">Join the Movement</span>
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Ready to Transform
              <br />
              <span className="gradient-text-golden">Your Health Journey?</span>
            </h2>

            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join thousands of users who are already making healthier choices. Start tracking your oil consumption today and see the difference.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button variant="hero" size="xl" className="group">
                Get Started Now
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button variant="glass" size="xl">
                Schedule Demo
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-golden neon-glow-golden" />
                <span></span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-golden neon-glow-golden" />
                <span></span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-golden neon-glow-golden" />
                <span></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;