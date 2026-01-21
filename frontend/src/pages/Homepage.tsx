import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
import CTA from "@/components/CTA";
import Features from "@/components/Features";

const Homepage = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navigation />
      <main className="flex-1">
        <Hero />
        <Features />
        <CTA />
      </main>
    </div>
  );
};

export default Homepage;