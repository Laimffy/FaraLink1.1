import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import ConsentBanner from "@/components/ConsentBanner";
import SplashScreen from "@/pages/SplashScreen";
import Login from "@/pages/Login";
import GatewaySelector from "@/pages/GatewaySelector";
import Dashboard from "@/pages/Dashboard";
import Features from "@/pages/Features";
import AboutUs from "@/pages/AboutUs";
import Me from "@/pages/Me";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loadingUser } = useApp();
  if (loadingUser) return <div className="flex min-h-dvh items-center justify-center bg-pine-900" />;
  if (!user) return <Navigate to="/login" />;
  return <>{children}</>;
}

export default function App() {
  const { user, loadingUser } = useApp();

  if (loadingUser) {
    return <div className="flex min-h-dvh items-center justify-center bg-pine-900" />;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<SplashScreen />} />
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/gateways" />} />
        <Route
          path="/gateways"
          element={
            <ProtectedRoute>
              <GatewaySelector />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/features"
          element={
            <ProtectedRoute>
              <Features />
            </ProtectedRoute>
          }
        />
        <Route
          path="/about"
          element={
            <ProtectedRoute>
              <AboutUs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/me"
          element={
            <ProtectedRoute>
              <Me />
            </ProtectedRoute>
          }
        />
      </Routes>
      <ConsentBanner />
    </BrowserRouter>
  );
}
