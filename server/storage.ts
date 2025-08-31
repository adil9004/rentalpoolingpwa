import { type User, type InsertUser, type Ride, type InsertRide, type Booking, type InsertBooking, type Review, type InsertReview, type RideWithDriver, type BookingWithDetails, type AuthUser } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;

  // Ride operations
  createRide(ride: InsertRide): Promise<Ride>;
  getRide(id: string): Promise<Ride | undefined>;
  getRideWithDriver(id: string): Promise<RideWithDriver | undefined>;
  searchRides(fromLocation: string, toLocation: string, departureDate: string, passengers: number): Promise<RideWithDriver[]>;
  getUserRides(userId: string): Promise<RideWithDriver[]>;
  updateRide(id: string, updates: Partial<Ride>): Promise<Ride | undefined>;
  deleteRide(id: string): Promise<boolean>;

  // Booking operations
  createBooking(booking: InsertBooking): Promise<Booking>;
  getBooking(id: string): Promise<Booking | undefined>;
  getBookingWithDetails(id: string): Promise<BookingWithDetails | undefined>;
  getUserBookings(userId: string): Promise<BookingWithDetails[]>;
  getRideBookings(rideId: string): Promise<BookingWithDetails[]>;
  updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | undefined>;
  cancelBooking(id: string): Promise<boolean>;

  // Review operations
  createReview(review: InsertReview): Promise<Review>;
  getUserReviews(userId: string): Promise<Review[]>;
  getBookingReview(bookingId: string, reviewerId: string): Promise<Review | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private rides: Map<string, Ride> = new Map();
  private bookings: Map<string, Booking> = new Map();
  private reviews: Map<string, Review> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      role: insertUser.role || "passenger",
      avatar: insertUser.avatar || null,
      rating: "0",
      reviewCount: 0,
      isVerified: false,
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Ride operations
  async createRide(insertRide: InsertRide): Promise<Ride> {
    const id = randomUUID();
    const ride: Ride = {
      ...insertRide,
      id,
      notes: insertRide.notes || null,
      preferences: insertRide.preferences || null,
      status: "active",
      isRecurring: insertRide.isRecurring || false,
      recurringPattern: insertRide.recurringPattern || null,
      createdAt: new Date()
    };
    this.rides.set(id, ride);
    return ride;
  }

  async getRide(id: string): Promise<Ride | undefined> {
    return this.rides.get(id);
  }

  async getRideWithDriver(id: string): Promise<RideWithDriver | undefined> {
    const ride = this.rides.get(id);
    if (!ride) return undefined;

    const driver = this.users.get(ride.driverId);
    if (!driver) return undefined;

    return {
      ...ride,
      driver: {
        id: driver.id,
        fullName: driver.fullName,
        rating: driver.rating,
        reviewCount: driver.reviewCount,
        avatar: driver.avatar
      }
    };
  }

  async searchRides(fromLocation: string, toLocation: string, departureDate: string, passengers: number): Promise<RideWithDriver[]> {
    const allRides = Array.from(this.rides.values());
    const searchDate = new Date(departureDate);
    
    const filteredRides = allRides.filter(ride => {
      const rideDate = new Date(ride.departureDate);
      return (
        ride.status === "active" &&
        ride.fromLocation.toLowerCase().includes(fromLocation.toLowerCase()) &&
        ride.toLocation.toLowerCase().includes(toLocation.toLowerCase()) &&
        rideDate.toDateString() === searchDate.toDateString() &&
        ride.availableSeats >= passengers
      );
    });

    const ridesWithDrivers: RideWithDriver[] = [];
    for (const ride of filteredRides) {
      const driver = this.users.get(ride.driverId);
      if (driver) {
        ridesWithDrivers.push({
          ...ride,
          driver: {
            id: driver.id,
            fullName: driver.fullName,
            rating: driver.rating,
            reviewCount: driver.reviewCount,
            avatar: driver.avatar
          }
        });
      }
    }

    return ridesWithDrivers;
  }

  async getUserRides(userId: string): Promise<RideWithDriver[]> {
    const userRides = Array.from(this.rides.values()).filter(ride => ride.driverId === userId);
    const ridesWithDrivers: RideWithDriver[] = [];
    
    for (const ride of userRides) {
      const driver = this.users.get(ride.driverId);
      if (driver) {
        ridesWithDrivers.push({
          ...ride,
          driver: {
            id: driver.id,
            fullName: driver.fullName,
            rating: driver.rating,
            reviewCount: driver.reviewCount,
            avatar: driver.avatar
          }
        });
      }
    }

    return ridesWithDrivers;
  }

  async updateRide(id: string, updates: Partial<Ride>): Promise<Ride | undefined> {
    const ride = this.rides.get(id);
    if (!ride) return undefined;
    
    const updatedRide = { ...ride, ...updates };
    this.rides.set(id, updatedRide);
    return updatedRide;
  }

  async deleteRide(id: string): Promise<boolean> {
    return this.rides.delete(id);
  }

  // Booking operations
  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const id = randomUUID();
    const booking: Booking = {
      ...insertBooking,
      id,
      pickupLocation: insertBooking.pickupLocation || null,
      message: insertBooking.message || null,
      status: "pending",
      paymentStatus: "pending",
      createdAt: new Date()
    };
    this.bookings.set(id, booking);
    
    // Update ride available seats
    const ride = this.rides.get(insertBooking.rideId);
    if (ride) {
      ride.availableSeats -= insertBooking.seatsBooked;
      this.rides.set(ride.id, ride);
    }
    
    return booking;
  }

  async getBooking(id: string): Promise<Booking | undefined> {
    return this.bookings.get(id);
  }

  async getBookingWithDetails(id: string): Promise<BookingWithDetails | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;

    const ride = await this.getRideWithDriver(booking.rideId);
    const passenger = this.users.get(booking.passengerId);
    
    if (!ride || !passenger) return undefined;

    return {
      ...booking,
      ride,
      passenger: {
        id: passenger.id,
        fullName: passenger.fullName,
        phone: passenger.phone
      }
    };
  }

  async getUserBookings(userId: string): Promise<BookingWithDetails[]> {
    const userBookings = Array.from(this.bookings.values()).filter(booking => booking.passengerId === userId);
    const bookingsWithDetails: BookingWithDetails[] = [];
    
    for (const booking of userBookings) {
      const details = await this.getBookingWithDetails(booking.id);
      if (details) {
        bookingsWithDetails.push(details);
      }
    }

    return bookingsWithDetails;
  }

  async getRideBookings(rideId: string): Promise<BookingWithDetails[]> {
    const rideBookings = Array.from(this.bookings.values()).filter(booking => booking.rideId === rideId);
    const bookingsWithDetails: BookingWithDetails[] = [];
    
    for (const booking of rideBookings) {
      const details = await this.getBookingWithDetails(booking.id);
      if (details) {
        bookingsWithDetails.push(details);
      }
    }

    return bookingsWithDetails;
  }

  async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking | undefined> {
    const booking = this.bookings.get(id);
    if (!booking) return undefined;
    
    const updatedBooking = { ...booking, ...updates };
    this.bookings.set(id, updatedBooking);
    return updatedBooking;
  }

  async cancelBooking(id: string): Promise<boolean> {
    const booking = this.bookings.get(id);
    if (!booking) return false;
    
    // Restore seats to ride
    const ride = this.rides.get(booking.rideId);
    if (ride) {
      ride.availableSeats += booking.seatsBooked;
      this.rides.set(ride.id, ride);
    }
    
    booking.status = "cancelled";
    booking.paymentStatus = "refunded";
    this.bookings.set(id, booking);
    return true;
  }

  // Review operations
  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = randomUUID();
    const review: Review = {
      ...insertReview,
      id,
      comment: insertReview.comment || null,
      createdAt: new Date()
    };
    this.reviews.set(id, review);
    
    // Update user rating
    const reviewee = this.users.get(insertReview.revieweeId);
    if (reviewee) {
      const userReviews = Array.from(this.reviews.values()).filter(r => r.revieweeId === reviewee.id);
      const totalRating = userReviews.reduce((sum, r) => sum + r.rating, 0);
      const avgRating = totalRating / userReviews.length;
      
      reviewee.rating = avgRating.toFixed(2);
      reviewee.reviewCount = userReviews.length;
      this.users.set(reviewee.id, reviewee);
    }
    
    return review;
  }

  async getUserReviews(userId: string): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(review => review.revieweeId === userId);
  }

  async getBookingReview(bookingId: string, reviewerId: string): Promise<Review | undefined> {
    return Array.from(this.reviews.values()).find(review => 
      review.bookingId === bookingId && review.reviewerId === reviewerId
    );
  }
}

export const storage = new MemStorage();
