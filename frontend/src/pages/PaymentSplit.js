import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { DollarSign, Users, ArrowRight } from "lucide-react";

export default function PaymentSplit({ user }) {
  const navigate = useNavigate();
  const { rideId } = useParams();
  const [totalFare, setTotalFare] = useState("");
  const [splitType, setSplitType] = useState("equal");
  const [passengers, setPassengers] = useState([
    { user_id: user.id, name: user.name, distance_traveled: 10, amount: 0, paid: false },
    { user_id: "mock_user_1", name: "John Doe", distance_traveled: 8, amount: 0, paid: false },
    { user_id: "mock_user_2", name: "Jane Smith", distance_traveled: 10, amount: 0, paid: false }
  ]);
  const [calculated, setCalculated] = useState(false);

  const handleCalculate = async () => {
    if (!totalFare || parseFloat(totalFare) <= 0) {
      toast.error("Please enter a valid fare amount");
      return;
    }

    try {
      const passengerData = splitType === "equal" 
        ? passengers.map(p => ({ user_id: p.user_id, name: p.name }))
        : passengers.map(p => ({ user_id: p.user_id, name: p.name, distance_traveled: p.distance_traveled }));

      const response = await axiosInstance.post(
        `/payment/split?ride_id=${rideId}&total_fare=${parseFloat(totalFare)}`,
        passengerData
      );

      setPassengers(response.data.passengers);
      setCalculated(true);
      toast.success("Payment split calculated!");
    } catch (error) {
      toast.error("Failed to calculate split");
    }
  };

  const handleComplete = () => {
    toast.success("Payment details saved!");
    navigate(`/rating/${rideId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <Card className="glass-card border-0 shadow-2xl max-w-2xl w-full">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <DollarSign className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Split Fare</CardTitle>
          <CardDescription>
            Calculate how much each passenger needs to pay
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Total Fare */}
          <div className="space-y-2">
            <Label htmlFor="total-fare">Total Fare (₹)</Label>
            <Input
              id="total-fare"
              data-testid="total-fare-input"
              type="number"
              placeholder="Enter total fare"
              value={totalFare}
              onChange={(e) => setTotalFare(e.target.value)}
              disabled={calculated}
            />
          </div>

          {/* Split Type */}
          <div className="space-y-3">
            <Label>Split Method</Label>
            <RadioGroup
              value={splitType}
              onValueChange={setSplitType}
              disabled={calculated}
              className="grid grid-cols-2 gap-4"
            >
              <div data-testid="equal-split-option">
                <RadioGroupItem value="equal" id="equal" className="peer sr-only" />
                <Label
                  htmlFor="equal"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-gray-200 bg-white p-4 hover:bg-gray-50 peer-data-[state=checked]:border-emerald-600 peer-data-[state=checked]:bg-emerald-50 peer-disabled:opacity-50 peer-disabled:cursor-not-allowed cursor-pointer smooth-transition"
                >
                  <Users className="w-6 h-6 text-emerald-600 mb-2" />
                  <span className="font-semibold">Equal Split</span>
                  <span className="text-xs text-gray-500 text-center mt-1">
                    Everyone pays the same
                  </span>
                </Label>
              </div>
              <div data-testid="distance-split-option">
                <RadioGroupItem value="distance_based" id="distance" className="peer sr-only" />
                <Label
                  htmlFor="distance"
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-gray-200 bg-white p-4 hover:bg-gray-50 peer-data-[state=checked]:border-teal-600 peer-data-[state=checked]:bg-teal-50 peer-disabled:opacity-50 peer-disabled:cursor-not-allowed cursor-pointer smooth-transition"
                >
                  <ArrowRight className="w-6 h-6 text-teal-600 mb-2" />
                  <span className="font-semibold">Distance Based</span>
                  <span className="text-xs text-gray-500 text-center mt-1">
                    Based on distance traveled
                  </span>
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Passengers List */}
          <div className="space-y-3">
            <Label className="flex items-center">
              <Users className="w-4 h-4 mr-2" />
              Passengers ({passengers.length})
            </Label>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {passengers.map((passenger, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200"
                  data-testid={`passenger-${idx}`}
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500">
                      <AvatarFallback className="text-white text-sm">
                        {passenger.name?.split(' ').map(n => n[0]).join('') || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-gray-800">{passenger.name || "Unknown"}</p>
                      {splitType === "distance_based" && (
                        <p className="text-xs text-gray-500">{passenger.distance_traveled} km</p>
                      )}
                    </div>
                  </div>
                  {calculated && (
                    <div className="text-right">
                      <p className="text-xl font-bold text-emerald-600">₹{passenger.amount}</p>
                      <Badge variant={passenger.paid ? "default" : "secondary"} className="mt-1">
                        {passenger.paid ? "Paid" : "Pending"}
                      </Badge>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          {calculated && (
            <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200 fade-in">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-600">Total Fare:</span>
                <span className="font-semibold text-gray-800">₹{totalFare}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Split Method:</span>
                <Badge variant="outline">
                  {splitType === "equal" ? "Equal Split" : "Distance Based"}
                </Badge>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3">
            {!calculated ? (
              <>
                <Button
                  variant="outline"
                  onClick={() => navigate("/dashboard")}
                  className="flex-1"
                  data-testid="cancel-btn"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCalculate}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                  data-testid="calculate-btn"
                >
                  Calculate Split
                </Button>
              </>
            ) : (
              <Button
                onClick={handleComplete}
                className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                data-testid="complete-payment-btn"
              >
                Continue to Rating
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
