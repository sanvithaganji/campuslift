import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { ArrowLeft, Search } from "lucide-react";

export default function RideRequest({ user }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    pickup_location: "",
    drop_location: "",
    departure_time: "",
    ride_type: location.state?.rideType || "Ride Sharing",
    timing_type: "Now",
    wait_time_minutes: 5,
    vehicle_preference: "Any",
    gender_preference: "Any",
    seats_needed: 1
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axiosInstance.post(
        `/ride-requests?user_id=${user.id}`,
        formData
      );
      toast.success("Ride request created! Finding matches...");
      navigate(`/matches/${response.data.id}`);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Failed to create ride request");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
          data-testid="back-to-dashboard-btn"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <Card className="glass-card border-0 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-2xl">Create Ride Request</CardTitle>
            <CardDescription>
              Fill in the details to find your perfect match
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Ride Type */}
              <div className="space-y-3">
                <Label>Ride Type</Label>
                <RadioGroup
                  value={formData.ride_type}
                  onValueChange={(value) => setFormData({...formData, ride_type: value})}
                  className="grid grid-cols-2 gap-4"
                >
                  <div data-testid="ride-sharing-option">
                    <RadioGroupItem value="Ride Sharing" id="ride-sharing" className="peer sr-only" />
                    <Label
                      htmlFor="ride-sharing"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-gray-200 bg-white p-4 hover:bg-gray-50 peer-data-[state=checked]:border-emerald-600 peer-data-[state=checked]:bg-emerald-50 cursor-pointer smooth-transition"
                    >
                      <span className="font-semibold">Ride Sharing</span>
                      <span className="text-xs text-gray-500 text-center mt-1">Split cab/auto fare</span>
                    </Label>
                  </div>
                  <div data-testid="vehicle-pooling-option">
                    <RadioGroupItem value="Vehicle Pooling" id="vehicle-pooling" className="peer sr-only" />
                    <Label
                      htmlFor="vehicle-pooling"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-gray-200 bg-white p-4 hover:bg-gray-50 peer-data-[state=checked]:border-teal-600 peer-data-[state=checked]:bg-teal-50 cursor-pointer smooth-transition"
                    >
                      <span className="font-semibold">Vehicle Pooling</span>
                      <span className="text-xs text-gray-500 text-center mt-1">Join a driver</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Timing Type */}
              <div className="space-y-3">
                <Label>When do you need the ride?</Label>
                <RadioGroup
                  value={formData.timing_type}
                  onValueChange={(value) => setFormData({...formData, timing_type: value})}
                  className="grid grid-cols-2 gap-4"
                >
                  <div data-testid="now-option">
                    <RadioGroupItem value="Now" id="now" className="peer sr-only" />
                    <Label
                      htmlFor="now"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-gray-200 bg-white p-4 hover:bg-gray-50 peer-data-[state=checked]:border-emerald-600 peer-data-[state=checked]:bg-emerald-50 cursor-pointer smooth-transition"
                    >
                      <span className="font-semibold">Now</span>
                      <span className="text-xs text-gray-500 text-center mt-1">Find ride immediately</span>
                    </Label>
                  </div>
                  <div data-testid="scheduled-option">
                    <RadioGroupItem value="Scheduled" id="scheduled" className="peer sr-only" />
                    <Label
                      htmlFor="scheduled"
                      className="flex flex-col items-center justify-center rounded-lg border-2 border-gray-200 bg-white p-4 hover:bg-gray-50 peer-data-[state=checked]:border-emerald-600 peer-data-[state=checked]:bg-emerald-50 cursor-pointer smooth-transition"
                    >
                      <span className="font-semibold">Scheduled</span>
                      <span className="text-xs text-gray-500 text-center mt-1">Book for later</span>
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {/* Locations */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="pickup">Pickup Location</Label>
                  <Input
                    id="pickup"
                    data-testid="pickup-location-input"
                    placeholder="Enter pickup location"
                    value={formData.pickup_location}
                    onChange={(e) => setFormData({...formData, pickup_location: e.target.value})}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="drop">Drop Location</Label>
                  <Input
                    id="drop"
                    data-testid="drop-location-input"
                    placeholder="Enter drop location"
                    value={formData.drop_location}
                    onChange={(e) => setFormData({...formData, drop_location: e.target.value})}
                    required
                  />
                </div>
              </div>

              {/* Departure Time */}
              <div className="space-y-2">
                <Label htmlFor="departure-time">
                  {formData.timing_type === "Scheduled" ? "Schedule Departure Time" : "Departure Time (Optional)"}
                </Label>
                <Input
                  id="departure-time"
                  data-testid="departure-time-input"
                  type="datetime-local"
                  value={formData.departure_time}
                  onChange={(e) => setFormData({...formData, departure_time: e.target.value})}
                  required={formData.timing_type === "Scheduled"}
                />
              </div>

              {/* Wait Time */}
              {formData.timing_type === "Now" && (
                <div className="space-y-2 fade-in">
                  <Label htmlFor="wait-time">Wait Time (minutes)</Label>
                  <Select
                    value={formData.wait_time_minutes.toString()}
                    onValueChange={(value) => setFormData({...formData, wait_time_minutes: parseInt(value)})}
                  >
                    <SelectTrigger data-testid="wait-time-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 minutes</SelectItem>
                      <SelectItem value="10">10 minutes</SelectItem>
                      <SelectItem value="15">15 minutes</SelectItem>
                      <SelectItem value="20">20 minutes</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500">How long can you wait for other riders?</p>
                </div>
              )}

              {/* Preferences */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle-pref">Vehicle Preference</Label>
                  <Select
                    value={formData.vehicle_preference}
                    onValueChange={(value) => setFormData({...formData, vehicle_preference: value})}
                  >
                    <SelectTrigger data-testid="vehicle-preference-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Any">Any</SelectItem>
                      <SelectItem value="Car">Car</SelectItem>
                      <SelectItem value="Bike">Bike</SelectItem>
                      <SelectItem value="Auto">Auto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender-pref">Gender Preference</Label>
                  <Select
                    value={formData.gender_preference}
                    onValueChange={(value) => setFormData({...formData, gender_preference: value})}
                  >
                    <SelectTrigger data-testid="gender-preference-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Any">Any</SelectItem>
                      <SelectItem value="Same Gender Only">Same Gender Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Seats Needed */}
              <div className="space-y-2">
                <Label htmlFor="seats">Seats Needed</Label>
                <Select
                  value={formData.seats_needed.toString()}
                  onValueChange={(value) => setFormData({...formData, seats_needed: parseInt(value)})}
                >
                  <SelectTrigger data-testid="seats-needed-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="3">3</SelectItem>
                    <SelectItem value="4">4</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                disabled={isLoading}
                data-testid="find-matches-btn"
              >
                <Search className="w-4 h-4 mr-2" />
                {isLoading ? "Finding Matches..." : "Find Matches"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}