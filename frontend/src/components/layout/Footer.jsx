import React from 'react';
import { Github, Mail, Linkedin, Twitter } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="border-t border-white/5 bg-black/60 pt-16 pb-8 relative z-10 w-full mt-auto">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          
          {/* Brand Col */}
          <div className="md:col-span-2">
            <Link to="/" className="inline-block mb-6">
              <img
                src="/assets/logo-full.svg"
                alt="Codexa Logo"
                className="h-8 w-auto opacity-90 hover:opacity-100 transition-opacity"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "/assets/logo-mark.svg";
                }}
              />
            </Link>
            <p className="text-gray-400 text-sm max-w-sm leading-relaxed mb-6">
              The premier platform for engineers who don't just want to solve problems, but want to master performance, algorithmic efficiency, and memory management at scale.
            </p>
            <div className="flex items-center gap-4">
              <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-colors">
                <Github size={20} />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-colors">
                <Twitter size={20} />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-white transition-colors">
                <Linkedin size={20} />
              </a>
              <a href="mailto:hello@codexa.dev" className="text-gray-500 hover:text-white transition-colors">
                <Mail size={20} />
              </a>
            </div>
          </div>

          {/* Links Col 1 */}
          <div>
            <h5 className="text-white font-semibold mb-4 tracking-wide uppercase text-sm">Platform</h5>
            <ul className="space-y-3">
              <li><Link to="/features" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Features</Link></li>
              <li><Link to="/leaderboard" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Global Leaderboard</Link></li>
              <li><Link to="/daily" className="text-gray-400 hover:text-primary-400 text-sm transition-colors">Daily Challenges</Link></li>
            </ul>
          </div>

        </div>

        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-gray-500 text-xs mb-4 md:mb-0">
            &copy; {new Date().getFullYear()} Codexa. All rights reserved.
          </p>
          <div className="flex gap-6 text-xs text-gray-500">
            <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
