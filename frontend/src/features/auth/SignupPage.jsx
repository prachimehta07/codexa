import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, UserPlus, ArrowRight, ShieldCheck, XCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import GlassCard from "../../components/ui/GlassCard.jsx";
import Button from "../../components/ui/Button.jsx";
import useAuthStore from "../../store/authStore.js";
import { cn } from "../../utils/format.js";

const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const signup = useAuthStore((s) => s.signup);

  // Password validation state
  const [reqs, setReqs] = useState({
    length: false,
    upper: false,
    lower: false,
    number: false,
    special: false
  });

  useEffect(() => {
    setReqs({
      length: password.length >= 8,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    });
  }, [password]);

  const isValid = Object.values(reqs).every(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) {
      setError('Please secure your password matching all requirements.');
      return;
    }

    setError('');
    setIsLoading(true);
    
    try {
      await signup(name, email, password);
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const Requirement = ({ label, met }) => (
    <div className={cn("text-xs flex items-center gap-1.5 transition-colors duration-300", met ? "text-green-400" : "text-gray-500")}>
      {met ? <CheckCircle2 size={12} /> : <div className="w-3 h-3 rounded-full border border-gray-500" />}
      {label}
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center pt-24 pb-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute top-1/4 -right-64 w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 -left-64 w-[500px] h-[500px] bg-pink-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-block mb-6">
            <img
              src="/assets/logo-full.svg"
              alt="Codexa Logo"
              className="h-10 opacity-90 mx-auto"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = "/assets/logo-mark.svg";
              }}
            />
          </Link>
          <h2 className="text-3xl font-bold tracking-tight text-white mb-2">Join Codexa</h2>
          <p className="text-gray-400">Master your performance by starting today</p>
        </div>

        <GlassCard className="border-white/10 p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {error && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm flex items-start gap-2">
                <XCircle size={16} className="mt-0.5 flex-shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                    <User size={18} />
                  </div>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-white/10 rounded-lg bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-colors"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                    <Mail size={18} />
                  </div>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="block w-full pl-10 pr-3 py-2.5 border border-white/10 rounded-lg bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-colors"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5 flex items-center gap-2">
                  Password Strength
                  {isValid && <ShieldCheck size={16} className="text-green-400" />}
                </label>
                <div className="relative mb-3">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500">
                    <Lock size={18} />
                  </div>
                  <input 
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="block w-full pl-10 pr-10 py-2.5 border border-white/10 rounded-lg bg-black/40 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500/50 transition-colors"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-gray-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                
                {/* Validation pills */}
                <div className="grid grid-cols-2 gap-2 bg-black/20 p-3 rounded-lg border border-white/5">
                  <Requirement label="8+ characters" met={reqs.length} />
                  <Requirement label="1 uppercase" met={reqs.upper} />
                  <Requirement label="1 lowercase" met={reqs.lower} />
                  <Requirement label="1 numeric" met={reqs.number} />
                  <Requirement label="1 special char" met={reqs.special} />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              fullWidth 
              size="lg" 
              disabled={isLoading || !isValid}
              icon={UserPlus}
            >
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400">
            Already have an account?{' '}
            <Link to="/auth/login" className="text-primary-400 hover:text-primary-300 font-medium inline-flex items-center gap-1">
              Log in <ArrowRight size={14} />
            </Link>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default SignupPage;
