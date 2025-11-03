import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { MapPin, Clock, AlertTriangle, MessageCircle, Send, Navigation } from "lucide-react";

export default function LiveRide({ user }) {
  const navigate = useNavigate();
  const { rideId } = useParams();
  const [tracking, setTracking] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");

  useEffect(() => {
    fetchTrackingData();
    fetchMessages();
    const interval = setInterval(fetchTrackingData, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchTrackingData = async () => {
    try {
      const response = await axiosInstance.get(`/tracking/${rideId}`);
      setTracking(response.data);
    } catch (error) {
      console.error("Failed to fetch tracking data");
    }
  };

  const fetchMessages = async () => {
    try {
      const response = await axiosInstance.get(`/chat/${rideId}`);
      setMessages(response.data);
    } catch (error) {
      console.error("Failed to fetch messages");
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return;

    try {
      await axiosInstance.post("/chat", {
        ride_id: rideId,
        sender_id: user.id,
        message: newMessage
      });
      setNewMessage("");
      fetchMessages();
    } catch (error) {
      toast.error("Failed to send message");
    }
  };

  const handleEmergency = async () => {
    try {
      await axiosInstance.post("/emergency", {
        user_id: user.id,
        ride_id: rideId,
        location: tracking ? `${tracking.current_location.lat}, ${tracking.current_location.lng}` : "Unknown",
        alert_type: "Emergency"
      });
      toast.success("Emergency alert sent! Help is on the way.");
    } catch (error) {
      toast.error("Failed to send emergency alert");
    }
  };

  const handleCompleteRide = () => {
    navigate(`/payment/${rideId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50">
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Live Ride Tracking</h1>
          <p className="text-gray-600">Your ride is in progress</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Tracking Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Map Placeholder */}
            <Card className="glass-card border-0" data-testid="map-card">
              <CardContent className="p-0">
                <div className="relative h-80 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl overflow-hidden">
                  {/* Mock Map */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <Navigation className="w-16 h-16 text-emerald-600 mx-auto mb-4 pulse-animation" />
                      <p className="text-gray-600 font-medium">Live GPS Tracking Active</p>
                      <p className="text-sm text-gray-500 mt-2">
                        {tracking && `Current Speed: ${tracking.speed_kmph} km/h`}
                      </p>
                    </div>
                  </div>
                  {/* Location Marker */}
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <MapPin className="w-8 h-8 text-red-500 drop-shadow-lg animate-bounce" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Ride Stats */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="glass-card border-0" data-testid="eta-card">
                <CardContent className="pt-6 text-center">
                  <Clock className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-800">{tracking?.eta_minutes || 0}</p>
                  <p className="text-sm text-gray-600">Minutes ETA</p>
                </CardContent>
              </Card>
              <Card className="glass-card border-0" data-testid="distance-card">
                <CardContent className="pt-6 text-center">
                  <Navigation className="w-8 h-8 text-teal-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-800">{tracking?.distance_remaining_km || 0}</p>
                  <p className="text-sm text-gray-600">km remaining</p>
                </CardContent>
              </Card>
              <Card className="glass-card border-0" data-testid="speed-card">
                <CardContent className="pt-6 text-center">
                  <MapPin className="w-8 h-8 text-cyan-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-800">{tracking?.speed_kmph || 0}</p>
                  <p className="text-sm text-gray-600">km/h speed</p>
                </CardContent>
              </Card>
            </div>

            {/* Actions */}
            <div className="flex space-x-4">
              <Button
                className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
                onClick={handleCompleteRide}
                data-testid="complete-ride-btn"
              >
                Complete Ride
              </Button>
              <Button
                variant="destructive"
                onClick={handleEmergency}
                data-testid="emergency-btn"
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                Emergency
              </Button>
            </div>
          </div>

          {/* Right: Chat */}
          <div className="lg:col-span-1">
            <Card className="glass-card border-0 h-full flex flex-col" data-testid="chat-card">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Chat
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1 flex flex-col">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto space-y-3 mb-4 max-h-96">
                  {messages.length === 0 ? (
                    <p className="text-center text-gray-500 text-sm" data-testid="no-messages">No messages yet</p>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender_id === user.id ? 'justify-end' : 'justify-start'}`}
                        data-testid={`message-${msg.id}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-xl px-4 py-2 ${
                            msg.sender_id === user.id
                              ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
                              : 'bg-white text-gray-800'
                          }`}
                        >
                          <p className="text-sm">{msg.message}</p>
                          <p className="text-xs mt-1 opacity-70">
                            {new Date(msg.timestamp).toLocaleTimeString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Input */}
                <div className="flex space-x-2">
                  <Input
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    data-testid="chat-input"
                  />
                  <Button
                    size="icon"
                    className="bg-gradient-to-r from-emerald-600 to-teal-600"
                    onClick={handleSendMessage}
                    data-testid="send-message-btn"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}