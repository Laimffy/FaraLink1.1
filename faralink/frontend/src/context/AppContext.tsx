import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { api, getToken, setToken } from "@/api/client";
import type { UserProfile, Gateway } from "@/types";

interface AppContextValue {
  user: UserProfile | null;
  loadingUser: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, farmName: string) => Promise<void>;
  logout: () => void;
  selectedGateway: Gateway | null;
  setSelectedGateway: (g: Gateway | null) => void;
  isOnline: boolean;
  consentAccepted: boolean;
  acceptConsent: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [selectedGateway, setSelectedGateway] = useState<Gateway | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [consentAccepted, setConsentAccepted] = useState(
    localStorage.getItem("faralink_consent") === "true"
  );

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    (async () => {
      if (!getToken()) {
        setLoadingUser(false);
        return;
      }
      try {
        const me = await api.get<UserProfile>("/auth/me");
        setUser(me);
      } catch {
        setToken(null);
      } finally {
        setLoadingUser(false);
      }
    })();
  }, []);

  async function login(email: string, password: string) {
    const res = await api.post<{ user: UserProfile; access_token: string }>("/auth/login", {
      email,
      password,
    });
    setToken(res.access_token);
    setUser(res.user);
  }

  async function register(email: string, password: string, fullName: string, farmName: string) {
    const res = await api.post<{ user: UserProfile; access_token: string }>("/auth/register", {
      email,
      password,
      full_name: fullName,
      farm_name: farmName,
    });
    setToken(res.access_token);
    setUser(res.user);
  }

  function logout() {
    setToken(null);
    setUser(null);
    setSelectedGateway(null);
  }

  function acceptConsent() {
    localStorage.setItem("faralink_consent", "true");
    setConsentAccepted(true);
  }

  return (
    <AppContext.Provider
      value={{
        user,
        loadingUser,
        login,
        register,
        logout,
        selectedGateway,
        setSelectedGateway,
        isOnline,
        consentAccepted,
        acceptConsent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
