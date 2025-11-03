import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Clock, Star, User, Car, Check, X, MessageCircle } from "lucide-react";

export default function ViewMatches({ user }) {
  const navigate = useNavigate();
  const { requestId } = useParams();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(null);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const response = await axiosInstance.get(`/matches/${requestId}`);
      setMatches(response.data);
    } catch (error) {
      toast.error("Failed to fetch matches");
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (match) => {
    setAccepting(match.match_id);
    try {
      await axiosInstance.post(
        `/matches/${match.match_id}/accept?ride_request_id=${requestId}&matched_with=${match.type === 'user' ? match.ride_request.id : match.driver_ride.id}&match_type=${match.type}`
      );
      toast.success("Match accepted! Redirecting to live ride...");
      setTimeout(() => {
        navigate(`/live-ride/${requestId}`);
      }, 1500);
    } catch (error) {
      toast.error("Failed to accept match");
      setAccepting(null);
    }
  };

  const handleReject = async (matchId) => {
    try {
      await axiosInstance.post(`/matches/${matchId}/reject`);
      setMatches(matches.filter(m => m.match_id !== matchId));
      toast.success("Match rejected");
    } catch (error) {
      toast.error("Failed to reject match");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/dashboard")}
          className="mb-6"
          data-testid="back-to-dashboard-btn"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Available Matches</h1>
          <p className="text-gray-600">Found {matches.length} matches for your ride</p>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="loading-spinner mx-auto"></div>
            <p className="text-gray-600 mt-4">Finding best matches...</p>
          </div>
        ) : matches.length === 0 ? (
          <Card className="glass-card border-0">
            <CardContent className="py-12 text-center" data-testid="no-matches-message">
              <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No matches found at the moment</p>
              <Button onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {matches.map((match) => (
              <Card key={match.match_id} className="glass-card border-0 hover:shadow-xl smooth-transition" data-testid={`match-card-${match.match_id}`}>
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Avatar */}
                    <Avatar className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500">
                      <AvatarFallback className="text-white text-xl">
                        {match.type === 'user' 
                          ? match.user.name.split(' ').map(n => n[0]).join('')
                          : match.driver.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-800">
                            {match.type === 'user' ? match.user.name : match.driver.name}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline">
                              {match.type === 'user' ? match.user.branch : match.driver.branch}
                            </Badge>
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 text-yellow-500 fill-current" />
                              <span className="text-sm font-medium">
                                {match.type === 'user' ? match.user.rating : match.driver.rating}
                              </span>
                            </div>
                            {match.type === 'driver' && (
                              <Badge className="bg-gradient-to-r from-teal-600 to-cyan-600">
                                <Car className="w-3 h-3 mr-1" />
                                {match.vehicle.vehicle_type}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Route Info */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4" />
                          <span>
                            {match.type === 'user' 
                              ? `${match.ride_request.pickup_location} → ${match.ride_request.drop_location}`
                              : `${match.driver_ride.pickup_location} → ${match.driver_ride.destination}`}
                          </span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {match.estimated_time} away
                          </span>
                          <span>{match.distance}</span>
                          <span className="font-medium text-emerald-600">Meeting: {match.meeting_point}</span>
                        </div>
                        {match.type === 'user' && (
                          <p className="text-xs text-gray-500 italic">
                            Split cab/auto fare with this rider
                          </p>
                        )}
                        {match.type === 'driver' && (
                          <div className="flex items-center space-x-2 text-sm">
                            <Badge variant="secondary">
                              {match.driver_ride.seats_available} seats available
                            </Badge>
                            <span className="text-gray-600">•</span>
                            <span className="font-semibold text-emerald-600">
                              ₹{match.driver_ride.discounted_price}
                              <span className="line-through text-gray-400 ml-2">₹{match.driver_ride.base_price}</span>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                          onClick={() => handleAccept(match)}
                          disabled={accepting !== null}
                          data-testid={`accept-match-btn-${match.match_id}`}
                        >
                          <Check className="w-4 h-4 mr-1" />
                          {accepting === match.match_id ? "Accepting..." : "Accept"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleReject(match.match_id)}
                          disabled={accepting !== null}
                          data-testid={`reject-match-btn-${match.match_id}`}
                        >
                          <X className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                        <Button size="sm" variant="ghost" data-testid={`message-btn-${match.match_id}`}>
                          <MessageCircle className="w-4 h-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}