import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, Globe, User, LogOut, ChevronRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { language, toggleLanguage, currency, toggleCurrency, t } = useLanguage();
  const { user, logout } = useAuth();
  const { settings } = useData();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] ${
          scrolled 
            ? 'bg-white/80 backdrop-blur-xl border-b border-gray-100 py-3' 
            : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            {/* Logo Area */}
            <Link to="/" className="flex items-center gap-3 group relative z-50">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-cover shadow-lg shadow-indigo-500/20" />
              ) : (
                <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white font-bold text-xl transition-all duration-300 group-hover:rotate-12 group-hover:scale-110 shadow-lg shadow-slate-900/20">
                  {settings.companyName.charAt(0)}
                </div>
              )}
              <span className={`text-xl font-bold tracking-tight transition-colors ${scrolled || isMenuOpen ? 'text-slate-900' : 'text-slate-900'}`}>
                {settings.companyName}
              </span>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
               {/* Utilities */}
               <div className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all ${scrolled ? 'bg-gray-50 border border-gray-200' : 'bg-white/50 border border-white/50 backdrop-blur-md'}`}>
                  
                  {/* Currency */}
                  <button 
                      onClick={toggleCurrency}
                      className="text-xs font-bold text-slate-600 hover:text-indigo-600 w-8 transition-colors"
                  >
                      {currency === 'USD' ? settings.currency || 'AED' : 'USD'}
                  </button>

                  <div className="w-px h-4 bg-gray-300/50 mx-1"></div>

                  {/* Language */}
                  <button 
                      onClick={toggleLanguage}
                      className="text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors"
                  >
                      {language === 'en' ? 'AR' : 'EN'}
                  </button>
               </div>

               {/* Auth Action */}
               {user ? (
                  <div className="relative group/auth">
                     <Link to="/profile" className="flex items-center gap-3 pl-1 pr-4 py-1.5 bg-white border border-gray-200 rounded-full hover:border-indigo-200 transition-all shadow-sm hover:shadow-md">
                       <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                         {user.name.charAt(0)}
                       </div>
                       <span className="text-sm font-bold text-slate-700 max-w-[100px] truncate">{user.name}</span>
                     </Link>
                     
                     <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden hidden group-hover/auth:block animate-in fade-in slide-in-from-top-2">
                        <div className="p-4 border-b border-gray-50 bg-gray-50/50">
                           <p className="font-bold text-slate-900 truncate">{user.name}</p>
                           <p className="text-xs text-slate-500 truncate">{user.email}</p>
                        </div>
                        <div className="p-2">
                            <Link to="/profile" className="flex items-center justify-between w-full px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 rounded-xl transition-colors">
                                {t('profile_link')}
                                <ChevronRight size={14} />
                            </Link>
                            <button onClick={handleLogout} className="flex items-center justify-between w-full px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors mt-1">
                                {t('sign_out')}
                                <LogOut size={14} /> 
                            </button>
                        </div>
                     </div>
                  </div>
               ) : (
                 <Link 
                   to="/login"
                   className="group relative inline-flex items-center justify-center px-6 py-2.5 text-sm font-bold text-white transition-all duration-200 bg-slate-900 font-pj rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/30"
                 >
                   {t('sign_in')}
                   <div className="absolute -inset-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 opacity-20 blur-lg transition-all duration-200 group-hover:opacity-40" />
                 </Link>
               )}
            </div>

            {/* Mobile Toggle */}
            <div className="md:hidden flex items-center gap-4">
               <button onClick={toggleLanguage} className="text-sm font-bold text-slate-900">
                  {language === 'en' ? 'AR' : 'EN'}
               </button>
                <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-900">
                  {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-40 bg-white/95 backdrop-blur-xl md:hidden animate-in slide-in-from-top-10 fade-in duration-300 pt-32 px-6">
          <div className="flex flex-col space-y-4">
            <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-2xl font-bold text-slate-900">Home</Link>
            <div className="h-px bg-gray-100 w-full my-4"></div>
            
            {!user ? (
                 <Link 
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-center text-lg shadow-xl shadow-slate-200"
                 >
                   {t('sign_in')}
                 </Link>
            ) : (
                <>
                 <Link 
                  to="/profile"
                  onClick={() => setIsMenuOpen(false)}
                  className="w-full py-4 bg-gray-100 text-slate-900 rounded-2xl font-bold text-center text-lg"
                 >
                   {t('profile_link')}
                 </Link>
                 <button 
                  onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                  className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-bold text-center text-lg"
                 >
                   {t('sign_out')}
                 </button>
                </>
            )}
            
            <div className="mt-8 flex justify-center gap-4">
                <button onClick={toggleCurrency} className="px-4 py-2 border rounded-full text-sm font-bold">
                    {currency === 'USD' ? settings.currency || 'AED' : 'USD'}
                </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;