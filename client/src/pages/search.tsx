import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MapPin, Clock, Users, Car, Star, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import BookingModal from "@/components/booking-modal";
import { type RideWithDriver } from "@shared/schema";

const searchSchema = z.object({
  fromLocation: z.string().min(1, "From location is required"),
  toLocation: z.string().min(1, "To location is required"),
  departureDate: z.string().min(1, "Departure date is required"),
  passengers: z.string().min(1, "Number of passengers is required"),
});

type SearchFormData = z.infer<typeof searchSchema>;

export default function Search() {
  const [selectedRide, setSelectedRide] = useState<RideWithDriver | null>(null);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [searchParams, setSearchParams] = useState<SearchFormData | null>(null);

  const form = useForm<SearchFormData>({
    resolver: zodResolver(searchSchema),
    defaultValues: {
      fromLocation: "",
      toLocation: "",
      departureDate: "",
      passengers: "1",
    },
  });

  const { data: rides = [], isLoading, error } = useQuery({
    queryKey: ["/api/rides/search", searchParams],
    enabled: !!searchParams,
    queryFn: async () => {
      if (!searchParams) return [];
      
      const params = new URLSearchParams({
        fromLocation: searchParams.fromLocation,
        toLocation: searchParams.toLocation,
        departureDate: searchParams.departureDate,
        passengers: searchParams.passengers,
      });

      const response = await fetch(`/api/rides/search?${params}`);
      if (!response.ok) {
        throw new Error("Failed to search rides");
      }
      return response.json();
    },
  });

  const onSubmit = (data: SearchFormData) => {
    setSearchParams(data);
  };

  const handleBookRide = (ride: RideWithDriver) => {
    setSelectedRide(ride);
    setIsBookingModalOpen(true);
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Find Your Perfect Ride</h1>
          <p className="text-xl text-muted-foreground">Search through available rides and book your journey</p>
        </div>

        {/* Search Form */}
        <div className="bg-card rounded-2xl shadow-xl border border-border p-8 mb-12">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid md:grid-cols-5 gap-4">
              <FormField
                control={form.control}
                name="fromLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>From</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input placeholder="Departure city" {...field} className="pl-10" data-testid="input-from" />
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="toLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>To</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input placeholder="Destination city" {...field} className="pl-10" data-testid="input-to" />
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="departureDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="passengers"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Passengers</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-passengers">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="1">1 Passenger</SelectItem>
                        <SelectItem value="2">2 Passengers</SelectItem>
                        <SelectItem value="3">3 Passengers</SelectItem>
                        <SelectItem value="4">4+ Passengers</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex items-end">
                <Button 
                  type="submit" 
                  className="w-full btn-primary"
                  disabled={form.formState.isSubmitting}
                  data-testid="button-search"
                >
                  <MapPin className="mr-2 h-4 w-4" />
                  Search
                </Button>
              </div>
            </form>
          </Form>
        </div>

        {/* Search Results */}
        {searchParams && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-foreground">
                {isLoading ? "Searching..." : `${rides.length} Available Rides`}
              </h2>
              <div className="flex items-center space-x-4">
                <Select>
                  <SelectTrigger className="w-48" data-testid="select-sort">
                    <SelectValue placeholder="Sort by: Departure Time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="time">Sort by: Departure Time</SelectItem>
                    <SelectItem value="price">Sort by: Price</SelectItem>
                    <SelectItem value="rating">Sort by: Rating</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" data-testid="button-filter">
                  <Filter className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {isLoading && (
              <div className="flex justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            )}

            {error && (
              <div className="text-center py-12">
                <p className="text-destructive">Failed to load rides. Please try again.</p>
              </div>
            )}

            {!isLoading && rides.length === 0 && searchParams && (
              <div className="text-center py-12">
                <Car className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No rides found</h3>
                <p className="text-muted-foreground">
                  Try adjusting your search criteria or check back later for new rides.
                </p>
              </div>
            )}

            {rides.map((ride: RideWithDriver) => (
              <div key={ride.id} className="ride-card bg-card rounded-xl shadow-lg border border-border p-6" data-testid={`ride-card-${ride.id}`}>
                <div className="grid md:grid-cols-4 gap-6 items-center">
                  <div className="md:col-span-2">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mr-4">
                        <span className="text-primary font-semibold">
                          {ride.driver.fullName.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-semibold text-card-foreground" data-testid={`driver-name-${ride.id}`}>
                          {ride.driver.fullName}
                        </h3>
                        <div className="flex items-center">
                          <div className="flex mr-2">
                            {renderStars(ride.driver.rating || "0")}
                          </div>
                          <span className="text-sm text-muted-foreground" data-testid={`driver-rating-${ride.id}`}>
                            {parseFloat(ride.driver.rating || "0").toFixed(1)} ({ride.driver.reviewCount || 0} reviews)
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Clock className="mr-2 h-4 w-4 text-primary" />
                        <span data-testid={`departure-time-${ride.id}`}>{formatTime(ride.departureTime)}</span>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Users className="mr-2 h-4 w-4 text-primary" />
                        <span data-testid={`available-seats-${ride.id}`}>{ride.availableSeats} seats available</span>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Car className="mr-2 h-4 w-4 text-primary" />
                        <span data-testid={`vehicle-info-${ride.id}`}>
                          {(ride.vehicleInfo as any)?.make} {(ride.vehicleInfo as any)?.model}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-1" data-testid={`price-${ride.id}`}>
                      ${parseFloat(ride.pricePerSeat).toFixed(0)}
                    </div>
                    <div className="text-sm text-muted-foreground">per person</div>
                  </div>
                  
                  <div className="flex flex-col space-y-2">
                    <Button 
                      className="btn-primary"
                      onClick={() => handleBookRide(ride)}
                      data-testid={`button-book-${ride.id}`}
                    >
                      Book Ride
                    </Button>
                    <Button variant="ghost" className="text-primary hover:underline text-sm" data-testid={`button-details-${ride.id}`}>
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <BookingModal
        ride={selectedRide}
        isOpen={isBookingModalOpen}
        onClose={() => {
          setIsBookingModalOpen(false);
          setSelectedRide(null);
        }}
      />
    </div>
  );
}
