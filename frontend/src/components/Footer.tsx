import { Droplet, Github, Twitter, Linkedin, Mail } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-golden/20 py-12 px-4 sm:px-6 lg:px-8">
      <div className="container mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-golden/10 flex items-center justify-center">
                <Droplet className="w-6 h-6 text-golden" />
              </div>
              <span className="text-xl font-bold gradient-text-golden">LiteBite</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Empowering healthier choices through intelligent oil consumption tracking and personalized recommendations.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/features" className="hover:text-golden transition-colors">Features</Link></li>
              <li><Link to="/pricing" className="hover:text-golden transition-colors">Pricing</Link></li>
              <li><Link to="/integrations" className="hover:text-golden transition-colors">Integrations</Link></li>
              <li><Link to="/changelog" className="hover:text-golden transition-colors">Changelog</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/about" className="hover:text-golden transition-colors">About Us</Link></li>
              <li><Link to="/careers" className="hover:text-golden transition-colors">Careers</Link></li>
              <li><Link to="/blog" className="hover:text-golden transition-colors">Blog</Link></li>
              <li><Link to="/contact" className="hover:text-golden transition-colors">Contact</Link></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/privacy" className="hover:text-golden transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-golden transition-colors">Terms of Service</Link></li>
              <li><Link to="/security" className="hover:text-golden transition-colors">Security</Link></li>
              <li><Link to="/compliance" className="hover:text-golden transition-colors">Compliance</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-golden/20 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            © {currentYear} LiteBite. All rights reserved.
          </p>

          {/* Social links */}
          <div className="flex items-center gap-4">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-lg glass-golden flex items-center justify-center hover:bg-golden/10 hover:text-golden transition-all"
            >
              <Twitter className="w-5 h-5" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-lg glass-golden flex items-center justify-center hover:bg-golden/10 hover:text-golden transition-all"
            >
              <Github className="w-5 h-5" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-lg glass-golden flex items-center justify-center hover:bg-golden/10 hover:text-golden transition-all"
            >
              <Linkedin className="w-5 h-5" />
            </a>
            <a
              href="mailto:contact@litebite.com"
              className="w-10 h-10 rounded-lg glass-golden flex items-center justify-center hover:bg-golden/10 hover:text-golden transition-all"
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;