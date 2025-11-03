import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { axiosInstance } from "../App";
import { toast } from "sonner";
import { Star, ThumbsUp } from "lucide-react";

export default function RatingPage({ user }) {
  const navigate = useNavigate();
  const { rideId } = useParams();
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Mock: In real app, fetch the other user's ID from the ride
  const otherUserId = "mock_other_user_id";

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setSubmitting(true);
    try {
      await axiosInstance.post(
        `/ratings?rated_by=${user.id}`,
        {
          ride_id: rideId,
          rated_user: otherUserId,
          rating,
          feedback
        }
      );
      toast.success("Thank you for your feedback!");
      navigate("/dashboard");
    } catch (error) {
      toast.error("Failed to submit rating");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
      <Card className="glass-card border-0 shadow-2xl max-w-lg w-full">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <ThumbsUp className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl">Rate Your Ride</CardTitle>
          <CardDescription>
            Help us maintain a safe and reliable community
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Rating Stars */}
          <div className="text-center" data-testid="rating-section">
            <p className="text-sm text-gray-600 mb-3">How was your experience?</p>
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="smooth-transition hover:scale-110"
                  data-testid={`star-${star}`}
                >
                  <Star
                    className={`w-12 h-12 ${
                      star <= rating
                        ? 'text-yellow-500 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            {rating > 0 && (
              <p className="text-emerald-600 font-medium mt-2 fade-in">
                {rating === 5 && "Excellent!"}
                {rating === 4 && "Great!"}
                {rating === 3 && "Good"}
                {rating === 2 && "Fair"}
                {rating === 1 && "Poor"}
              </p>
            )}
          </div>

          {/* Feedback */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Additional Feedback (Optional)
            </label>
            <Textarea
              placeholder="Share your experience..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              rows={4}
              data-testid="feedback-textarea"
            />
          </div>

          {/* Actions */}
          <div className="flex space-x-3">
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
              className="flex-1"
              data-testid="skip-btn"
            >
              Skip
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700"
              data-testid="submit-rating-btn"
            >
              {submitting ? "Submitting..." : "Submit Rating"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}