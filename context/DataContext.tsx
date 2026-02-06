
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { CARS, EXTRAS } from '../constants';
import { Car, Booking, BookingExtra, DiscountRule, CompanySettings } from '../types';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface DataContextType {
  cars: Car[];
  bookings: Booking[];
  settings: CompanySettings;
  extras: BookingExtra[];
  discountRules: DiscountRule[];
  
  // Actions
  addCar: (car: Car) => Promise<void>;
  updateCar: (car: Car) => Promise<void>;
  deleteCar: (id: string) => Promise<void>;
  
  updateSettings: (settings: CompanySettings) => Promise<void>;
  
  addExtra: (extra: BookingExtra) => void;
  deleteExtra: (id: string) => void;
  
  addDiscountRule: (rule: DiscountRule) => void;
  deleteDiscountRule: (id: string) => void;
  
  refreshBookings: () => void;
  loading: boolean;
}

const DEFAULT_SETTINGS: CompanySettings = {
  companyName: "Q Cars",
  whatsappNumber: "971502990802",
  contactEmail: "info@qcars.com",
  currency: "AED",
  primaryColor: "#4F46E5",
  
  // Hero
  heroTitle1: "Drive the",
  heroTitle1_ar: "قُد",
  heroTitle2: "Extraordinary.",
  heroTitle2_ar: "الاستثنائي.",
  heroSubtitle: "Experience the perfect blend of performance and luxury. Your journey begins with the perfect vehicle.",
  heroSubtitle_ar: "استمتع بمزيج مثالي من الأداء والفخامة. رحلتك تبدأ بالسيارة المثالية.",
  heroBadge: "Premium Fleet 2024",
  heroBadge_ar: "أسطول النخبة ٢٠٢٤",
  heroImageUrl: "https://images.unsplash.com/photo-1617788138017-80ad40651399?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80",
  
  // Auth
  authImageUrl: "https://images.unsplash.com/photo-1580274455191-1c62238fa995?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80",

  // Stats
  showStats: true,
  stats: [
    { id: '1', value: "50+", label: "Premium Vehicles", label_ar: "سيارة فاخرة" },
    { id: '2', value: "24/7", label: "Concierge Support", label_ar: "دعم على مدار الساعة" },
    { id: '3', value: "100%", label: "Satisfaction", label_ar: "رضا العملاء" },
  ],

  // Process
  showProcess: true,
  processTitle: "How It Works",
  processTitle_ar: "كيف يعمل",
  processSteps: [
    { 
      id: '1', 
      icon: 'MousePointerClick', 
      title: 'Choose Your Ride', 
      title_ar: 'اختر سيارتك', 
      description: 'Browse our exclusive fleet and pick the car that suits your style.', 
      description_ar: 'تصفح أسطولنا الحصري واختر السيارة التي تناسب أسلوبك.' 
    },
    { 
      id: '2', 
      icon: 'Calendar', 
      title: 'Book Instantly', 
      title_ar: 'احجز فوراً', 
      description: 'Select your dates and extras. We handle the rest seamlessly.', 
      description_ar: 'حدد التواريخ والإضافات. نحن نتولى الباقي بسلاسة.' 
    },
    { 
      id: '3', 
      icon: 'Key', 
      title: 'Drive Away', 
      title_ar: 'انطلق', 
      description: 'Pick up your car or get it delivered to your doorstep.', 
      description_ar: 'استلم سيارتك أو اطلب توصيلها إلى عتبة بابك.' 
    }
  ],

  trustTitle: "Why Choose Us",
  trustTitle_ar: "لماذا تختارنا",
  trustFeatures: [
    {
      id: '1',
      icon: 'Shield',
      title: 'Comprehensive Coverage',
      title_ar: 'تغطية شاملة',
      description: 'Full insurance options ensuring you drive with complete peace of mind.',
      description_ar: 'خيارات تأمين شاملة تضمن لك القيادة براحة بال تامة.'
    },
    {
      id: '2',
      icon: 'Sparkles',
      title: 'Pristine Condition',
      title_ar: 'حالة ممتازة',
      description: 'Each vehicle undergoes a 50-point inspection and premium detailing.',
      description_ar: 'تخضع كل مركبة لفحص من ٥٠ نقطة وتنظيف دقيق.'
    },
    {
      id: '3',
      icon: 'Phone',
      title: '24/7 Concierge',
      title_ar: 'خدمة كونسيرج',
      description: 'Dedicated support team ready to assist you anytime, anywhere.',
      description_ar: 'فريق دعم مخصص جاهز لمساعدتك في أي وقت وفي أي مكان.'
    }
  ],
  cardConfig: {
    showYear: true, showBrand: true, showRating: true, showPrice: true, 
    showAvailability: true, showHighlight: true, showSpecs: true,
  },
  detailsLabels: {
    specsTitle: "Vehicle Specifications", specsTitle_ar: "مواصفات المركبة",
    featuresTitle: "Premium Features", featuresTitle_ar: "ميزات مميزة",
    rentalConditionsTitle: "Rental Conditions", rentalConditionsTitle_ar: "شروط التأجير",
    bookingPanelTitle: "Daily Rate", bookingPanelTitle_ar: "السعر اليومي"
  }
};

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [settings, setSettings] = useState<CompanySettings>(DEFAULT_SETTINGS);
  const [bookings, setBookings] = useState<Booking[]>([]); 
  const [extras, setExtras] = useState<BookingExtra[]>(EXTRAS);
  const [discountRules, setDiscountRules] = useState<DiscountRule[]>([]);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Cars
      const { data: carsData, error: carsError } = await supabase.from('cars').select('*');
      if (carsError) {
        console.warn('Could not fetch cars from Supabase, falling back to local.', carsError.message);
        setCars(CARS);
      } else if (carsData && carsData.length === 0) {
        // Auto-seed
        console.log("Seeding Cars...");
        await supabase.from('cars').insert(CARS);
        setCars(CARS);
      } else if (carsData) {
        setCars(carsData as unknown as Car[]);
      }

      // 2. Fetch Settings
      // Assuming settings are stored in a table 'settings' with one row or key-value pairs
      // We try to fetch all and pick the first one, or insert default
      const { data: settingsData, error: settingsError } = await supabase.from('settings').select('*');
      if (settingsError) {
         console.warn('Could not fetch settings, using defaults.');
      } else if (settingsData && settingsData.length > 0) {
         // Merge DB settings with defaults to ensure type safety
         // This assumes the DB row has columns matching CompanySettings keys
         setSettings({ ...DEFAULT_SETTINGS, ...settingsData[0] });
      } else {
         // Seed settings
         console.log("Seeding Settings...");
         await supabase.from('settings').insert(DEFAULT_SETTINGS);
      }

      // 3. Fetch Bookings (If Admin, fetch all. If user, fetch theirs? For now fetching all for DataContext simplicity)
      // In a real app, RLS (Row Level Security) would handle who sees what.
      const { data: bookingsData } = await supabase.from('bookings').select('*');
      if (bookingsData) {
        setBookings(bookingsData as unknown as Booking[]);
      }

    } catch (err) {
      console.error("Unexpected error loading data:", err);
      // Fallbacks
      setCars(CARS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Actions
  const addCar = async (car: Car) => {
    setCars(prev => [car, ...prev]); // Optimistic update
    await supabase.from('cars').insert(car);
  };

  const updateCar = async (updatedCar: Car) => {
    setCars(prev => prev.map(c => c.id === updatedCar.id ? updatedCar : c)); // Optimistic
    await supabase.from('cars').update(updatedCar).eq('id', updatedCar.id);
  };

  const deleteCar = async (id: string) => {
    setCars(prev => prev.filter(c => c.id !== id)); // Optimistic
    await supabase.from('cars').delete().eq('id', id);
  };

  const updateSettings = async (newSettings: CompanySettings) => {
    setSettings(newSettings); // Optimistic
    // Assuming we update the single row in 'settings' table. 
    // We need an ID to update. If we seeded it, we might need to know the ID.
    // A simpler way for a single-row config table is to just update all rows or a known ID.
    // For now, let's try to upsert based on a fixed ID if possible, or just delete all and insert (risky).
    // Safest strategy without schema knowledge: Fetch first ID, then update.
    
    const { data } = await supabase.from('settings').select('id').limit(1);
    if (data && data.length > 0) {
        await supabase.from('settings').update(newSettings).eq('id', data[0].id);
    } else {
        await supabase.from('settings').insert(newSettings);
    }
  };

  // Local-only actions (Extras & Discounts not persisted to DB in this demo version to simplify)
  const addExtra = (extra: BookingExtra) => setExtras(prev => [...prev, extra]);
  const deleteExtra = (id: string) => setExtras(prev => prev.filter(e => e.id !== id));
  const addDiscountRule = (rule: DiscountRule) => setDiscountRules(prev => [...prev, rule]);
  const deleteDiscountRule = (id: string) => setDiscountRules(prev => prev.filter(d => d.id !== id));
  
  const refreshBookings = async () => {
      const { data } = await supabase.from('bookings').select('*');
      if (data) setBookings(data as unknown as Booking[]);
  };

  return (
    <DataContext.Provider value={{ 
      cars, bookings, settings, extras, discountRules,
      addCar, updateCar, deleteCar,
      updateSettings,
      addExtra, deleteExtra,
      addDiscountRule, deleteDiscountRule,
      refreshBookings,
      loading
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) throw new Error('useData must be used within a DataProvider');
  return context;
};
