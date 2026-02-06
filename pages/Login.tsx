
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, ArrowRight, Mail, Lock } from 'lucide-react';
import { useData } from '../context/DataContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { settings } = useData();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Check for Admin Credentials (Legacy/Backdoor)
    if ((email === 'admin' || email === 'admin@qcars.com') && password === 'admin123') {
       await new Promise(resolve => setTimeout(resolve, 800));
       sessionStorage.setItem('q_cars_admin', 'true');
       setIsLoading(false);
       navigate('/admin');
       return;
    }

    // Supabase User Login
    const success = await login(email, password);
    if (success) {
      navigate('/profile');
    } else {
      setError('Invalid credentials. Please try again.');
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-white">
      {/* Left: Visual Content */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0 z-0">
           <img 
            src={settings.authImageUrl || "https://images.unsplash.com/photo-1580274455191-1c62238fa995?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"}
            className="w-full h-full object-cover"
            alt="Luxury Car"
           />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent"></div>
        </div>
        
        <div className="relative z-10 w-full p-20 flex flex-col justify-between h-full">
           <div className="mt-auto"></div> 

           <div className="max-w-md mb-auto mt-auto">
              <h2 className="text-5xl font-bold text-white mb-6 leading-tight">Drive the <br/> Extraordinary.</h2>
              <p className="text-white/90 text-lg leading-relaxed shadow-sm">
                 Access our premium fleet of vehicles. Experience seamless booking and world-class concierge service.
              </p>
           </div>

           <div className="flex gap-2">
              <div className="h-1 w-12 bg-white rounded-full"></div>
              <div className="h-1 w-2 bg-white/40 rounded-full"></div>
              <div className="h-1 w-2 bg-white/40 rounded-full"></div>
           </div>
        </div>
      </div>

      {/* Right: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md animate-fade-in-up">
           <div className="text-center mb-10">
              <h1 className="text-3xl font-bold text-slate-900 mb-3">Welcome Back</h1>
              <p className="text-slate-500">Please enter your details to sign in.</p>
           </div>

           {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-600 text-sm rounded-2xl border border-red-100 flex items-center justify-center">
               {error}
            </div>
           )}

           <form onSubmit={handleSubmit} className="space-y-5">
              <div className="group">
                 <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 ml-1">Email Address</label>
                 <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20}/>
                    <input
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-100 transition-all outline-none font-medium text-slate-900 placeholder:text-slate-400"
                    />
                 </div>
              </div>
              
              <div className="group">
                 <div className="flex justify-between items-center mb-2 ml-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                    <a href="#" className="text-xs font-bold text-indigo-600 hover:text-indigo-700">Forgot Password?</a>
                 </div>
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
                    Sign In <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform"/>
                   </>
                )}
              </button>
           </form>

           <div className="mt-10 pt-6 border-t border-gray-100 text-center">
              <p className="text-slate-500">
                 Don't have an account?{' '}
                 <Link to="/signup" className="text-slate-900 font-bold hover:text-indigo-600 transition-colors">
                    Create free account
                 </Link>
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
