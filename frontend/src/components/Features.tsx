import { Droplet, Brain, BarChart3, Globe, Zap, Users, Utensils, Gift, Store, School, Eye, Shield, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import healthDataImage from "@/assets/health-data-viz.jpg";
import appInterfaceImage from "@/assets/app-interface.jpg";

const features = [
  {
    icon: Droplet,
    title: "Oil Consumption Tracking",
    description: "Automatically track and monitor oil usage in your daily meals with precision and ease.",
    color: "golden",
  },
  {
    icon: Brain,
    title: "AI Health Recommendations",
    description: "Get personalized suggestions powered by advanced AI to optimize your nutrition.",
    color: "golden",
  },
  {
    icon: BarChart3,
    title: "Admin Dashboard",
    description: "Comprehensive data visualization and analytics for institutions and policy makers.",
    color: "golden",
  },
  {
    icon: Globe,
    title: "Multilingual Support",
    description: "Access the platform in multiple languages for community-wide adoption.",
    color: "golden",
  },
  {
    icon: Zap,
    title: "Real-time Insights",
    description: "Instant feedback and analytics on your consumption patterns and health metrics.",
    color: "golden",
  },
  {
    icon: Users,
    title: "Community Focus",
    description: "Built for schools, communities, and public health initiatives.",
    color: "golden",
  },
];

const dashboardFeatures = [
  {
    icon: Droplet,
    title: "Consumption Tracking",
    description: "Monitor your daily oil consumption with detailed analytics and trends.",
    path: "/dashboard/consumption"
  },
  {
    icon: Utensils,
    title: "Personalized Diet Plans",
    description: "Customized low-oil nutrition plans based on your health goals.",
    path: "/dashboard/diets"
  },
  {
    icon: Leaf,
    title: "Healthy Recipes",
    description: "Delicious low-oil recipes tailored to your preferences.",
    path: "/dashboard/recipes"
  },
  {
    icon: Gift,
    title: "Rewards System",
    description: "Earn badges and points for maintaining healthy habits.",
    path: "/dashboard/rewards"
  },
  {
    icon: Store,
    title: "Business Collaboration",
    description: "Partnered businesses offering LiteBite-certified options.",
    path: "/dashboard/business"
  },
  {
    icon: School,
    title: "Education Resources",
    description: "Educational materials for schools and communities.",
    path: "/dashboard/education"
  },
  {
    icon: Eye,
    title: "Policy Dashboard",
    description: "Real-time data for policymakers and health officials.",
    path: "/dashboard/policymakers"
  },
  {
    icon: Shield,
    title: "Blockchain Certification",
    description: "Verified food claims using blockchain technology.",
    path: "/dashboard/blockchain"
  }
];

const Features = () => {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 relative" id="features">
      <div className="container mx-auto">
        {/* Section header */}
        <div className="text-center max-w-3xl mx-auto mb-16 animate-slide-up">
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            <span className="gradient-text">Powerful Features</span>
            <br />
            <span className="text-foreground">For Healthier Living</span>
          </h2>
          <p className="text-xl text-muted-foreground">
            Everything you need to track, analyze, and improve your oil consumption habits
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="glass-card hover-lift hover-glow group cursor-pointer animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-14 h-14 rounded-2xl bg-${feature.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-7 h-7 text-${feature.color}`} />
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {/* Dashboard Features */}
        <div className="mb-20">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-6">
              <span className="gradient-text">Comprehensive Dashboard</span>
            </h2>
            <p className="text-xl text-muted-foreground">
              Access all features through our intuitive dashboard after signing in
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {dashboardFeatures.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Link 
                  to={feature.path}
                  key={index}
                  className="glass-card hover-lift group cursor-pointer animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-golden/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-6 h-6 text-golden" />
                  </div>
                  <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Feature showcase with images */}
        <div className="space-y-24">
          {/* Showcase 1 */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 animate-slide-up">
              <div className="inline-block glass-golden px-4 py-2 rounded-full">
                <span className="text-sm font-medium text-golden">Data Visualization</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold">
                Real-Time Health Analytics
              </h3>
              <p className="text-lg text-muted-foreground">
                Track your consumption patterns with beautiful, intuitive dashboards. Our AI-powered analytics provide insights that help you make better dietary choices every day.
              </p>
              <ul className="space-y-3">
                {["Interactive charts and graphs", "Consumption trends analysis", "Health score tracking"].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-golden neon-glow-golden" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="glass-card overflow-hidden hover-lift hover-glow-golden">
              <img
                src={healthDataImage}
                alt="Health data visualization"
                className="w-full h-auto rounded-xl"
              />
            </div>
          </div>

          {/* Showcase 2 */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="glass-card overflow-hidden hover-lift hover-glow-golden order-2 lg:order-1">
              <img
                src={appInterfaceImage}
                alt="App interface"
                className="w-full h-auto rounded-xl"
              />
            </div>
            <div className="space-y-6 animate-slide-up">
              <div className="inline-block glass-golden px-4 py-2 rounded-full">
                <span className="text-sm font-medium text-golden">User Experience</span>
              </div>
              <h3 className="text-3xl sm:text-4xl font-bold">
                Intuitive & Engaging Interface
              </h3>
              <p className="text-lg text-muted-foreground">
                Our thoughtfully designed interface makes tracking your oil consumption effortless and enjoyable, encouraging long-term healthy habits.
              </p>
              <ul className="space-y-3">
                {["Seamless navigation", "Gamified experience", "Personalized insights"].map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-golden neon-glow-golden" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;