import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { API_BASE_URL } from '../config/api';

// User roles constants
const UserRole = {
  STUDENT: 'student',
  INSTRUCTOR: 'instructor',
  ADMIN: 'admin',
  INSTITUTION: 'institution',
};

// Auth Context
const AuthContext = createContext(null);

// Token storage keys
const TOKEN_KEY = 'token';
const REFRESH_TOKEN_KEY = 'refreshToken';
const USER_KEY = 'user';

// API client with automatic token refresh
class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.refreshPromise = null;
  }

  getToken() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(TOKEN_KEY);
    }
    return null;
  }

  getRefreshToken() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(REFRESH_TOKEN_KEY);
    }
    return null;
  }

  setTokens(token, refreshToken) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, token);
      if (refreshToken) {
        localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
      }
    }
  }

  clearTokens() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }

  async refreshAccessToken() {
    // If a refresh is already in progress, wait for it
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    this.refreshPromise = (async () => {
      try {
        const refreshToken = this.getRefreshToken();
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const response = await fetch(`${this.baseURL}/auth/refresh`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ refreshToken }),
        });

        const data = await response.json();

        if (data.success) {
          this.setTokens(data.data.token, data.data.refreshToken);
          return data.data.token;
        } else {
          throw new Error(data.error || 'Token refresh failed');
        }
      } catch (error) {
        this.clearTokens();
        throw error;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    };

    try {
      let response = await fetch(url, config);

      // If token expired, try to refresh
      if (response.status === 403) {
        try {
          const newToken = await this.refreshAccessToken();
          config.headers.Authorization = `Bearer ${newToken}`;
          response = await fetch(url, config);
        } catch (refreshError) {
          // Refresh failed, redirect to login
          window.location.href = '/login';
          throw refreshError;
        }
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request error:', error);
      throw error;
    }
  }

  // HTTP method helpers
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  put(endpoint, body) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
  }

  patch(endpoint, body) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}

// Create singleton instance
export const apiClient = new ApiClient();

// Auth Provider Component
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initAuth = () => {
      try {
        const storedUser = localStorage.getItem(USER_KEY);
        const token = localStorage.getItem(TOKEN_KEY);

        if (storedUser && token) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    if (typeof window !== 'undefined') {
      initAuth();
    }
  }, []);

  // Login function
  const login = useCallback(async (email, password) => {
    try {
      const data = await apiClient.post('/auth/login', { email, password });

      if (data.success) {
        const { user: userData, token, refreshToken } = data.data;

        // Store tokens and user data
        apiClient.setTokens(token, refreshToken);
        localStorage.setItem(USER_KEY, JSON.stringify(userData));

        setUser(userData);
        setIsAuthenticated(true);

        return { success: true, user: userData };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    }
  }, []);

  // Register function
  const register = useCallback(async (userData) => {
    try {
      const data = await apiClient.post('/auth/register', userData);

      if (data.success) {
        const { user: newUser, token, refreshToken } = data.data;

        // Store tokens and user data
        apiClient.setTokens(token, refreshToken);
        localStorage.setItem(USER_KEY, JSON.stringify(newUser));

        setUser(newUser);
        setIsAuthenticated(true);

        return { success: true, user: newUser };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: error.message };
    }
  }, []);

  // Logout function
  const logout = useCallback(async () => {
    try {
      // Call logout endpoint if available
      await apiClient.post('/auth/logout').catch(() => {
        // Ignore errors during logout
      });
    } finally {
      // Clear local state
      apiClient.clearTokens();
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  // Update user profile
  const updateProfile = useCallback(async (profileData) => {
    try {
      const data = await apiClient.patch('/auth/profile', profileData);

      if (data.success) {
        const updatedUser = { ...user, ...data.data };
        localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true, user: updatedUser };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Update profile error:', error);
      return { success: false, error: error.message };
    }
  }, [user]);

  // Refresh user data from server
  const refreshUser = useCallback(async () => {
    try {
      const data = await apiClient.get('/auth/profile');

      if (data.success) {
        const updatedUser = data.data;
        localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
        setUser(updatedUser);
        return { success: true, user: updatedUser };
      } else {
        return { success: false, error: data.error };
      }
    } catch (error) {
      console.error('Refresh user error:', error);
      return { success: false, error: error.message };
    }
  }, []);

  // Check if user has specific role
  const hasRole = useCallback((...roles) => {
    return user && roles.includes(user.role);
  }, [user]);

  // Check if user is admin
  const isAdmin = useCallback(() => {
    return user?.role === UserRole.ADMIN;
  }, [user]);

  // Check if user is instructor
  const isInstructor = useCallback(() => {
    return user?.role === UserRole.INSTRUCTOR;
  }, [user]);

  // Check if user is student
  const isStudent = useCallback(() => {
    return user?.role === UserRole.STUDENT;
  }, [user]);

  // Check if user is institution
  const isInstitution = useCallback(() => {
    return user?.role === UserRole.INSTITUTION;
  }, [user]);

  // Get dashboard URL based on role
  const getDashboardUrl = useCallback(() => {
    if (!user) return '/login';
    
    switch (user.role) {
      case UserRole.STUDENT:
        return '/dashboard/student';
      case UserRole.INSTRUCTOR:
        return '/dashboard/instructor';
      case UserRole.ADMIN:
        return '/dashboard/admin';
      case UserRole.INSTITUTION:
        return '/dashboard/institution';
      default:
        return '/';
    }
  }, [user]);

  // Context value
  const value = {
    user,
    isLoading,
    isAuthenticated,
    login,
    register,
    logout,
    updateProfile,
    refreshUser,
    hasRole,
    isAdmin,
    isInstructor,
    isStudent,
    isInstitution,
    getDashboardUrl,
    apiClient,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Higher-order component for protected routes
export function withAuth(Component, requiredRoles = []) {
  return function WithAuthComponent(props) {
    const { isAuthenticated, isLoading, hasRole, user } = useAuth();
    const router = typeof window !== 'undefined' ? require('next/router').useRouter() : null;

    useEffect(() => {
      if (!isLoading) {
        if (!isAuthenticated) {
          router?.push('/login');
        } else if (requiredRoles.length > 0 && !hasRole(...requiredRoles)) {
          router?.push('/unauthorized');
        }
      }
    }, [isLoading, isAuthenticated, hasRole, router]);

    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return null;
    }

    if (requiredRoles.length > 0 && !hasRole(...requiredRoles)) {
      return null;
    }

    return <Component {...props} />;
  };
}

// Export UserRole for use in other components
export { UserRole };
