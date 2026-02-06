
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User as AppUser, Booking } from '../types';
import { supabase } from '../lib/supabase';
import { User as SupabaseUser } from '@supabase/supabase-js';

interface AuthContextType {
  user: AppUser | null;
  login: (email: string, password?: string) => Promise<boolean>;
  signup: (name: string, email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  addBooking: (booking: Booking) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Map Supabase User to App User
  const mapUser = (sbUser: SupabaseUser): AppUser => {
    return {
      id: sbUser.id,
      email: sbUser.email || '',
      name: sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'User',
      bookings: [] // Bookings are loaded via DataContext usually, or we can fetch them here if needed
    };
  };

  useEffect(() => {
    // 1. Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        setUser(mapUser(session.user));
      }
      setLoading(false);
    });

    // 2. Listen for changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        setUser(mapUser(session.user));
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async (email: string, password?: string) => {
    if (!password) {
       // Fallback for mock/dev usage if password not provided in UI (legacy support)
       console.error("Password required for Supabase login");
       return false;
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Login error:', error.message);
      return false;
    }
    return true;
  };

  const signup = async (name: string, email: string, password?: string) => {
    if (!password) {
      console.error("Password required for Supabase signup");
      return false;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      console.error('Signup error:', error.message);
      return false;
    }
    
    return true;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    localStorage.removeItem('q_cars_admin'); // Also clear admin session if any
  };

  // This is now primarily for local optimistic updates or if we want to sync
  // In a real app, bookings are fetched from DB. 
  const addBooking = (booking: Booking) => {
     if (!user) return;
     // Just update local state optimistically
     setUser(prev => prev ? ({ ...prev, bookings: [booking, ...prev.bookings] }) : null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, addBooking, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
