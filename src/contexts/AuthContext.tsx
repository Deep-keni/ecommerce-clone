import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, otp: string) => Promise<boolean>;
  loginWithPhone: (phone: string, otp: string) => Promise<boolean>;
  sendOTP: (emailOrPhone: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [otpStore, setOtpStore] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    // Check for stored session
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const sendOTP = async (emailOrPhone: string): Promise<boolean> => {
    // Simulate OTP generation (in production, this would be a backend API call)
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store OTP temporarily
    setOtpStore(prev => ({ ...prev, [emailOrPhone]: otp }));
    
    // Simulate sending email/SMS
    console.log(`OTP for ${emailOrPhone}: ${otp}`);
    alert(`Your OTP is: ${otp}\n\n(In production, this would be sent via email/SMS)`);
    
    return true;
  };

  const login = async (email: string, otp: string): Promise<boolean> => {
    // Verify OTP
    if (otpStore[email] === otp) {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        email,
        name: email.split('@')[0],
        isAdmin: email === 'admin@shopease.com'
      };
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
      
      // Clear OTP
      const newOtpStore = { ...otpStore };
      delete newOtpStore[email];
      setOtpStore(newOtpStore);
      
      return true;
    }
    return false;
  };

  const loginWithPhone = async (phone: string, otp: string): Promise<boolean> => {
    // Verify OTP
    if (otpStore[phone] === otp) {
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        email: `${phone}@phone.user`,
        name: `User ${phone.slice(-4)}`,
        phone,
        isAdmin: phone === '+1234567890'
      };
      setUser(newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
      
      // Clear OTP
      const newOtpStore = { ...otpStore };
      delete newOtpStore[phone];
      setOtpStore(newOtpStore);
      
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        loginWithPhone,
        sendOTP,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
