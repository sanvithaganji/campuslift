import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { axiosInstance } from "../App";
import { ArrowLeft, Leaf, Droplet, Wind, TreeDeciduous, Award, TrendingUp } from "lucide-react";

export default function EcoDashboard({ user }) {
  const navigate = useNavigate();
  const [ecoStats, setEcoStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEcoStats();
  }, []);

  const fetchEcoStats = async () => {
    try {
      const response = await axiosInstance.get(`/eco-stats/${user.id}`);
      setEcoStats(response.data);
    } catch (error) {
      console.error("Failed to fetch eco stats");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  const pointsToNextLevel = 500 - (ecoStats.eco_points % 500);
  const progressPercent = (ecoStats.eco_points % 500) / 5;

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
          data-testid="back-to-dashboard-btn"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full mb-4">
            <Leaf className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Eco Impact Dashboard</h1>
          <p className="text-gray-600">Your contribution to a sustainable future</p>
        </div>

        {/* Rank Card */}
        <Card className="glass-card border-0 mb-8" data-testid="rank-card">
          <CardContent className="pt-6">
            <div className="text-center">
              <Badge className="mb-3 text-lg px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600">
                <Award className="w-5 h-5 mr-2" />
                {ecoStats.rank}
              </Badge>
              <div className="flex items-center justify-center space-x-4 mb-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-emerald-600">{ecoStats.eco_points}</p>
                  <p className="text-sm text-gray-600">Eco Points</p>
                </div>
                <div className="h-12 w-px bg-gray-300"></div>
                <div className="text-center">
                  <p className="text-4xl font-bold text-teal-600">{ecoStats.total_rides}</p>
                  <p className="text-sm text-gray-600">Total Rides</p>
                </div>
              </div>
              <div className="max-w-md mx-auto">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Progress to next level</span>
                  <span>{pointsToNextLevel} points</span>
                </div>
                <Progress value={progressPercent} className="h-3" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Impact Stats */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card className="glass-card border-0 hover:scale-105 smooth-transition" data-testid="fuel-saved-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Droplet className="w-6 h-6 text-blue-600" />
                <span>Fuel Saved</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-blue-600 mb-2">{ecoStats.fuel_saved_liters}L</p>
              <p className="text-sm text-gray-600">Equivalent to fueling a car for multiple trips</p>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 hover:scale-105 smooth-transition" data-testid="co2-reduced-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Wind className="w-6 h-6 text-cyan-600" />
                <span>CO₂ Reduced</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-cyan-600 mb-2">{ecoStats.co2_reduced_kg}kg</p>
              <p className="text-sm text-gray-600">Carbon emissions prevented from entering atmosphere</p>
            </CardContent>
          </Card>

          <Card className="glass-card border-0 hover:scale-105 smooth-transition" data-testid="trees-equivalent-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TreeDeciduous className="w-6 h-6 text-green-600" />
                <span>Trees Equivalent</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-600 mb-2">{ecoStats.trees_equivalent}</p>
              <p className="text-sm text-gray-600">Annual CO₂ absorption by trees</p>
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        <Card className="glass-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="w-6 h-6" />
              <span>Achievements</span>
            </CardTitle>
            <CardDescription>Milestones you've unlocked</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Leaf, title: "First Ride", unlocked: ecoStats.total_rides >= 1 },
                { icon: TrendingUp, title: "10 Rides", unlocked: ecoStats.total_rides >= 10 },
                { icon: Award, title: "Eco Warrior", unlocked: ecoStats.total_rides >= 20 },
                { icon: TreeDeciduous, title: "Planet Saver", unlocked: ecoStats.total_rides >= 50 },
              ].map((achievement, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl text-center smooth-transition ${
                    achievement.unlocked
                      ? 'bg-gradient-to-br from-emerald-100 to-teal-100 border-2 border-emerald-300'
                      : 'bg-gray-100 opacity-50'
                  }`}
                  data-testid={`achievement-${idx}`}
                >
                  <achievement.icon
                    className={`w-8 h-8 mx-auto mb-2 ${
                      achievement.unlocked ? 'text-emerald-600' : 'text-gray-400'
                    }`}
                  />
                  <p className="text-sm font-medium">{achievement.title}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}