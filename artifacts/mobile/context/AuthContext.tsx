import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export interface Teacher {
  id: string;
  name: string;
  email: string;
  password: string;
  school: string;
  province: string;
  grade: string;
  subject: string;
  bio: string;
  phone: string;
  tiktok: string;
  otherLinks: string[];
  joinedAt: string;
  profilePhoto?: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  school: string;
  province: string;
  grade: string;
  subject: string;
}

interface AuthContextType {
  user: Teacher | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (data: RegisterData) => Promise<string | null>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<Teacher>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = "teacherhub_users";
const CURRENT_USER_KEY = "teacherhub_current_user";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Teacher | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  async function loadUser() {
    try {
      const userId = await AsyncStorage.getItem(CURRENT_USER_KEY);
      if (userId) {
        const usersJson = await AsyncStorage.getItem(USERS_KEY);
        const users: Teacher[] = usersJson ? JSON.parse(usersJson) : [];
        const found = users.find((u) => u.id === userId);
        if (found) setUser(found);
      }
    } catch {
    } finally {
      setIsLoading(false);
    }
  }

  async function login(email: string, password: string): Promise<string | null> {
    try {
      const usersJson = await AsyncStorage.getItem(USERS_KEY);
      const users: Teacher[] = usersJson ? JSON.parse(usersJson) : [];
      const found = users.find(
        (u) =>
          u.email.toLowerCase() === email.toLowerCase() &&
          u.password === password
      );
      if (!found) return "Invalid email or password.";
      await AsyncStorage.setItem(CURRENT_USER_KEY, found.id);
      setUser(found);
      return null;
    } catch {
      return "Something went wrong. Please try again.";
    }
  }

  async function register(data: RegisterData): Promise<string | null> {
    try {
      const usersJson = await AsyncStorage.getItem(USERS_KEY);
      const users: Teacher[] = usersJson ? JSON.parse(usersJson) : [];
      if (
        users.find(
          (u) => u.email.toLowerCase() === data.email.toLowerCase()
        )
      ) {
        return "An account with this email already exists.";
      }
      const newTeacher: Teacher = {
        id:
          Date.now().toString() +
          Math.random().toString(36).substr(2, 9),
        name: data.name,
        email: data.email,
        password: data.password,
        school: data.school,
        province: data.province,
        grade: data.grade,
        subject: data.subject,
        bio: "",
        phone: "",
        tiktok: "",
        otherLinks: [],
        joinedAt: new Date().toISOString(),
      };
      users.push(newTeacher);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      await AsyncStorage.setItem(CURRENT_USER_KEY, newTeacher.id);
      setUser(newTeacher);
      return null;
    } catch {
      return "Something went wrong. Please try again.";
    }
  }

  async function logout() {
    await AsyncStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
  }

  async function updateProfile(data: Partial<Teacher>) {
    if (!user) return;
    const usersJson = await AsyncStorage.getItem(USERS_KEY);
    const users: Teacher[] = usersJson ? JSON.parse(usersJson) : [];
    const idx = users.findIndex((u) => u.id === user.id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data };
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
      setUser(users[idx]);
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
