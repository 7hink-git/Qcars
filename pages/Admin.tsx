
import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useData } from '../context/DataContext';
import { Car, TrustFeature, ProcessStep, StatItem } from '../types';
import { 
  LayoutDashboard, Car as CarIcon, LogOut, 
  Lock, Plus, Edit2, Trash2, Save, X, Settings, Upload, Tag, Briefcase,
  AlertCircle, CheckCircle2, XCircle, LayoutTemplate, Type, MousePointerClick, 
  Globe, Shield, Zap, Star, Phone, Award, Sparkles, Image as ImageIcon, Check, Eye, Calendar, Key, List, ArrowLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CAR_COLORS } from '../constants';

// Initial Empty States
const EMPTY_CAR: Car = {
  id: '',
  name: '',
  brand: '',
  year: 2024,
  type: 'Sedan',
  pricePerDay: 0,
  image: '',
  gallery: [],
  seats: 4,
  transmission: 'Automatic',
  fuel: 'Petrol',
  features: [],
  extraConditions: [],
  description: '',
  rating: 5,
  highlight: '',
  color: 'Alpine White',
  colorHex: '#F8FAFC',
  isAvailable: true,
  weeklyDiscount: 10,
  monthlyDiscount: 25,
  specs: { engine: '', horsepower: 0, acceleration: '', topSpeed: '' },
  rentalTerms: { mileageLimit: '', deposit: 0, insurance: 'Standard' }
};

const AVAILABLE_ICONS = [
  { value: 'Shield', label: 'Shield' },
  { value: 'Zap', label: 'Lightning' },
  { value: 'Star', label: 'Star' },
  { value: 'Phone', label: 'Phone' },
  { value: 'Award', label: 'Award' },
  { value: 'Sparkles', label: 'Sparkles' },
  { value: 'CheckCircle', label: 'Check' },
  { value: 'MousePointerClick', label: 'Click' },
  { value: 'Calendar', label: 'Calendar' },
  { value: 'Key', label: 'Key' },
];

// --- Helper Component: Image Upload Field ---
const ImageUploadField = ({ label, value, onChange, className }: { label: string, value: string, onChange: (val: string) => void, className?: string }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">{label}</label>
      <div className="flex items-start gap-4 p-4 bg-white border border-gray-200 rounded-2xl hover:border-indigo-300 transition-colors shadow-sm">
        <div className="relative group w-24 h-24 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 shrink-0 flex items-center justify-center">
            {value ? (
              <>
                <img src={value} alt="Preview" className="w-full h-full object-cover" />
                <button 
                  type="button"
                  onClick={() => onChange('')}
                  className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                  title="Remove Image"
                >
                  <Trash2 size={20} />
                </button>
              </>
            ) : (
              <ImageIcon size={24} className="text-gray-300" />
            )}
        </div>
        
        <div className="flex-1 flex flex-col justify-center min-h-[6rem]">
           <div className="flex items-center gap-3">
             <button 
               type="button"
               onClick={() => fileInputRef.current?.click()}
               className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-indigo-600 transition-colors shadow-sm"
             >
               <Upload size={16} />
               <span>Upload</span>
             </button>
             <span className="text-xs text-slate-400 font-medium hidden sm:inline-block">Supports JPG, PNG</span>
           </div>
           <input 
             ref={fileInputRef}
             type="file" 
             accept="image/*" 
             onChange={handleFileChange} 
             className="hidden" 
           />
        </div>
      </div>
    </div>
  );
};

const AdminPage = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'fleet' | 'bookings' | 'settings'>('dashboard');
  
  // Context Data
  const { 
    cars, bookings, settings,
    addCar, updateCar, deleteCar,
    updateSettings,
    refreshBookings 
  } = useData();
  
  const { formatPrice } = useLanguage();
  const navigate = useNavigate();

  // Local Editor States
  const [isEditingCar, setIsEditingCar] = useState(false);
  const [currentCar, setCurrentCar] = useState<Car>(EMPTY_CAR);
  const [localSettings, setLocalSettings] = useState(settings);

  // Inputs for Dynamic Arrays
  const [featureInput, setFeatureInput] = useState('');
  const galleryInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const session = sessionStorage.getItem('q_cars_admin');
    if (session) setIsAuthenticated(true);
    refreshBookings();
  }, []);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  // Auth Handlers
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin123') {
      setIsAuthenticated(true);
      sessionStorage.setItem('q_cars_admin', 'true');
    } else {
      alert('Invalid credentials.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('q_cars_admin');
    navigate('/');
  };

  // --- Gallery Logic ---
  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newImages: string[] = [];
      let processedCount = 0;

      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          newImages.push(base64String);
          processedCount++;
          
          if (processedCount === files.length) {
            setCurrentCar(prev => ({
              ...prev,
              gallery: [...(prev.gallery || []), ...newImages]
            }));
            
            // If no main image exists, set the first uploaded one as main
            if (!currentCar.image) {
               setCurrentCar(prev => ({ ...prev, image: newImages[0] }));
            }
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeGalleryImage = (img: string) => {
    const newGallery = (currentCar.gallery || []).filter(i => i !== img);
    setCurrentCar(prev => ({ ...prev, gallery: newGallery }));
    
    // If we deleted the main image, reset main image to the first available in gallery or empty
    if (currentCar.image === img) {
       setCurrentCar(prev => ({ ...prev, image: newGallery.length > 0 ? newGallery[0] : '' }));
    }
  };

  const setAsCoverImage = (img: string) => {
    setCurrentCar(prev => ({ ...prev, image: img }));
  };

  // Fleet Handlers
  const handleSaveCar = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ensure the gallery contains the main image if it's not there
    let finalGallery = currentCar.gallery || [];
    if (currentCar.image && !finalGallery.includes(currentCar.image)) {
        finalGallery = [currentCar.image, ...finalGallery];
    }

    const carToSave = { 
        ...currentCar,
        gallery: finalGallery
    };

    if (currentCar.id) {
      updateCar(carToSave);
    } else {
      const newCar = { ...carToSave, id: Math.random().toString(36).substr(2, 9) };
      addCar(newCar);
    }
    setIsEditingCar(false);
    setCurrentCar(EMPTY_CAR);
  };
  
  const handleEditCar = (car: Car) => {
    // Ensure gallery is populated
    const gallery = car.gallery && car.gallery.length > 0 ? car.gallery : (car.image ? [car.image] : []);
    
    setCurrentCar({
        ...car,
        gallery: gallery,
        colorHex: car.colorHex || CAR_COLORS[car.color] || '#000000'
    });
    setIsEditingCar(true);
  };

  const handleDeleteCar = (id: string) => {
      if(window.confirm('Are you sure you want to delete this vehicle?')) {
          deleteCar(id);
      }
  }

  // Features Logic
  const addFeature = () => {
    if (!featureInput.trim()) return;
    if (!currentCar.features.includes(featureInput.trim())) {
      setCurrentCar(prev => ({ ...prev, features: [...prev.features, featureInput.trim()] }));
    }
    setFeatureInput('');
  };
  const removeFeature = (feat: string) => setCurrentCar(prev => ({ ...prev, features: prev.features.filter(f => f !== feat) }));

  // CMS Handlers
  const handleSaveSettings = () => {
    updateSettings(localSettings);
    alert('Settings saved.');
  };

  const handleTrustFeatureChange = (index: number, field: keyof TrustFeature, value: string) => {
    const updated = [...localSettings.trustFeatures];
    updated[index] = { ...updated[index], [field]: value };
    setLocalSettings({ ...localSettings, trustFeatures: updated });
  };

  const handleAddTrustFeature = () => {
    setLocalSettings({
      ...localSettings,
      trustFeatures: [
        ...localSettings.trustFeatures,
        { id: Math.random().toString(), icon: 'Shield', title: 'New Feature', title_ar: 'ميزة جديدة', description: 'Description', description_ar: 'الوصف' }
      ]
    });
  };

  const handleDeleteTrustFeature = (index: number) => {
    const updated = localSettings.trustFeatures.filter((_, i) => i !== index);
    setLocalSettings({ ...localSettings, trustFeatures: updated });
  };

  // --- STATS HANDLERS ---
  const handleAddStat = () => {
    setLocalSettings({
        ...localSettings,
        stats: [...localSettings.stats, { id: Math.random().toString(), value: '100+', label: 'Items', label_ar: 'عنصر' }]
    });
  };
  const handleRemoveStat = (idx: number) => {
      const newStats = localSettings.stats.filter((_, i) => i !== idx);
      setLocalSettings({ ...localSettings, stats: newStats });
  };
  const handleStatChange = (idx: number, field: keyof StatItem, value: string) => {
      const newStats = [...localSettings.stats];
      newStats[idx] = { ...newStats[idx], [field]: value };
      setLocalSettings({ ...localSettings, stats: newStats });
  };

  // --- PROCESS STEPS HANDLERS ---
  const handleAddProcess = () => {
      setLocalSettings({
          ...localSettings,
          processSteps: [...localSettings.processSteps, { id: Math.random().toString(), icon: 'Check', title: 'Step', title_ar: 'خطوة', description: 'Details', description_ar: 'تفاصيل' }]
      });
  };
  const handleRemoveProcess = (idx: number) => {
      const newSteps = localSettings.processSteps.filter((_, i) => i !== idx);
      setLocalSettings({ ...localSettings, processSteps: newSteps });
  };
  const handleProcessChange = (idx: number, field: keyof ProcessStep, value: string) => {
      const newSteps = [...localSettings.processSteps];
      newSteps[idx] = { ...newSteps[idx], [field]: value };
      setLocalSettings({ ...localSettings, processSteps: newSteps });
  };

  // --- LOGIN UI ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white p-10 rounded-[2rem] shadow-2xl w-full max-w-md border border-gray-100">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white shadow-xl shadow-slate-200">
              <Lock size={28} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Admin Portal</h1>
            <p className="text-slate-500">Secure access to business controls</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input 
              type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)}
              className="w-full px-5 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-100 outline-none font-medium transition-all"
            />
            <input 
              type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)}
              className="w-full px-5 py-4 bg-gray-50 border border-transparent rounded-2xl focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-100 outline-none font-medium transition-all"
            />
            <button className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-200 transition-all">Access Dashboard</button>
          </form>
        </div>
      </div>
    );
  }

  // --- MAIN ADMIN UI ---
  return (
    <div className="h-screen bg-gray-50/50 flex flex-col md:flex-row font-sans overflow-hidden">
      
      {/* SaaS Style Sidebar */}
      <aside className="w-full md:w-72 bg-white border-r border-gray-100 flex-shrink-0 flex flex-col z-20 md:h-full overflow-y-auto">
        <div className="p-8 pb-4">
          <div className="flex items-center gap-3 mb-8">
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-md shadow-indigo-200">
                {settings.companyName.charAt(0)}
             </div>
             <div>
                <h2 className="text-lg font-bold text-slate-900 leading-none">{settings.companyName}</h2>
                <p className="text-xs text-slate-400 mt-1 font-medium">Management Console</p>
             </div>
          </div>
          
          <nav className="space-y-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'fleet', label: 'Fleet & Inventory', icon: CarIcon },
              { id: 'bookings', label: 'Bookings', icon: Briefcase },
              { id: 'settings', label: 'Configuration', icon: Settings },
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id as any)} 
                className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all font-medium text-sm ${
                  activeTab === item.id 
                    ? 'bg-gray-50 text-indigo-600 shadow-sm ring-1 ring-gray-100' 
                    : 'text-slate-500 hover:bg-gray-50 hover:text-slate-900'
                }`}
              >
                <item.icon size={20} className={activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'} /> 
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        
        <div className="p-4 mt-auto border-t border-gray-50">
           <div className="bg-slate-50 p-4 rounded-2xl mb-4">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">System Status</p>
              <div className="flex items-center gap-2 text-sm font-medium text-emerald-600">
                 <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                 All Systems Operational
              </div>
           </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm">
             <LogOut size={18} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto h-full w-full max-w-[1600px] mx-auto">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8 animate-fade-in-up">
            <div>
               <h1 className="text-3xl font-bold text-slate-900">Overview</h1>
               <p className="text-slate-500">Welcome back, here's what's happening today.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col justify-between h-48 group hover:shadow-md transition-all">
                <div className="flex justify-between items-start">
                   <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform"><Tag size={24} /></div>
                   <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded-full">+12%</span>
                </div>
                <div>
                  <p className="text-slate-500 font-medium mb-1">Total Revenue</p>
                  <h3 className="text-4xl font-bold text-slate-900 tracking-tight">{formatPrice(bookings.reduce((sum, b) => sum + b.totalPrice, 0))}</h3>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col justify-between h-48 group hover:shadow-md transition-all">
                 <div className="flex justify-between items-start">
                   <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform"><Briefcase size={24} /></div>
                 </div>
                <div>
                  <p className="text-slate-500 font-medium mb-1">Active Bookings</p>
                  <h3 className="text-4xl font-bold text-slate-900 tracking-tight">{bookings.filter(b => b.status === 'confirmed').length}</h3>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col justify-between h-48 group hover:shadow-md transition-all">
                 <div className="flex justify-between items-start">
                   <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl group-hover:scale-110 transition-transform"><CarIcon size={24} /></div>
                   <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-full">{cars.length} Total</span>
                 </div>
                <div>
                  <p className="text-slate-500 font-medium mb-1">Available Fleet</p>
                  <h3 className="text-4xl font-bold text-slate-900 tracking-tight">{cars.filter(c => c.isAvailable).length}</h3>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm">
               <h3 className="text-xl font-bold text-slate-900 mb-6">Recent Bookings</h3>
               {bookings.length === 0 ? (
                  <div className="text-center py-10 text-slate-400">No bookings found in system.</div>
               ) : (
                  <div className="overflow-x-auto">
                     <table className="w-full text-left text-sm text-slate-600">
                        <thead className="text-xs uppercase bg-gray-50 text-slate-500 font-bold">
                           <tr>
                              <th className="px-6 py-4 rounded-l-xl">Vehicle</th>
                              <th className="px-6 py-4">Dates</th>
                              <th className="px-6 py-4">Total</th>
                              <th className="px-6 py-4 rounded-r-xl">Status</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                           {bookings.slice(0, 5).map(b => (
                              <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                                 <td className="px-6 py-4 font-bold text-slate-900">{b.carName}</td>
                                 <td className="px-6 py-4">{new Date(b.startDate).toLocaleDateString()} - {new Date(b.endDate).toLocaleDateString()}</td>
                                 <td className="px-6 py-4 font-bold text-indigo-600">{formatPrice(b.totalPrice)}</td>
                                 <td className="px-6 py-4"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold">{b.status}</span></td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               )}
            </div>
          </div>
        )}
        
        {/* FLEET TAB */}
        {activeTab === 'fleet' && (
           <div className="animate-fade-in-up pb-20">
             {isEditingCar ? (
                // --- EDITOR MODE ---
                <div className="max-w-4xl mx-auto bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                   <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
                      <div className="flex items-center gap-4">
                          <button onClick={() => setIsEditingCar(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ArrowLeft size={20}/></button>
                          <div>
                            <h2 className="text-2xl font-bold text-slate-900">{currentCar.id ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
                            <p className="text-slate-500 text-sm">Fill in the details below.</p>
                          </div>
                      </div>
                      <button onClick={() => setIsEditingCar(false)} className="p-2 hover:bg-gray-100 rounded-full text-slate-400 hover:text-red-500 transition-colors"><X size={24}/></button>
                   </div>
                   
                   <form onSubmit={handleSaveCar} className="space-y-8">
                      {/* Section 1: Basic Info */}
                      <div className="space-y-4">
                         <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2"><CarIcon size={16}/> Basic Information</h3>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                               <label className="text-xs font-bold text-slate-500 mb-1 block">Vehicle Name</label>
                               <input type="text" required value={currentCar.name} onChange={e => setCurrentCar({...currentCar, name: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100" placeholder="e.g. Model S Plaid"/>
                            </div>
                            <div>
                               <label className="text-xs font-bold text-slate-500 mb-1 block">Brand</label>
                               <input type="text" required value={currentCar.brand} onChange={e => setCurrentCar({...currentCar, brand: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100" placeholder="e.g. Tesla"/>
                            </div>
                            <div>
                               <label className="text-xs font-bold text-slate-500 mb-1 block">Year</label>
                               <input type="number" required value={currentCar.year} onChange={e => setCurrentCar({...currentCar, year: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100"/>
                            </div>
                            <div>
                               <label className="text-xs font-bold text-slate-500 mb-1 block">Type</label>
                               <select value={currentCar.type} onChange={e => setCurrentCar({...currentCar, type: e.target.value as any})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100">
                                   <option value="Sedan">Sedan</option>
                                   <option value="SUV">SUV</option>
                                   <option value="Sport">Sport</option>
                                   <option value="Luxury">Luxury</option>
                                   <option value="Electric">Electric</option>
                               </select>
                            </div>
                         </div>
                         <div>
                             <label className="text-xs font-bold text-slate-500 mb-1 block">Description</label>
                             <textarea rows={3} value={currentCar.description} onChange={e => setCurrentCar({...currentCar, description: e.target.value})} className="w-full px-4 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-indigo-100 resize-none"></textarea>
                         </div>
                      </div>

                      {/* Section 2: Media */}
                      <div className="space-y-4 pt-4 border-t border-gray-100">
                          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2"><ImageIcon size={16}/> Media Gallery</h3>
                          
                          {/* Main Image Uploader */}
                           <div className="mb-4">
                              <ImageUploadField 
                                label="Cover Image" 
                                value={currentCar.image} 
                                onChange={(val) => setCurrentCar({...currentCar, image: val})} 
                              />
                           </div>

                           {/* Bulk Upload */}
                           <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 text-center hover:bg-gray-50 transition-colors relative cursor-pointer">
                              <input 
                                type="file" 
                                multiple 
                                accept="image/*"
                                onChange={handleGalleryUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                              />
                              <Upload className="mx-auto text-indigo-400 mb-2" size={24}/>
                              <p className="text-sm font-bold text-indigo-600">Click to upload extra gallery images</p>
                              <p className="text-xs text-slate-400">Supports JPG, PNG</p>
                           </div>

                           {/* Gallery Grid */}
                           {currentCar.gallery && currentCar.gallery.length > 0 && (
                               <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 mt-4">
                                   {currentCar.gallery.map((img, idx) => (
                                       <div key={idx} className="aspect-square rounded-xl overflow-hidden relative group border border-gray-100">
                                           <img src={img} className="w-full h-full object-cover" />
                                           <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                               <button type="button" onClick={() => setAsCoverImage(img)} className="text-xs text-white bg-indigo-600 px-2 py-1 rounded">Cover</button>
                                               <button type="button" onClick={() => removeGalleryImage(img)} className="text-white hover:text-red-400"><Trash2 size={16}/></button>
                                           </div>
                                            {currentCar.image === img && <div className="absolute top-1 left-1 bg-green-500 text-white text-[10px] px-1.5 rounded font-bold">MAIN</div>}
                                       </div>
                                   ))}
                               </div>
                           )}
                      </div>

                      {/* Section 3: Specs & Pricing */}
                      <div className="space-y-4 pt-4 border-t border-gray-100">
                          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2"><Tag size={16}/> Specifications & Pricing</h3>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div><label className="text-[10px] font-bold text-slate-500">Engine</label><input type="text" value={currentCar.specs.engine} onChange={e => setCurrentCar({...currentCar, specs: {...currentCar.specs, engine: e.target.value}})} className="w-full px-3 py-2 bg-gray-50 rounded-lg"/></div>
                              <div><label className="text-[10px] font-bold text-slate-500">Horsepower</label><input type="number" value={currentCar.specs.horsepower} onChange={e => setCurrentCar({...currentCar, specs: {...currentCar.specs, horsepower: parseInt(e.target.value)}})} className="w-full px-3 py-2 bg-gray-50 rounded-lg"/></div>
                              <div><label className="text-[10px] font-bold text-slate-500">0-60 Time</label><input type="text" value={currentCar.specs.acceleration} onChange={e => setCurrentCar({...currentCar, specs: {...currentCar.specs, acceleration: e.target.value}})} className="w-full px-3 py-2 bg-gray-50 rounded-lg"/></div>
                              <div><label className="text-[10px] font-bold text-slate-500">Top Speed</label><input type="text" value={currentCar.specs.topSpeed} onChange={e => setCurrentCar({...currentCar, specs: {...currentCar.specs, topSpeed: e.target.value}})} className="w-full px-3 py-2 bg-gray-50 rounded-lg"/></div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 mt-4">
                              <div><label className="text-xs font-bold text-slate-900">Price Per Day</label><input type="number" value={currentCar.pricePerDay} onChange={e => setCurrentCar({...currentCar, pricePerDay: parseInt(e.target.value)})} className="w-full px-4 py-3 bg-indigo-50 text-indigo-700 font-bold rounded-xl"/></div>
                              <div><label className="text-xs font-bold text-slate-900">Security Deposit</label><input type="number" value={currentCar.rentalTerms.deposit} onChange={e => setCurrentCar({...currentCar, rentalTerms: {...currentCar.rentalTerms, deposit: parseInt(e.target.value)}})} className="w-full px-4 py-3 bg-gray-50 rounded-xl"/></div>
                          </div>
                      </div>

                      {/* Section 4: Features */}
                      <div className="space-y-4 pt-4 border-t border-gray-100">
                          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2"><Star size={16}/> Features</h3>
                          <div className="flex gap-2">
                             <input type="text" value={featureInput} onChange={e => setFeatureInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addFeature())} className="flex-1 px-4 py-2 bg-gray-50 rounded-xl" placeholder="Add feature (e.g. Autopilot)"/>
                             <button type="button" onClick={addFeature} className="bg-slate-900 text-white px-4 rounded-xl font-bold">Add</button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                             {currentCar.features.map(feat => (
                                 <span key={feat} className="px-3 py-1 bg-gray-100 text-slate-600 rounded-full text-sm font-medium flex items-center gap-2">
                                     {feat} <button type="button" onClick={() => removeFeature(feat)} className="text-slate-400 hover:text-red-500"><X size={14}/></button>
                                 </span>
                             ))}
                          </div>
                      </div>
                      
                      {/* Availability Toggle */}
                      <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                         <label className="flex items-center gap-2 cursor-pointer">
                            <input type="checkbox" checked={currentCar.isAvailable} onChange={e => setCurrentCar({...currentCar, isAvailable: e.target.checked})} className="w-5 h-5 accent-indigo-600"/>
                            <span className="font-bold text-slate-900">Vehicle Available for Rent</span>
                         </label>
                      </div>

                      <div className="flex justify-end gap-4 pt-6">
                          <button type="button" onClick={() => setIsEditingCar(false)} className="px-6 py-3 bg-gray-100 text-slate-600 rounded-xl font-bold">Cancel</button>
                          <button type="submit" className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-200">Save Vehicle</button>
                      </div>
                   </form>
                </div>
             ) : (
                // --- LIST MODE ---
                <div className="space-y-6">
                   <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h1 className="text-3xl font-bold text-slate-900">Fleet Inventory</h1>
                        <p className="text-slate-500">Manage your vehicles and availability.</p>
                      </div>
                      <button 
                        onClick={() => { setCurrentCar(EMPTY_CAR); setIsEditingCar(true); }} 
                        className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-600 transition-colors shadow-lg shadow-slate-200"
                      >
                         <Plus size={20}/> Add New Vehicle
                      </button>
                   </div>
                   
                   {cars.length === 0 ? (
                      <div className="text-center py-20 bg-white rounded-[2rem] border border-gray-100">
                         <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-300"><CarIcon size={32}/></div>
                         <p className="text-slate-500 font-medium">No vehicles in inventory.</p>
                      </div>
                   ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                         {cars.map(car => (
                            <div key={car.id} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-4 group hover:shadow-md transition-all">
                               <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-gray-50">
                                   <img src={car.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                   <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-[10px] font-bold uppercase ${car.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                      {car.isAvailable ? 'Available' : 'Booked'}
                                   </div>
                               </div>
                               <div>
                                  <div className="flex justify-between items-start">
                                     <h3 className="font-bold text-slate-900 line-clamp-1">{car.name}</h3>
                                     <span className="text-xs font-bold text-slate-400">{car.year}</span>
                                  </div>
                                  <p className="text-sm text-slate-500">{car.brand}</p>
                                  <p className="text-lg font-bold text-indigo-600 mt-2">{formatPrice(car.pricePerDay)}<span className="text-xs text-slate-400 font-normal">/day</span></p>
                               </div>
                               <div className="flex gap-2 mt-auto pt-4 border-t border-gray-50">
                                  <button onClick={() => handleEditCar(car)} className="flex-1 py-2 bg-gray-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-1"><Edit2 size={14}/> Edit</button>
                                  <button onClick={() => handleDeleteCar(car.id)} className="w-10 flex items-center justify-center bg-gray-50 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg transition-colors"><Trash2 size={16}/></button>
                               </div>
                            </div>
                         ))}
                      </div>
                   )}
                </div>
             )}
           </div>
        )}

        {/* BOOKINGS TAB */}
        {activeTab === 'bookings' && (
           <div className="space-y-6 animate-fade-in-up">
              <div>
                  <h1 className="text-3xl font-bold text-slate-900">All Bookings</h1>
                  <p className="text-slate-500">Manage customer reservations.</p>
               </div>
               <div className="bg-white rounded-[2rem] border border-gray-100 p-8 shadow-sm min-h-[500px]">
                  {bookings.length === 0 ? (
                     <div className="flex flex-col items-center justify-center h-64 text-slate-400">
                        <Briefcase size={48} className="mb-4 opacity-20"/>
                        <p>No bookings to display.</p>
                     </div>
                  ) : (
                     <div className="overflow-x-auto">
                       <table className="w-full text-left text-sm text-slate-600">
                        <thead className="text-xs uppercase bg-gray-50 text-slate-500 font-bold">
                           <tr>
                              <th className="px-6 py-4 rounded-l-xl">ID</th>
                              <th className="px-6 py-4">Vehicle</th>
                              <th className="px-6 py-4">Dates</th>
                              <th className="px-6 py-4">Extras</th>
                              <th className="px-6 py-4">Total</th>
                              <th className="px-6 py-4 rounded-r-xl">Status</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                           {bookings.map(b => (
                              <tr key={b.id} className="hover:bg-gray-50/50 transition-colors">
                                 <td className="px-6 py-4 font-mono text-xs">{b.id}</td>
                                 <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                                    <img src={b.carImage} className="w-10 h-10 rounded-lg object-cover" alt=""/>
                                    {b.carName}
                                 </td>
                                 <td className="px-6 py-4">{new Date(b.startDate).toLocaleDateString()} - {new Date(b.endDate).toLocaleDateString()}</td>
                                 <td className="px-6 py-4">{b.extras.length} selected</td>
                                 <td className="px-6 py-4 font-bold text-indigo-600">{formatPrice(b.totalPrice)}</td>
                                 <td className="px-6 py-4"><span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase">{b.status}</span></td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                     </div>
                  )}
               </div>
           </div>
        )}

        {/* SETTINGS TAB (CMS) */}
        {activeTab === 'settings' && (
           <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up pb-20">
              <div className="flex justify-between items-center sticky top-0 bg-gray-50/95 backdrop-blur-md py-4 z-10 border-b border-gray-200">
                 <div>
                    <h1 className="text-3xl font-bold text-slate-900">Configuration</h1>
                    <p className="text-slate-500">Manage website content and settings.</p>
                 </div>
                 <button onClick={handleSaveSettings} className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-indigo-600 transition-colors flex items-center gap-2 shadow-lg shadow-slate-200">
                    <Save size={18}/> Save Changes
                 </button>
              </div>

              {/* General Info Card */}
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                 <h3 className="text-lg font-bold text-slate-900 border-b pb-4 flex items-center gap-2"><Globe size={18}/> Global Settings</h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                       <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Company Name</label>
                       <input type="text" value={localSettings.companyName} onChange={e => setLocalSettings({...localSettings, companyName: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-slate-900"/>
                    </div>
                     <div>
                       <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Currency</label>
                       <input type="text" value={localSettings.currency} onChange={e => setLocalSettings({...localSettings, currency: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-slate-900"/>
                    </div>
                     <div>
                       <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">WhatsApp</label>
                       <input type="text" value={localSettings.whatsappNumber} onChange={e => setLocalSettings({...localSettings, whatsappNumber: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-slate-900"/>
                    </div>
                    
                    {/* Logo Config */}
                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <ImageUploadField 
                            label="Company Logo" 
                            value={localSettings.logoUrl || ''} 
                            onChange={(val) => setLocalSettings({...localSettings, logoUrl: val})} 
                        />
                        <ImageUploadField 
                            label="Auth Page Background" 
                            value={localSettings.authImageUrl || ''} 
                            onChange={(val) => setLocalSettings({...localSettings, authImageUrl: val})} 
                        />
                    </div>
                 </div>
              </div>

              {/* Hero Section */}
              <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                 <h3 className="text-lg font-bold text-slate-900 border-b pb-4 flex items-center gap-2"><Sparkles size={18}/> Homepage Hero</h3>
                 
                 {/* Hero Image Field */}
                 <div className="space-y-2">
                    <ImageUploadField 
                        label="Hero Banner Image" 
                        value={localSettings.heroImageUrl || ''} 
                        onChange={(val) => setLocalSettings({...localSettings, heroImageUrl: val})} 
                    />
                 </div>

                 <div className="space-y-4 pt-4">
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-400">Title Line 1 (En)</label>
                           <input type="text" value={localSettings.heroTitle1} onChange={e => setLocalSettings({...localSettings, heroTitle1: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl"/>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-400 text-right block">Title Line 1 (Ar)</label>
                           <input type="text" value={localSettings.heroTitle1_ar} onChange={e => setLocalSettings({...localSettings, heroTitle1_ar: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-right"/>
                        </div>
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-400">Title Line 2 - Gradient (En)</label>
                           <input type="text" value={localSettings.heroTitle2} onChange={e => setLocalSettings({...localSettings, heroTitle2: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl"/>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs font-bold text-slate-400 text-right block">Title Line 2 (Ar)</label>
                           <input type="text" value={localSettings.heroTitle2_ar} onChange={e => setLocalSettings({...localSettings, heroTitle2_ar: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl text-right"/>
                        </div>
                     </div>
                 </div>
              </div>

               {/* Stats Manager */}
               <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                 <div className="flex justify-between items-center border-b pb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Tag size={18}/> Statistics Bar</h3>
                    <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2 text-sm text-slate-500 cursor-pointer">
                            <input type="checkbox" checked={localSettings.showStats} onChange={(e) => setLocalSettings({...localSettings, showStats: e.target.checked})} className="rounded text-indigo-600 focus:ring-indigo-500"/>
                            Show Stats
                        </label>
                        <button onClick={handleAddStat} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">+ Add Stat</button>
                    </div>
                 </div>
                 {localSettings.showStats && (
                     <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {localSettings.stats.map((stat, idx) => (
                           <div key={stat.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 relative group">
                                <button onClick={() => handleRemoveStat(idx)} className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors p-1"><X size={14}/></button>
                                <div className="space-y-3 mt-1">
                                    <input type="text" value={stat.value} onChange={(e) => handleStatChange(idx, 'value', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-sm font-bold text-center" placeholder="Value (e.g. 50+)"/>
                                    <input type="text" value={stat.label} onChange={(e) => handleStatChange(idx, 'label', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-xs" placeholder="Label En"/>
                                    <input type="text" value={stat.label_ar} onChange={(e) => handleStatChange(idx, 'label_ar', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-xs text-right" placeholder="Label Ar"/>
                                </div>
                           </div>
                        ))}
                     </div>
                 )}
               </div>

               {/* Process / How It Works Manager */}
               <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                 <div className="flex justify-between items-center border-b pb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><List size={18}/> "How It Works" Section</h3>
                    <div className="flex items-center gap-4">
                         <label className="flex items-center gap-2 text-sm text-slate-500 cursor-pointer">
                            <input type="checkbox" checked={localSettings.showProcess} onChange={(e) => setLocalSettings({...localSettings, showProcess: e.target.checked})} className="rounded text-indigo-600 focus:ring-indigo-500"/>
                            Show Section
                        </label>
                        <button onClick={handleAddProcess} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">+ Add Step</button>
                    </div>
                 </div>
                 {localSettings.showProcess && (
                     <div className="space-y-4">
                        {localSettings.processSteps.map((step, idx) => (
                           <div key={step.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 relative group">
                                <button onClick={() => handleRemoveProcess(idx)} className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors p-2"><X size={16}/></button>
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Icon</label>
                                        <select 
                                            value={step.icon} 
                                            onChange={(e) => handleProcessChange(idx, 'icon', e.target.value)}
                                            className="w-full px-3 py-2 border-none rounded-xl bg-white text-sm"
                                        >
                                            {AVAILABLE_ICONS.map(icon => <option key={icon.value} value={icon.value}>{icon.label}</option>)}
                                        </select>
                                    </div>
                                    <div className="md:col-span-5 space-y-2">
                                        <input type="text" value={step.title} onChange={(e) => handleProcessChange(idx, 'title', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-sm" placeholder="Step Title En"/>
                                        <textarea rows={2} value={step.description} onChange={(e) => handleProcessChange(idx, 'description', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-xs text-slate-500 resize-none" placeholder="Description En"/>
                                    </div>
                                    <div className="md:col-span-5 space-y-2">
                                        <input type="text" value={step.title_ar} onChange={(e) => handleProcessChange(idx, 'title_ar', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-sm text-right" placeholder="Step Title Ar"/>
                                        <textarea rows={2} value={step.description_ar} onChange={(e) => handleProcessChange(idx, 'description_ar', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-xs text-slate-500 resize-none text-right" placeholder="Description Ar"/>
                                    </div>
                                </div>
                           </div>
                        ))}
                     </div>
                 )}
               </div>

              {/* Trust Features */}
               <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 space-y-6">
                 <div className="flex justify-between items-center border-b pb-4">
                    <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Shield size={18}/> Trust Features</h3>
                    <button onClick={handleAddTrustFeature} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors">+ Add Feature</button>
                 </div>
                 
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block">Section Title (En)</label>
                        <input type="text" value={localSettings.trustTitle} onChange={e => setLocalSettings({...localSettings, trustTitle: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-slate-900"/>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-slate-500 uppercase mb-2 block text-right">Section Title (Ar)</label>
                        <input type="text" value={localSettings.trustTitle_ar} onChange={e => setLocalSettings({...localSettings, trustTitle_ar: e.target.value})} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-100 transition-all font-medium text-slate-900 text-right"/>
                    </div>
                 </div>

                 <div className="space-y-4">
                     {localSettings.trustFeatures.map((feature, idx) => (
                        <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-200 relative group">
                           <button onClick={() => handleDeleteTrustFeature(idx)} className="absolute top-2 right-2 text-gray-300 hover:text-red-500 transition-colors p-2"><X size={16}/></button>
                           <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                              <div className="md:col-span-2">
                                 <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 block">Icon</label>
                                 <select 
                                    value={feature.icon} 
                                    onChange={(e) => handleTrustFeatureChange(idx, 'icon', e.target.value)}
                                    className="w-full px-3 py-2 border-none rounded-xl bg-white text-sm"
                                 >
                                    {AVAILABLE_ICONS.map(icon => <option key={icon.value} value={icon.value}>{icon.label}</option>)}
                                 </select>
                              </div>
                              <div className="md:col-span-5 space-y-2">
                                  <input type="text" value={feature.title} onChange={(e) => handleTrustFeatureChange(idx, 'title', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-sm" placeholder="Title En"/>
                                  <textarea rows={2} value={feature.description} onChange={(e) => handleTrustFeatureChange(idx, 'description', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-xs text-slate-500 resize-none" placeholder="Desc En"/>
                              </div>
                              <div className="md:col-span-5 space-y-2">
                                  <input type="text" value={feature.title_ar} onChange={(e) => handleTrustFeatureChange(idx, 'title_ar', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-sm text-right" placeholder="Title Ar"/>
                                  <textarea rows={2} value={feature.description_ar} onChange={(e) => handleTrustFeatureChange(idx, 'description_ar', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg text-xs text-slate-500 resize-none text-right" placeholder="Desc Ar"/>
                              </div>
                           </div>
                        </div>
                     ))}
                 </div>
               </div>
           </div>
        )}
      </main>
    </div>
  );
};

export default AdminPage;
