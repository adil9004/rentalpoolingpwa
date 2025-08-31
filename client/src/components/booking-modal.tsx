import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAuthHeaders } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { type RideWithDriver } from "@shared/schema";

interface BookingModalProps {
  ride: RideWithDriver | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ ride, isOpen, onClose }: BookingModalProps) {
  const [seatsBooked, setSeatsBooked] = useState(1);
  const [pickupLocation, setPickupLocation] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify(bookingData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to book ride");
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookings/my-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rides/search"] });
      
      toast({
        title: "Booking successful!",
        description: "Your ride has been booked. The driver will be notified.",
      });
      
      onClose();
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Booking failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setSeatsBooked(1);
    setPickupLocation("");
    setMessage("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!ride) return;

    const serviceFee = parseFloat(ride.pricePerSeat) * seatsBooked * 0.05; // 5% service fee
    const totalAmount = parseFloat(ride.pricePerSeat) * seatsBooked + serviceFee;

    bookingMutation.mutate({
      rideId: ride.id,
      seatsBooked,
      totalAmount: totalAmount.toFixed(2),
      pickupLocation: pickupLocation || null,
      message: message || null,
    });
  };

  if (!ride) return null;

  const serviceFee = parseFloat(ride.pricePerSeat) * seatsBooked * 0.05;
  const totalAmount = parseFloat(ride.pricePerSeat) * seatsBooked + serviceFee;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="dialog-booking">
        <DialogHeader>
          <DialogTitle className="flex justify-between items-center">
            Book This Ride
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              data-testid="button-close-booking"
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        {/* Ride Summary */}
        <div className="bg-muted/30 rounded-lg p-4 mb-6">
          <div className="flex items-center mb-3">
            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center mr-3">
              <span className="text-primary font-semibold">
                {ride.driver.fullName.charAt(0)}
              </span>
            </div>
            <div>
              <div className="font-medium text-card-foreground" data-testid="text-driver-name">
                {ride.driver.fullName}
              </div>
              <div className="text-sm text-muted-foreground" data-testid="text-vehicle-info">
                {(ride.vehicleInfo as any)?.make} {(ride.vehicleInfo as any)?.model}
              </div>
            </div>
          </div>
          
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Route:</span>
              <span className="text-card-foreground" data-testid="text-route">
                {ride.fromLocation} → {ride.toLocation}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date & Time:</span>
              <span className="text-card-foreground" data-testid="text-datetime">
                {new Date(ride.departureDate).toLocaleDateString()} {ride.departureTime}
              </span>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="seats" className="text-sm font-medium text-card-foreground mb-2">
              Number of Seats
            </Label>
            <Select value={seatsBooked.toString()} onValueChange={(value) => setSeatsBooked(parseInt(value))}>
              <SelectTrigger data-testid="select-seats">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: Math.min(ride.availableSeats, 4) }, (_, i) => (
                  <SelectItem key={i + 1} value={(i + 1).toString()}>
                    {i + 1} Seat{i + 1 > 1 ? 's' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="pickup" className="text-sm font-medium text-card-foreground mb-2">
              Pickup Location (Optional)
            </Label>
            <Input
              id="pickup"
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              placeholder="Specific pickup point"
              data-testid="input-pickup"
            />
          </div>

          <div>
            <Label htmlFor="message" className="text-sm font-medium text-card-foreground mb-2">
              Message to Driver (Optional)
            </Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi! I'd like to book this ride..."
              className="h-20 resize-none"
              data-testid="textarea-message"
            />
          </div>

          {/* Payment Summary */}
          <div className="bg-primary/5 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">Ride Cost ({seatsBooked} seat{seatsBooked > 1 ? 's' : ''}):</span>
              <span className="text-card-foreground" data-testid="text-ride-cost">
                ${(parseFloat(ride.pricePerSeat) * seatsBooked).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-muted-foreground">Service Fee:</span>
              <span className="text-card-foreground" data-testid="text-service-fee">
                ${serviceFee.toFixed(2)}
              </span>
            </div>
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-card-foreground">Total:</span>
                <span className="font-semibold text-primary text-lg" data-testid="text-total">
                  ${totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
              data-testid="button-cancel-booking"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 btn-primary"
              disabled={bookingMutation.isPending}
              data-testid="button-confirm-booking"
            >
              {bookingMutation.isPending ? "Booking..." : "Confirm Booking"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
