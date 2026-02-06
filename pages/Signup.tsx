
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, ArrowRight, User, Mail, Lock } from 'lucide-react';
import { useData } from '../context/DataContext';

const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { signup } = useAuth();
  const { settings } = useData();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const success = await signup(name, email, password);
    if (success) {
      navigate('/profile');
    } else {
      setError('Failed to create account. Email may be taken or password too weak.');
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left: Visual Content */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0 z-0">
           <img 
            src="https://images.unsplash.com/photo-1503376763036-066120622c74?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80" 
            className="w-full h-full object-cover opacity-60"
            alt="Luxury Car"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
        </div>
        
        <div className="relative z-10 w-full p-20 flex flex-col justify-between h-full">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 font-bold text-xl">
                 {settings.companyName.charAt(0)}
              </div>
              <span className="text-white font-bold text-xl tracking-tight">{settings.companyName}</span>
           </div>

           <div className="max-w-md">
              <h2 className="text-5xl font-bold text-white mb-6 leading-tight">Join the <br/> Elite Club.</h2>
              <p className="text-slate-300 text-lg leading-relaxed">
                 Create your account to unlock exclusive rates, instant booking, and personalized vehicle recommendations.
              </p>
           </div>

           <div className="flex gap-2">
              <div className="h-1 w-2 bg-white/30 rounded-full"></div>
              <div className="h-1 w-12 bg-white rounded-full"></div>
              <div className="h-1 w-2 bg-white/30 rounded-full"></div>
           </div>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md animate-fade-in-up">
           <div className="text-center mb-10">
              <h1 className="text-3xl font-bold text-slate-900 mb-3">Create Account</h1>
              <p className="text-slate-500">Start your journey with {settings.companyName}</p>
           </div>

           {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-2xl border border-red-100 flex items-center justify-center">
               {error}
            </div>
           )}

           <form onSubmit={handleSubmit} className="space-y-5">
              <div className="group">
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Full Name</label>
                 <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20}/>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-100 transition-all outline-none font-medium text-slate-900 placeholder:text-slate-400"
                    />
                 </div>
              </div>

              <div className="group">
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Email Address</label>
                 <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20}/>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-100 transition-all outline-none font-medium text-slate-900 placeholder:text-slate-400"
                    />
                 </div>
              </div>
              
              <div className="group">
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Password</label>
                 <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20}/>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-100 transition-all outline-none font-medium text-slate-900 placeholder:text-slate-400"
                    />
                 </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-lg hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-200 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2 group"
              >
                {isLoading ? <Loader2 className="animate-spin" size={20} /> : (
                   <>
                    Join Now <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform"/>
                   </>
                )}
              </button>
           </form>

           <div className="mt-10 pt-6 border-t border-gray-100 text-center">
              <p className="text-slate-500">
                 Already have an account?{' '}
                 <Link to="/login" className="text-slate-900 font-bold hover:text-indigo-600 transition-colors">
                    Sign In
                 </Link>
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
