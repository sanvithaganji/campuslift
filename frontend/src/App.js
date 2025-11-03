import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import RideRequest from "./pages/RideRequest";
import ViewMatches from "./pages/ViewMatches";
import LiveRide from "./pages/LiveRide";
import PaymentSplit from "./pages/PaymentSplit";
import RatingPage from "./pages/RatingPage";
import ProfilePage from "./pages/ProfilePage";
import EcoDashboard from "./pages/EcoDashboard";
import { Toaster } from "@/components/ui/sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const axiosInstance = axios.create({
  baseURL: API,
});

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="App">
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              user ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <LoginPage onLogin={handleLogin} />
              )
            }
          />
          <Route
            path="/dashboard"
            element={
              user ? (
                <Dashboard user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/ride-request"
            element={
              user ? (
                <RideRequest user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/matches/:requestId"
            element={
              user ? (
                <ViewMatches user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/live-ride/:rideId"
            element={
              user ? (
                <LiveRide user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/payment/:rideId"
            element={
              user ? (
                <PaymentSplit user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/rating/:rideId"
            element={
              user ? (
                <RatingPage user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/profile"
            element={
              user ? (
                <ProfilePage user={user} onLogout={handleLogout} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
          <Route
            path="/eco-dashboard"
            element={
              user ? (
                <EcoDashboard user={user} />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;