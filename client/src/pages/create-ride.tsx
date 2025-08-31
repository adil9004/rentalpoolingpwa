import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { MapPin, Calendar, Car, Settings, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth, getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

const createRideSchema = z.object({
  fromLocation: z.string().min(1, "Departure location is required"),
  toLocation: z.string().min(1, "Destination is required"),
  departureDate: z.string().min(1, "Departure date is required"),
  departureTime: z.string().min(1, "Departure time is required"),
  availableSeats: z.number().min(1, "At least 1 seat is required").max(8, "Maximum 8 seats allowed"),
  pricePerSeat: z.number().min(1, "Price must be at least $1"),
  vehicleMake: z.string().min(1, "Vehicle make and model is required"),
  vehicleColor: z.string().min(1, "Vehicle color is required"),
  licensePlate: z.string().min(1, "License plate is required"),
  notes: z.string().optional(),
  allowPets: z.boolean(),
  allowSmoking: z.boolean(),
  allowMusic: z.boolean(),
  instantBooking: z.boolean(),
  isRecurring: z.boolean(),
});

type CreateRideFormData = z.infer<typeof createRideSchema>;

export default function CreateRide() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [_, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const form = useForm<CreateRideFormData>({
    resolver: zodResolver(createRideSchema),
    defaultValues: {
      fromLocation: "",
      toLocation: "",
      departureDate: "",
      departureTime: "",
      availableSeats: 1,
      pricePerSeat: 0,
      vehicleMake: "",
      vehicleColor: "",
      licensePlate: "",
      notes: "",
      allowPets: false,
      allowSmoking: false,
      allowMusic: true,
      instantBooking: true,
      isRecurring: false,
    },
  });

  // Redirect if not logged in
  if (!user) {
    setLocation("/auth");
    return null;
  }

  const createRideMutation = useMutation({
    mutationFn: async (rideData: CreateRideFormData) => {
      const response = await fetch("/api/rides", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          fromLocation: rideData.fromLocation,
          toLocation: rideData.toLocation,
          departureDate: new Date(rideData.departureDate).toISOString(),
          departureTime: rideData.departureTime,
          availableSeats: rideData.availableSeats,
          pricePerSeat: rideData.pricePerSeat.toString(),
          vehicleInfo: {
            make: rideData.vehicleMake,
            color: rideData.vehicleColor,
            licensePlate: rideData.licensePlate,
          },
          notes: rideData.notes,
          preferences: {
            allowPets: rideData.allowPets,
            allowSmoking: rideData.allowSmoking,
            allowMusic: rideData.allowMusic,
            instantBooking: rideData.instantBooking,
          },
          isRecurring: rideData.isRecurring,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create ride");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rides/my-rides"] });
      
      toast({
        title: "Ride created!",
        description: "Your ride has been published and is now available for booking.",
      });
      
      setLocation("/profile");
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create ride",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateRideFormData) => {
    createRideMutation.mutate(data);
  };

  return (
    <div className="pt-16 min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">Create a New Ride</h1>
          <p className="text-xl text-muted-foreground">Share your journey and help others reach their destination</p>
        </div>

        <div className="bg-card rounded-2xl shadow-xl border border-border p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Route Information */}
              <div>
                <h3 className="text-xl font-semibold text-card-foreground mb-6 flex items-center">
                  <MapPin className="mr-3 text-primary" />
                  Route Information
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="fromLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departure Location</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input placeholder="Enter departure location" {...field} className="pl-10" data-testid="input-from-location" />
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
                        <FormLabel>Destination</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input placeholder="Enter destination" {...field} className="pl-10" data-testid="input-to-location" />
                            <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Route Preview Placeholder */}
                <div className="mt-6 p-6 bg-muted/30 rounded-lg border-2 border-dashed border-border">
                  <div className="text-center">
                    <Map className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">Route preview will appear here</p>
                    <p className="text-sm text-muted-foreground mt-2">Google Maps integration coming soon</p>
                  </div>
                </div>
              </div>

              {/* Trip Details */}
              <div>
                <h3 className="text-xl font-semibold text-card-foreground mb-6 flex items-center">
                  <Calendar className="mr-3 text-primary" />
                  Trip Details
                </h3>
                
                <div className="grid md:grid-cols-3 gap-6">
                  <FormField
                    control={form.control}
                    name="departureDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-departure-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="departureTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departure Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} data-testid="input-departure-time" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="availableSeats"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Available Seats</FormLabel>
                        <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value?.toString()}>
                          <FormControl>
                            <SelectTrigger data-testid="select-seats">
                              <SelectValue placeholder="Select seats" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="1">1 Seat</SelectItem>
                            <SelectItem value="2">2 Seats</SelectItem>
                            <SelectItem value="3">3 Seats</SelectItem>
                            <SelectItem value="4">4 Seats</SelectItem>
                            <SelectItem value="5">5 Seats</SelectItem>
                            <SelectItem value="6">6 Seats</SelectItem>
                            <SelectItem value="7">7 Seats</SelectItem>
                            <SelectItem value="8">8 Seats</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Recurring Options */}
                <div className="mt-6">
                  <FormField
                    control={form.control}
                    name="isRecurring"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-recurring"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                          <FormLabel>This is a recurring trip</FormLabel>
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Vehicle & Pricing */}
              <div>
                <h3 className="text-xl font-semibold text-card-foreground mb-6 flex items-center">
                  <Car className="mr-3 text-primary" />
                  Vehicle & Pricing
                </h3>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="vehicleMake"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vehicle Make & Model</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Toyota Camry 2022" {...field} data-testid="input-vehicle-make" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="vehicleColor"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Vehicle Color</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Blue" {...field} data-testid="input-vehicle-color" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="licensePlate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>License Plate</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., ABC123" {...field} data-testid="input-license-plate" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="pricePerSeat"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price per Seat ($)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              placeholder="0"
                              {...field}
                              onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                              data-testid="input-price"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="p-4 bg-primary/5 rounded-lg">
                      <h4 className="font-medium text-card-foreground mb-2">Pricing Suggestion</h4>
                      <p className="text-sm text-muted-foreground">
                        Based on distance and fuel costs, we suggest: <span className="font-semibold text-primary">$35-45 per seat</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Options */}
              <div>
                <h3 className="text-xl font-semibold text-card-foreground mb-6 flex items-center">
                  <Settings className="mr-3 text-primary" />
                  Additional Options
                </h3>
                
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Additional Notes (Optional)</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Add any additional information about your ride..."
                            className="h-24 resize-none"
                            {...field}
                            data-testid="textarea-notes"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="allowPets"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-pets"
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">Allow pets</FormLabel>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="allowSmoking"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-smoking"
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">Allow smoking</FormLabel>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="allowMusic"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-music"
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">Music allowed</FormLabel>
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="instantBooking"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="checkbox-instant"
                            />
                          </FormControl>
                          <FormLabel className="text-sm font-normal">Instant booking</FormLabel>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end space-x-4 pt-6">
                <Button 
                  type="button" 
                  variant="outline"
                  data-testid="button-save-draft"
                >
                  Save as Draft
                </Button>
                <Button
                  type="submit"
                  className="btn-primary px-8"
                  disabled={createRideMutation.isPending}
                  data-testid="button-publish"
                >
                  {createRideMutation.isPending ? "Publishing..." : "Publish Ride"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
