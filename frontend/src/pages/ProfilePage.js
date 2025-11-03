import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { ArrowLeft, User, Star, Phone, Mail, GraduationCap, Car } from "lucide-react";

export default function ProfilePage({ user, onLogout }) {
  const navigate = useNavigate();
  const [isDriver, setIsDriver] = useState(user.is_driver || false);
  const [updating, setUpdating] = useState(false);

  const handleDriverToggle = async (checked) => {
    setUpdating(true);
    try {
      await axiosInstance.put(`/users/${user.id}/driver-status?is_driver=${checked}`);
      setIsDriver(checked);
      toast.success(checked ? "Driver mode enabled" : "Driver mode disabled");
      user.is_driver = checked;
      localStorage.setItem("user", JSON.stringify(user));
    } catch (error) {
      toast.error("Failed to update driver status");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
          data-testid="back-to-dashboard-btn"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="space-y-6">
          {/* Profile Header */}
          <Card className="glass-card border-0">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-6">
                <Avatar className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-500">
                  <AvatarFallback className="text-white text-3xl font-semibold">
                    {user.name.split(' ').map(n => n[0]).join('')}
                  </AvatarFallback>
                </Avatar>
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">{user.name}</h1>
                    <div className="flex items-center space-x-3 mb-3">
                      <Badge variant="outline">{user.gender}</Badge>
                      <Badge variant="outline">{user.branch}</Badge>
                      <Badge variant="outline">{user.year}</Badge>
                      {isDriver && <Badge className="bg-gradient-to-r from-teal-600 to-cyan-600">Driver</Badge>}
                    </div>
                    <div className="flex items-center space-x-2">
                      <Star className="w-5 h-5 text-yellow-500 fill-current" />
                      <span className="text-xl font-semibold text-gray-800">{user.rating}</span>
                      <span className="text-gray-600">({user.total_rides || 0} rides)</span>
                    </div>
                  </div>
              </div>
            </CardContent>
          </Card>

          {/* Contact Info */}
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="font-medium text-gray-800">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-medium text-gray-800">{user.phone}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <GraduationCap className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm text-gray-600">College ID</p>
                  <p className="font-medium text-gray-800">{user.college_id}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Driver Settings */}
          <Card className="glass-card border-0">
            <CardHeader>
              <CardTitle>Driver Settings</CardTitle>
              <CardDescription>
                Enable driver mode to offer rides and earn money
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Car className="w-5 h-5 text-gray-500" />
                  <Label htmlFor="driver-mode" className="font-medium cursor-pointer">
                    Enable Driver Mode
                  </Label>
                </div>
                <Switch
                  id="driver-mode"
                  checked={isDriver}
                  onCheckedChange={handleDriverToggle}
                  disabled={updating}
                  data-testid="driver-mode-switch"
                />
              </div>
              {isDriver && (
                <div className="mt-4 p-4 bg-teal-50 rounded-lg fade-in">
                  <p className="text-sm text-teal-800">
                    Driver mode is active! You can now register your vehicle and offer pooling rides.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="glass-card border-0">
            <CardContent className="pt-6">
              <Button
                variant="destructive"
                className="w-full"
                onClick={onLogout}
                data-testid="logout-btn"
              >
                Logout
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}