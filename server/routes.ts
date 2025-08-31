import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { loginSchema, registerSchema, insertRideSchema, insertBookingSchema, insertReviewSchema, searchRidesSchema } from "@shared/schema";
import { z } from "zod";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// Middleware to verify JWT token
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(validatedData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      const existingUsername = await storage.getUserByUsername(validatedData.username);
      if (existingUsername) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(validatedData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        username: validatedData.username,
        email: validatedData.email,
        password: hashedPassword,
        fullName: validatedData.fullName,
        phone: validatedData.phone,
        role: validatedData.role
      });

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      const { password, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword, token });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: "7d" }
      );

      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Ride routes
  app.post("/api/rides", authenticateToken, async (req: any, res) => {
    try {
      const validatedData = insertRideSchema.parse({
        ...req.body,
        driverId: req.user.userId
      });

      const ride = await storage.createRide(validatedData);
      const rideWithDriver = await storage.getRideWithDriver(ride.id);
      
      res.status(201).json(rideWithDriver);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rides/search", async (req, res) => {
    try {
      const { fromLocation, toLocation, departureDate, passengers } = searchRidesSchema.parse({
        fromLocation: req.query.fromLocation,
        toLocation: req.query.toLocation,
        departureDate: req.query.departureDate,
        passengers: parseInt(req.query.passengers as string)
      });

      const rides = await storage.searchRides(fromLocation, toLocation, departureDate, passengers);
      res.json(rides);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rides/my-rides", authenticateToken, async (req: any, res) => {
    try {
      const rides = await storage.getUserRides(req.user.userId);
      res.json(rides);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/rides/:id", async (req, res) => {
    try {
      const ride = await storage.getRideWithDriver(req.params.id);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }
      res.json(ride);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/rides/:id", authenticateToken, async (req: any, res) => {
    try {
      const ride = await storage.getRide(req.params.id);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }

      if (ride.driverId !== req.user.userId) {
        return res.status(403).json({ message: "Not authorized to update this ride" });
      }

      const updatedRide = await storage.updateRide(req.params.id, req.body);
      const rideWithDriver = await storage.getRideWithDriver(updatedRide!.id);
      
      res.json(rideWithDriver);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/rides/:id", authenticateToken, async (req: any, res) => {
    try {
      const ride = await storage.getRide(req.params.id);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }

      if (ride.driverId !== req.user.userId) {
        return res.status(403).json({ message: "Not authorized to delete this ride" });
      }

      const deleted = await storage.deleteRide(req.params.id);
      if (deleted) {
        res.json({ message: "Ride deleted successfully" });
      } else {
        res.status(500).json({ message: "Failed to delete ride" });
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Booking routes
  app.post("/api/bookings", authenticateToken, async (req: any, res) => {
    try {
      const validatedData = insertBookingSchema.parse({
        ...req.body,
        passengerId: req.user.userId
      });

      // Check if ride exists and has available seats
      const ride = await storage.getRide(validatedData.rideId);
      if (!ride) {
        return res.status(404).json({ message: "Ride not found" });
      }

      if (ride.availableSeats < validatedData.seatsBooked) {
        return res.status(400).json({ message: "Not enough seats available" });
      }

      const booking = await storage.createBooking(validatedData);
      const bookingWithDetails = await storage.getBookingWithDetails(booking.id);
      
      res.status(201).json(bookingWithDetails);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/bookings/my-bookings", authenticateToken, async (req: any, res) => {
    try {
      const bookings = await storage.getUserBookings(req.user.userId);
      res.json(bookings);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/bookings/:id", authenticateToken, async (req: any, res) => {
    try {
      const booking = await storage.getBookingWithDetails(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check if user is the passenger or the driver
      if (booking.passengerId !== req.user.userId && booking.ride.driverId !== req.user.userId) {
        return res.status(403).json({ message: "Not authorized to view this booking" });
      }

      res.json(booking);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/bookings/:id/cancel", authenticateToken, async (req: any, res) => {
    try {
      const booking = await storage.getBooking(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (booking.passengerId !== req.user.userId) {
        return res.status(403).json({ message: "Not authorized to cancel this booking" });
      }

      const cancelled = await storage.cancelBooking(req.params.id);
      if (cancelled) {
        const updatedBooking = await storage.getBookingWithDetails(req.params.id);
        res.json(updatedBooking);
      } else {
        res.status(500).json({ message: "Failed to cancel booking" });
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.put("/api/bookings/:id/confirm", authenticateToken, async (req: any, res) => {
    try {
      const booking = await storage.getBookingWithDetails(req.params.id);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      if (booking.ride.driverId !== req.user.userId) {
        return res.status(403).json({ message: "Not authorized to confirm this booking" });
      }

      const updatedBooking = await storage.updateBooking(req.params.id, { 
        status: "confirmed",
        paymentStatus: "paid"
      });
      
      const bookingWithDetails = await storage.getBookingWithDetails(req.params.id);
      res.json(bookingWithDetails);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Review routes
  app.post("/api/reviews", authenticateToken, async (req: any, res) => {
    try {
      const validatedData = insertReviewSchema.parse({
        ...req.body,
        reviewerId: req.user.userId
      });

      // Check if booking exists and user is authorized to review
      const booking = await storage.getBookingWithDetails(validatedData.bookingId);
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      // Check if user is part of this booking
      if (booking.passengerId !== req.user.userId && booking.ride.driverId !== req.user.userId) {
        return res.status(403).json({ message: "Not authorized to review this booking" });
      }

      // Check if review already exists
      const existingReview = await storage.getBookingReview(validatedData.bookingId, req.user.userId);
      if (existingReview) {
        return res.status(400).json({ message: "Review already exists for this booking" });
      }

      const review = await storage.createReview(validatedData);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Validation error", errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/reviews/user/:userId", async (req, res) => {
    try {
      const reviews = await storage.getUserReviews(req.params.userId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
