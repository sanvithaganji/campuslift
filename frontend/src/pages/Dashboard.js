import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { Car, MapPin, Clock, Star, Leaf, Plus, User, LogOut, TrendingUp } from "lucide-react";

export default function Dashboard({ user, onLogout }) {
  const navigate = useNavigate();
  const [recentRides, setRecentRides] = useState([]);
  const [ecoStats, setEcoStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [ridesRes, ecoRes] = await Promise.all([
        axiosInstance.get(`/ride-requests/user/${user.id}`),
        axiosInstance.get(`/eco-stats/${user.id}`)
      ]);
      setRecentRides(ridesRes.data);
      setEcoStats(ecoRes.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRide = (type) => {
    navigate("/ride-request", { state: { rideType: type } });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Car className="w-8 h-8 text-emerald-600" />
            <h1 className="text-2xl font-bold text-gray-800">CampusLift</h1>
          </div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/profile")}
              data-testid="profile-btn"
            >
              <User className="w-4 h-4 mr-2" />
              Profile
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogout}
              data-testid="logout-btn"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8 fade-in">
          <div className="flex items-center space-x-4 mb-2">
            <Avatar className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500">
              <AvatarFallback className="text-white text-xl font-semibold">
                {user.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Welcome, {user.name}!</h2>
              <p className="text-gray-600">{user.branch} • {user.year} • {user.college_id}</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="glass-card border-0 hover:scale-105 smooth-transition" data-testid="total-rides-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Rides</p>
                  <p className="text-3xl font-bold text-gray-800">{ecoStats?.total_rides || 0}</p>
                </div>
                <Car className="w-10 h-10 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 hover:scale-105 smooth-transition" data-testid="rating-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Rating</p>
                  <div className="flex items-center space-x-2">
                    <p className="text-3xl font-bold text-gray-800">{user.rating}</p>
                    <Star className="w-6 h-6 text-yellow-500 fill-current" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="glass-card border-0 hover:scale-105 smooth-transition" data-testid="eco-points-card">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Eco Points</p>
                  <p className="text-3xl font-bold text-emerald-600">{ecoStats?.eco_points || 0}</p>
                </div>
                <Leaf className="w-10 h-10 text-emerald-600" />
              </div>
            </CardContent>
          </Card>
          <Card 
            className="glass-card border-0 hover:scale-105 smooth-transition cursor-pointer" 
            onClick={() => navigate("/eco-dashboard")}
            data-testid="eco-rank-card"
          >
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Eco Rank</p>
                  <p className="text-lg font-bold text-teal-600">{ecoStats?.rank || "Beginner"}</p>
                </div>
                <TrendingUp className="w-10 h-10 text-teal-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card className="glass-card border-0 hover:scale-102 smooth-transition cursor-pointer" onClick={() => handleCreateRide("Ride Sharing")} data-testid="ride-sharing-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="w-6 h-6 text-emerald-600" />
                <span>Ride Sharing</span>
              </CardTitle>
              <CardDescription>
                Find students traveling on similar routes and share your commute
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700" data-testid="start-ride-sharing-btn">
                <Plus className="w-4 h-4 mr-2" />
                Start Ride Sharing
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 hover:scale-102 smooth-transition cursor-pointer" onClick={() => handleCreateRide("Vehicle Pooling")} data-testid="vehicle-pooling-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Car className="w-6 h-6 text-teal-600" />
                <span>Vehicle Pooling</span>
              </CardTitle>
              <CardDescription>
                Join a verified driver's ride or offer your own vehicle for pooling
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700" data-testid="start-vehicle-pooling-btn">
                <Plus className="w-4 h-4 mr-2" />
                Start Vehicle Pooling
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Recent Rides */}
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle>Recent Rides</CardTitle>
            <CardDescription>Your recent ride requests and activities</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <div className="loading-spinner mx-auto"></div>
              </div>
            ) : recentRides.length === 0 ? (
              <div className="text-center py-12" data-testid="no-rides-message">
                <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No rides yet. Start your first ride!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentRides.slice(0, 5).map((ride) => (
                  <div
                    key={ride.id}
                    className="p-4 bg-white/50 rounded-xl border border-gray-200 hover:bg-white/80 smooth-transition"
                    data-testid={`ride-item-${ride.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge variant={ride.status === "completed" ? "default" : "secondary"}>
                            {ride.status}
                          </Badge>
                          <Badge variant="outline">{ride.ride_type}</Badge>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <MapPin className="w-4 h-4 mr-1" />
                            {ride.pickup_location} → {ride.drop_location}
                          </span>
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {new Date(ride.departure_time).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      {ride.status === "pending" && (
                        <Button
                          size="sm"
                          onClick={() => navigate(`/matches/${ride.id}`)}
                          data-testid={`view-matches-btn-${ride.id}`}
                        >
                          View Matches
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}