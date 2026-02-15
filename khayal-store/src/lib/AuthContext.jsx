import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);

  useEffect(() => {
    // Initialize auth check
    const initializeAuth = async () => {
      try {
        // Check authentication status
        setIsLoadingAuth(false);
      } catch (error) {
        setAuthError(error);
        setIsLoadingAuth(false);
      }
    };

    const initializePublicSettings = async () => {
      try {
        // Load public settings
        setIsLoadingPublicSettings(false);
      } catch (error) {
        setIsLoadingPublicSettings(false);
      }
    };

    initializeAuth();
    initializePublicSettings();
  }, []);

  const navigateToLogin = () => {
    // Navigate to login page
    window.location.href = '/login';
  };

  return (
    <AuthContext.Provider value={{
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      navigateToLogin
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
