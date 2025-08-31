import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { User, Calendar, Star, X, Car } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useAuth, getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { type BookingWithDetails } from "@shared/schema";

export default function Profile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  // Redirect if not logged in
  if (!user) {
    setLocation("/auth");
    return null;
  }

  // Fetch user bookings
  const { data: bookings = [], isLoading: isLoadingBookings } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/bookings/my-bookings"],
  });

  // Fetch user's created rides
  const { data: myRides = [], isLoading: isLoadingRides } = useQuery<any[]>({
    queryKey: ["/api/rides/my-rides"],
  });

  // Cancel booking mutation
  const cancelBookingMutation = useMutation({
    mutationFn: async (bookingId: string) => {
      const response = await fetch(`/api/bookings/${bookingId}/cancel`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to cancel booking");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/my-bookings"] });
      toast({
        title: "Booking cancelled",
        description: "Your booking has been cancelled successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to cancel booking",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: async ({ bookingId, revieweeId, rating, comment }: {
      bookingId: string;
      revieweeId: string;
      rating: number;
      comment: string;
    }) => {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          bookingId,
          revieweeId,
          rating,
          comment,
          reviewType: user?.id === selectedBooking?.ride.driverId ? "driver_to_passenger" : "passenger_to_driver",
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to submit review");
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Review submitted",
        description: "Thank you for your feedback!",
      });
      setIsReviewModalOpen(false);
      setSelectedBooking(null);
      setReviewRating(5);
      setReviewComment("");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to submit review",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCancelBooking = (bookingId: string) => {
    cancelBookingMutation.mutate(bookingId);
  };

  const handleReviewClick = (booking: BookingWithDetails) => {
    setSelectedBooking(booking);
    setIsReviewModalOpen(true);
  };

  const handleSubmitReview = () => {
    if (!selectedBooking) return;

    const revieweeId = user?.id === selectedBooking.ride.driverId 
      ? selectedBooking.passengerId 
      : selectedBooking.ride.driverId;

    submitReviewMutation.mutate({
      bookingId: selectedBooking.id,
      revieweeId,
      rating: reviewRating,
      comment: reviewComment,
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { label: "Completed", variant: "secondary" as const },
      confirmed: { label: "Confirmed", variant: "default" as const },
      pending: { label: "Pending", variant: "secondary" as const },
      cancelled: { label: "Cancelled", variant: "destructive" as const },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    return (
      <Badge variant={config.variant} data-testid={`badge-status-${status}`}>
        {config.label}
      </Badge>
    );
  };

  const renderStars = (rating: string) => {
    const numRating = parseFloat(rating);
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-4 h-4 ${i <= numRating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="pt-16 min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Your Profile</h1>
          <p className="text-xl text-muted-foreground">Manage your account and view ride history</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Sidebar */}
          <div className="lg:col-span-1">
            <Card className="shadow-xl border border-border">
              <CardContent className="p-8">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-3xl text-primary font-semibold">
                      {user.fullName.charAt(0)}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-card-foreground" data-testid="text-user-name">
                    {user.fullName}
                  </h3>
                  <p className="text-muted-foreground" data-testid="text-user-email">
                    {user.email}
                  </p>
                  <div className="flex justify-center items-center mt-2">
                    <div className="flex mr-2">
                      {renderStars(user.rating || "0")}
                    </div>
                    <span className="text-sm text-muted-foreground" data-testid="text-user-rating">
                      {parseFloat(user.rating || "0").toFixed(1)} ({user.reviewCount || 0} reviews)
                    </span>
                  </div>
                </div>

                {/* Stats */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                    <span className="text-muted-foreground">Rides Taken</span>
                    <span className="font-semibold text-card-foreground" data-testid="stat-rides-taken">
                      {bookings.filter((b) => b.status === 'completed').length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                    <span className="text-muted-foreground">Rides Offered</span>
                    <span className="font-semibold text-card-foreground" data-testid="stat-rides-offered">
                      {myRides.length}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                    <span className="text-muted-foreground">Member Since</span>
                    <span className="font-semibold text-card-foreground" data-testid="stat-member-since">
                      {new Date(user.createdAt || new Date()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>

                <Button className="w-full mt-6 btn-primary" data-testid="button-edit-profile">
                  Edit Profile
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card className="shadow-xl border border-border">
              <Tabs defaultValue="history" className="w-full">
                <div className="border-b border-border">
                  <TabsList className="w-full justify-start h-auto bg-transparent p-0">
                    <TabsTrigger 
                      value="history" 
                      className="py-4 px-6 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      data-testid="tab-history"
                    >
                      Ride History
                    </TabsTrigger>
                    <TabsTrigger 
                      value="my-rides" 
                      className="py-4 px-6 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      data-testid="tab-my-rides"
                    >
                      My Rides
                    </TabsTrigger>
                    <TabsTrigger 
                      value="settings" 
                      className="py-4 px-6 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent"
                      data-testid="tab-settings"
                    >
                      Settings
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Ride History Tab */}
                <TabsContent value="history" className="p-8">
                  <div className="space-y-6">
                    {isLoadingBookings ? (
                      <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : bookings.length === 0 ? (
                      <div className="text-center py-12">
                        <Calendar className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No ride history</h3>
                        <p className="text-muted-foreground">You haven't booked any rides yet.</p>
                      </div>
                    ) : (
                      bookings.map((booking) => (
                        <div key={booking.id} className="border border-border rounded-lg p-6" data-testid={`booking-card-${booking.id}`}>
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center mb-2">
                                {getStatusBadge(booking.status || "pending")}
                                <span className="text-sm text-muted-foreground ml-3" data-testid={`booking-date-${booking.id}`}>
                                  {new Date(booking.ride.departureDate || new Date()).toLocaleDateString()}
                                </span>
                              </div>
                              <h4 className="font-semibold text-card-foreground mb-1" data-testid={`booking-route-${booking.id}`}>
                                {booking.ride.fromLocation} → {booking.ride.toLocation}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                Driver: <span className="text-card-foreground" data-testid={`booking-driver-${booking.id}`}>
                                  {booking.ride.driver.fullName}
                                </span>
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-xl font-bold text-primary" data-testid={`booking-amount-${booking.id}`}>
                                ${parseFloat(booking.totalAmount || "0").toFixed(2)}
                              </div>
                              {booking.status === "completed" ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-primary hover:underline mt-1"
                                  onClick={() => handleReviewClick(booking)}
                                  data-testid={`button-review-${booking.id}`}
                                >
                                  Rate & Review
                                </Button>
                              ) : booking.status === "confirmed" || booking.status === "pending" ? (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-destructive hover:underline mt-1"
                                  onClick={() => handleCancelBooking(booking.id)}
                                  disabled={cancelBookingMutation.isPending}
                                  data-testid={`button-cancel-${booking.id}`}
                                >
                                  Cancel Booking
                                </Button>
                              ) : null}
                            </div>
                          </div>
                          
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Calendar className="mr-2 h-4 w-4" />
                            <span data-testid={`booking-time-${booking.id}`}>
                              {booking.ride.departureTime}
                            </span>
                            <span className="mx-4">•</span>
                            <User className="mr-2 h-4 w-4" />
                            <span data-testid={`booking-seats-${booking.id}`}>
                              {booking.seatsBooked} seat{booking.seatsBooked > 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>

                {/* My Rides Tab */}
                <TabsContent value="my-rides" className="p-8">
                  <div className="space-y-6">
                    {isLoadingRides ? (
                      <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                      </div>
                    ) : myRides.length === 0 ? (
                      <div className="text-center py-12">
                        <Car className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-semibold text-foreground mb-2">No rides created</h3>
                        <p className="text-muted-foreground mb-4">You haven't created any rides yet.</p>
                        <Button 
                          className="btn-primary"
                          onClick={() => setLocation("/create-ride")}
                          data-testid="button-create-first-ride"
                        >
                          Create Your First Ride
                        </Button>
                      </div>
                    ) : (
                      myRides.map((ride) => (
                        <div key={ride.id} className="border border-border rounded-lg p-6" data-testid={`my-ride-card-${ride.id}`}>
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <div className="flex items-center mb-2">
                                {getStatusBadge(ride.status)}
                                <span className="text-sm text-muted-foreground ml-3" data-testid={`my-ride-date-${ride.id}`}>
                                  {new Date(ride.departureDate).toLocaleDateString()}
                                </span>
                              </div>
                              <h4 className="font-semibold text-card-foreground mb-1" data-testid={`my-ride-route-${ride.id}`}>
                                {ride.fromLocation} → {ride.toLocation}
                              </h4>
                              <p className="text-sm text-muted-foreground">
                                Price: <span className="text-card-foreground font-medium" data-testid={`my-ride-price-${ride.id}`}>
                                  ${parseFloat(ride.pricePerSeat).toFixed(2)} per seat
                                </span>
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-primary" data-testid={`my-ride-seats-${ride.id}`}>
                                {ride.availableSeats} seats left
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-primary hover:underline mt-1"
                                data-testid={`button-edit-ride-${ride.id}`}
                              >
                                Edit Ride
                              </Button>
                            </div>
                          </div>
                          
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Calendar className="mr-2 h-4 w-4" />
                            <span data-testid={`my-ride-time-${ride.id}`}>
                              {ride.departureTime}
                            </span>
                            <span className="mx-4">•</span>
                            <Car className="mr-2 h-4 w-4" />
                            <span data-testid={`my-ride-vehicle-${ride.id}`}>
                              {ride.vehicleInfo?.make} {ride.vehicleInfo?.model}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </TabsContent>

                {/* Settings Tab */}
                <TabsContent value="settings" className="p-8">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-card-foreground mb-4">Account Information</h3>
                      <div className="grid gap-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-sm text-muted-foreground">Full Name</Label>
                            <p className="font-medium text-card-foreground" data-testid="setting-fullname">{user.fullName}</p>
                          </div>
                          <div>
                            <Label className="text-sm text-muted-foreground">Username</Label>
                            <p className="font-medium text-card-foreground" data-testid="setting-username">{user.username}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-sm text-muted-foreground">Email</Label>
                            <p className="font-medium text-card-foreground" data-testid="setting-email">{user.email}</p>
                          </div>
                          <div>
                            <Label className="text-sm text-muted-foreground">Phone</Label>
                            <p className="font-medium text-card-foreground" data-testid="setting-phone">{user.phone}</p>
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm text-muted-foreground">Role</Label>
                          <p className="font-medium text-card-foreground capitalize" data-testid="setting-role">{user.role}</p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-border">
                      <h3 className="text-lg font-semibold text-card-foreground mb-4">Preferences</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-card-foreground">Email notifications</span>
                          <input type="checkbox" className="rounded border-input text-primary focus:ring-ring" defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-card-foreground">SMS notifications</span>
                          <input type="checkbox" className="rounded border-input text-primary focus:ring-ring" defaultChecked />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-card-foreground">Push notifications</span>
                          <input type="checkbox" className="rounded border-input text-primary focus:ring-ring" defaultChecked />
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          </div>
        </div>

        {/* Review Modal */}
        <Dialog open={isReviewModalOpen} onOpenChange={setIsReviewModalOpen}>
          <DialogContent className="max-w-md" data-testid="dialog-review">
            <DialogHeader>
              <DialogTitle className="flex justify-between items-center">
                Rate & Review
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsReviewModalOpen(false)}
                  data-testid="button-close-review"
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogTitle>
            </DialogHeader>

            {selectedBooking && (
              <div className="space-y-6">
                <div className="bg-muted/30 rounded-lg p-4">
                  <h4 className="font-medium text-card-foreground mb-2">
                    {user?.id === selectedBooking.ride.driverId ? "Rate Passenger" : "Rate Driver"}
                  </h4>
                  <p className="text-sm text-muted-foreground">
                    {selectedBooking.ride.fromLocation} → {selectedBooking.ride.toLocation}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(selectedBooking.ride.departureDate).toLocaleDateString()}
                  </p>
                </div>

                <div>
                  <Label className="text-sm font-medium text-card-foreground mb-3">Rating</Label>
                  <RadioGroup 
                    value={reviewRating.toString()} 
                    onValueChange={(value) => setReviewRating(parseInt(value))}
                    className="flex space-x-4"
                  >
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <div key={rating} className="flex items-center space-x-1">
                        <RadioGroupItem value={rating.toString()} id={`rating-${rating}`} data-testid={`radio-rating-${rating}`} />
                        <Label htmlFor={`rating-${rating}`} className="cursor-pointer">
                          {rating}
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div>
                  <Label htmlFor="review-comment" className="text-sm font-medium text-card-foreground mb-2">
                    Comment (Optional)
                  </Label>
                  <Textarea
                    id="review-comment"
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="h-24 resize-none"
                    data-testid="textarea-review-comment"
                  />
                </div>

                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={() => setIsReviewModalOpen(false)}
                    className="flex-1"
                    data-testid="button-cancel-review"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmitReview}
                    className="flex-1 btn-primary"
                    disabled={submitReviewMutation.isPending}
                    data-testid="button-submit-review"
                  >
                    {submitReviewMutation.isPending ? "Submitting..." : "Submit Review"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
