
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, Phone, Sparkles, X, Car as CarIcon, Gauge, CalendarRange, ChevronDown, Zap, Shield, Star, Award, CheckCircle, ArrowRight, MousePointerClick, Calendar, Key, Check } from 'lucide-react';
import CarCard from '../components/CarCard';
import AIChat from '../components/AIChat';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';

// Icon Mapping helper
const IconMap: Record<string, any> = {
  ShieldCheck, Phone, Sparkles, Zap, Shield, Star, Award, CheckCircle, MousePointerClick, Calendar, Key, Check
};

const HomePage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedType, setSelectedType] = useState('All');
  const [selectedYear, setSelectedYear] = useState<string | number>('All');
  const [aiRecommendations, setAiRecommendations] = useState<string[]>([]);
  const navigate = useNavigate();
  const { t, language } = useLanguage();
  const { cars, settings } = useData();

  const handleAIRecommendation = (ids: string[]) => {
    setAiRecommendations(ids);
    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Derive unique filters from dynamic data
  const brands = ['All', ...Array.from(new Set(cars.map(c => language === 'ar' ? c.brand_ar || c.brand : c.brand))).sort()];
  const types = ['All', ...Array.from(new Set(cars.map(c => language === 'ar' ? c.type_ar || c.type : c.type))).sort()];
  const years = ['All', ...Array.from(new Set(cars.map(c => c.year))).sort((a, b) => Number(b) - Number(a))];

  // Filter Logic
  const filteredCars = cars.filter(car => {
    const carBrand = language === 'ar' ? car.brand_ar || car.brand : car.brand;
    const carType = language === 'ar' ? car.type_ar || car.type : car.type;
    const carName = language === 'ar' ? car.name_ar || car.name : car.name;

    const matchBrand = selectedBrand === 'All' || carBrand === selectedBrand;
    const matchType = selectedType === 'All' || carType === selectedType;
    const matchYear = selectedYear === 'All' || car.year === selectedYear;
    const searchLower = searchQuery.toLowerCase();
    const matchSearch = carName.toLowerCase().includes(searchLower) || 
                        carBrand.toLowerCase().includes(searchLower);
    return matchBrand && matchType && matchYear && matchSearch;
  });

  // Sorting: AI recommendations first
  const sortedCars = [...filteredCars].sort((a, b) => {
    const aRec = aiRecommendations.includes(a.id);
    const bRec = aiRecommendations.includes(b.id);
    if (aRec && !bRec) return -1;
    if (!aRec && bRec) return 1;
    return 0;
  });

  const resetFilters = () => {
    setSelectedBrand('All');
    setSelectedType('All');
    setSelectedYear('All');
    setSearchQuery('');
  };

  const activeFiltersCount = [selectedBrand, selectedType, selectedYear].filter(v => v !== 'All').length + (searchQuery ? 1 : 0);

  // Dynamic Content Strings
  const heroBadge = language === 'ar' ? settings.heroBadge_ar : settings.heroBadge;
  const heroTitle1 = language === 'ar' ? settings.heroTitle1_ar : settings.heroTitle1;
  const heroTitle2 = language === 'ar' ? settings.heroTitle2_ar : settings.heroTitle2;
  const heroSubtitle = language === 'ar' ? settings.heroSubtitle_ar : settings.heroSubtitle;

  return (
    <>
      <AIChat onRecommend={handleAIRecommendation} />
      
      {/* Modern Split Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col pt-24 pb-12 overflow-hidden bg-gradient-to-br from-gray-50 to-white">
        
        {/* Background Decor */}
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-indigo-50/50 rounded-full blur-3xl opacity-60 pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-50/50 rounded-full blur-3xl opacity-40 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full flex-grow flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            
            {/* Left Content */}
            <div className="lg:w-1/2 text-center lg:text-start animate-fade-in-up">
                {heroBadge && (
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/50 text-indigo-700 text-xs font-bold mb-6 shadow-sm hover:shadow-md transition-all cursor-default">
                        <Sparkles size={14} className="animate-pulse" />
                        <span className="tracking-wide uppercase">{heroBadge}</span>
                    </div>
                )}
                
                <h1 className="text-5xl lg:text-7xl font-extrabold text-slate-900 mb-6 tracking-tight leading-[1.1]">
                    {heroTitle1}{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">
                        {heroTitle2}
                    </span>
                </h1>
                
                <p className="text-lg text-slate-500 mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0">
                    {heroSubtitle}
                </p>

                {/* Hero Search Bar */}
                <div className="max-w-md mx-auto lg:mx-0 bg-white p-2 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-gray-100 flex items-center focus-within:ring-4 focus-within:ring-indigo-100 transition-all duration-300 transform hover:-translate-y-1">
                    <div className="ps-5 text-indigo-500">
                        <Search size={22} />
                    </div>
                    <input 
                        type="text" 
                        placeholder={t('search_placeholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="flex-1 px-4 py-3 bg-transparent border-none outline-none text-slate-900 placeholder:text-slate-400 font-medium text-lg w-full"
                    />
                    <button 
                        onClick={() => document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' })}
                        className="bg-slate-900 text-white w-12 h-12 rounded-full flex items-center justify-center font-bold hover:bg-indigo-600 transition-all duration-300 shadow-lg hover:shadow-indigo-200"
                    >
                        {language === 'ar' ? <ArrowRight size={20} className="rotate-180"/> : <ArrowRight size={20}/>}
                    </button>
                </div>
            </div>

            {/* Right Image */}
            <div className="lg:w-1/2 relative animate-fade-in-up delay-200 w-full">
                 <div className="relative aspect-[4/3] w-full">
                     {/* Decorative circle behind car */}
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-gradient-to-tr from-indigo-100/30 to-white rounded-full blur-3xl -z-10"></div>
                     
                     <img 
                        src={settings.heroImageUrl} 
                        alt="Hero Vehicle" 
                        className="w-full h-full object-cover rounded-[3rem] shadow-2xl shadow-indigo-200/50 transform lg:rotate-2 hover:rotate-0 transition-transform duration-700"
                     />
                     
                     {/* Floating Badge */}
                     <div className="absolute -bottom-6 -left-6 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 animate-float">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-green-100 text-green-600 rounded-xl">
                                <ShieldCheck size={24} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 font-bold uppercase">Trusted By</p>
                                <p className="text-xl font-bold text-slate-900">1000+ Clients</p>
                            </div>
                        </div>
                     </div>
                 </div>
            </div>
        </div>

        {/* Stats Strip */}
        {settings.showStats && settings.stats.length > 0 && (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 w-full animate-fade-in-up delay-300">
                <div className="bg-white/60 backdrop-blur-lg border border-white/50 rounded-2xl p-6 shadow-lg flex flex-wrap justify-around items-center gap-8">
                    {settings.stats.map((stat, idx) => (
                        <div key={idx} className="flex flex-col items-center text-center">
                            <span className="text-3xl font-extrabold text-slate-900">{stat.value}</span>
                            <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">{language === 'ar' ? stat.label_ar : stat.label}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}
      </section>

      {/* "How It Works" Section */}
      {settings.showProcess && settings.processSteps.length > 0 && (
          <section className="py-20 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="text-center mb-16 animate-fade-in-up">
                      <h2 className="text-3xl font-bold text-slate-900 mb-4">{language === 'ar' ? settings.processTitle_ar : settings.processTitle}</h2>
                      <div className="h-1 w-20 bg-indigo-600 mx-auto rounded-full"></div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      {settings.processSteps.map((step, idx) => {
                          const Icon = IconMap[step.icon] || CheckCircle;
                          return (
                              <div key={step.id} className="relative flex flex-col items-center text-center group animate-fade-in-up" style={{ animationDelay: `${idx * 150}ms` }}>
                                  <div className="w-20 h-20 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-colors duration-500 shadow-md group-hover:shadow-indigo-200">
                                      <Icon size={32} className="text-indigo-600 group-hover:text-white transition-colors duration-500" />
                                  </div>
                                  <h3 className="text-xl font-bold text-slate-900 mb-3">{language === 'ar' ? step.title_ar : step.title}</h3>
                                  <p className="text-slate-500 leading-relaxed max-w-xs">{language === 'ar' ? step.description_ar : step.description}</p>
                                  
                                  {/* Connector Line (Desktop) */}
                                  {idx < settings.processSteps.length - 1 && (
                                      <div className="hidden md:block absolute top-10 left-1/2 w-full h-0.5 bg-gray-100 -z-10 translate-x-[40%]"></div>
                                  )}
                              </div>
                          );
                      })}
                  </div>
              </div>
          </section>
      )}

      {/* Fleet Section */}
      <section id="fleet" className="py-24 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header */}
          <div className="mb-10 flex flex-col md:flex-row justify-between items-end gap-4 animate-fade-in-up">
             <div>
                <h2 className="text-3xl font-bold text-slate-900">{t('collection_title')}</h2>
                 <p className="text-slate-500 mt-2">{t('collection_subtitle')}</p>
             </div>
             
             {activeFiltersCount > 0 && (
                 <button 
                     onClick={resetFilters}
                     className="text-sm font-bold text-red-500 hover:bg-red-50 px-4 py-2 rounded-full transition-colors flex items-center gap-2"
                 >
                     <X size={14} />
                     {t('clear_filters')} ({activeFiltersCount})
                 </button>
             )}
          </div>

          {/* User-Friendly Filter Bar */}
          <div className="mb-12 bg-white/80 backdrop-blur-xl p-4 rounded-3xl shadow-xl shadow-gray-200/50 border border-white/50 flex flex-col lg:flex-row items-center gap-4 animate-fade-in-up delay-100 lg:sticky lg:top-24 z-30 transition-all duration-300">
              
              {/* Search Field */}
              <div className="relative w-full lg:flex-1">
                  <Search className="absolute start-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                      type="text" 
                      placeholder={t('search_placeholder_short')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full ps-11 pe-4 py-3 bg-gray-50/50 border border-transparent hover:border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl outline-none transition-all font-medium text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-50"
                  />
              </div>

              <div className="h-8 w-px bg-gray-200 hidden lg:block"></div>

              {/* Dropdowns */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full lg:w-auto">
                  {/* Brand */}
                  <div className="relative group">
                      <select
                          value={selectedBrand}
                          onChange={(e) => setSelectedBrand(e.target.value)}
                          className="w-full ps-4 pe-10 py-3 bg-gray-50/50 border border-transparent hover:border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl appearance-none cursor-pointer outline-none font-bold text-sm text-slate-700 focus:text-slate-900 transition-all truncate focus:ring-4 focus:ring-indigo-50"
                      >
                          {brands.map(b => <option key={b} value={b}>{b === 'All' ? t('filter_all_makes') : b}</option>)}
                      </select>
                       <div className="absolute inset-y-0 end-3 flex items-center pointer-events-none text-slate-400">
                          <ChevronDown size={16} />
                      </div>
                  </div>

                  {/* Type */}
                  <div className="relative group">
                      <select
                          value={selectedType}
                          onChange={(e) => setSelectedType(e.target.value)}
                          className="w-full ps-4 pe-10 py-3 bg-gray-50/50 border border-transparent hover:border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl appearance-none cursor-pointer outline-none font-bold text-sm text-slate-700 focus:text-slate-900 transition-all truncate focus:ring-4 focus:ring-indigo-50"
                      >
                          {types.map(typeItem => <option key={typeItem} value={typeItem}>{typeItem === 'All' ? t('filter_all_types') : typeItem}</option>)}
                      </select>
                      <div className="absolute inset-y-0 end-3 flex items-center pointer-events-none text-slate-400">
                          <ChevronDown size={16} />
                      </div>
                  </div>

                  {/* Year */}
                  <div className="relative group">
                      <select
                          value={selectedYear}
                          onChange={(e) => setSelectedYear(e.target.value === 'All' ? 'All' : Number(e.target.value))}
                          className="w-full ps-4 pe-10 py-3 bg-gray-50/50 border border-transparent hover:border-gray-200 focus:bg-white focus:border-indigo-500 rounded-xl appearance-none cursor-pointer outline-none font-bold text-sm text-slate-700 focus:text-slate-900 transition-all truncate focus:ring-4 focus:ring-indigo-50"
                      >
                          {years.map(y => <option key={y} value={y}>{y === 'All' ? t('filter_all_years') : y}</option>)}
                      </select>
                      <div className="absolute inset-y-0 end-3 flex items-center pointer-events-none text-slate-400">
                          <ChevronDown size={16} />
                      </div>
                  </div>
              </div>
          </div>

          {/* Cars Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {sortedCars.length > 0 ? (
                sortedCars.map((car, idx) => (
                <div key={car.id} style={{ animationDelay: `${idx * 100}ms` }} className="animate-fade-in-up">
                    <CarCard 
                        car={car} 
                        onSelect={(c) => navigate(`/car/${c.id}`)}
                        isRecommended={aiRecommendations.includes(car.id)}
                    />
                </div>
                ))
            ) : (
                <div className="col-span-full py-20 text-center animate-fade-in-up">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                        <Search size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900">{t('no_cars')}</h3>
                    <p className="text-slate-500 mt-2">{t('no_cars_sub')}</p>
                    <button 
                        onClick={resetFilters}
                        className="mt-6 text-indigo-600 font-bold hover:underline hover:text-indigo-700 transition-colors"
                    >
                        {t('reset_filters')}
                    </button>
                </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust Section - Reimagined with Dark Aesthetic */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
           <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[100px]"></div>
           <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-[100px]"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20 animate-fade-in-up">
             <h2 className="text-4xl font-bold text-white mb-6">{language === 'ar' ? settings.trustTitle_ar : settings.trustTitle}</h2>
             <div className="w-24 h-1.5 bg-indigo-500 mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {settings.trustFeatures.map((feature, idx) => {
              const Icon = IconMap[feature.icon] || ShieldCheck;
              const title = language === 'ar' ? feature.title_ar : feature.title;
              const desc = language === 'ar' ? feature.description_ar : feature.description;

              return (
                <div key={feature.id} style={{ animationDelay: `${idx * 150}ms` }} className="animate-fade-in-up group relative p-8 rounded-[2.5rem] bg-slate-800/50 backdrop-blur-sm border border-slate-700 hover:bg-slate-800 transition-all duration-500 hover:-translate-y-2">
                  <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  
                  <div className="relative z-10">
                      <div className="w-16 h-16 bg-slate-700/50 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-indigo-600 group-hover:scale-110 transition-all duration-500 shadow-lg shadow-black/20 group-hover:shadow-indigo-500/30">
                        <Icon size={32} className="text-indigo-400 group-hover:text-white transition-colors duration-500" />
                      </div>
                      <h3 className="text-2xl font-bold mb-4 text-white">{title}</h3>
                      <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">{desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
