import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export type UserRole = "user" | "leader" | "admin";

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userRole: UserRole;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, firstName: string, lastName: string) => Promise<void>;
  logout: () => void;
  updateUserRole: (userId: string, role: UserRole) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for stored user on mount
    const storedUser = localStorage.getItem("famlink_user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Mock user data
      // Check if user exists in stored users
      const storedUsers = JSON.parse(localStorage.getItem("famlink_users") || "[]");
      const existingUser = storedUsers.find((u: User) => u.email === email);
      
      if (!existingUser) {
        throw new Error("Invalid credentials");
      }
      
      localStorage.setItem("famlink_user", JSON.stringify(existingUser));
      setUser(existingUser);
      toast.success("Welcome back!");
      navigate("/");
    } catch (error) {
      toast.error("Login failed. Please try again.");
      throw error;
    }
  };

  const signup = async (email: string, password: string, firstName: string, lastName: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get existing users
      const storedUsers = JSON.parse(localStorage.getItem("famlink_users") || "[]");
      
      // Check if email already exists
      if (storedUsers.some((u: User) => u.email === email)) {
        toast.error("Email already registered");
        throw new Error("Email already exists");
      }
      
      const newUser: User = {
        id: Date.now().toString(),
        email,
        firstName,
        lastName,
        userRole: storedUsers.length === 0 ? "admin" : "user" // First user is admin
      };
      
      // Store in users list
      storedUsers.push(newUser);
      localStorage.setItem("famlink_users", JSON.stringify(storedUsers));
      
      // Set as current user
      localStorage.setItem("famlink_user", JSON.stringify(newUser));
      setUser(newUser);
      toast.success("Account created successfully!");
      navigate("/");
    } catch (error) {
      toast.error("Signup failed. Please try again.");
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("famlink_user");
    setUser(null);
    toast.success("Logged out successfully");
    navigate("/auth");
  };

  const updateUserRole = (userId: string, role: UserRole) => {
    const storedUsers = JSON.parse(localStorage.getItem("famlink_users") || "[]");
    const userIndex = storedUsers.findIndex((u: User) => u.id === userId);
    
    if (userIndex !== -1) {
      storedUsers[userIndex].userRole = role;
      localStorage.setItem("famlink_users", JSON.stringify(storedUsers));
      
      // Update current user if they're the one being updated
      if (user?.id === userId) {
        const updatedUser = { ...user, userRole: role };
        setUser(updatedUser);
        localStorage.setItem("famlink_user", JSON.stringify(updatedUser));
      }
      
      toast.success("User role updated successfully");
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, updateUserRole, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
