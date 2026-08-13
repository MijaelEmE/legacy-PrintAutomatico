import { createContext, useContext, useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import { authService } from "../services/authService";

const AuthContext = createContext({});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Helper to fetch profile and update state
    const updateAuth = async (session, shouldStopLoading = true) => {
      const currentUser = session?.user ?? null;
      
      if (!mounted) return;

      setUser(currentUser);
      
      if (currentUser) {
        try {
          const data = await authService.getProfile(currentUser.id);
          if (mounted) setProfile(data);
        } catch (error) {
          console.error("Error fetching profile:", error);
          if (mounted) setProfile(null);
        }
      } else {
        setProfile(null);
      }
      
      if (mounted && shouldStopLoading) setLoading(false);
    };

    // Initial session recovery
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (mounted) {
        await updateAuth(session, true);
      }
    };

    init();

    // Listen for auth changes (sign in, sign out, etc.)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      // Skip the initial check here since we do it in init()
      // or handle specific events
      if (event !== 'INITIAL_SESSION') {
        if (mounted) updateAuth(session, true);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = {
    user,
    profile,
    isAdmin: profile?.role === "admin",
    loading,
    signOut: authService.signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
