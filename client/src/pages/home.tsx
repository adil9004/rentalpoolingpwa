import { Car, Shield, Wallet, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="pt-16">
      {/* Hero Section */}
      <div className="hero-gradient text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                Share Rides,<br />
                <span className="text-yellow-300">Save Money</span>
              </h1>
              <p className="text-xl mb-8 text-blue-100">
                Connect with trusted drivers and passengers in your area. 
                Reduce costs, make friends, and help the environment.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/search">
                  <Button 
                    className="bg-white text-primary px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors"
                    data-testid="button-find-ride"
                  >
                    Find a Ride
                  </Button>
                </Link>
                <Link href="/create-ride">
                  <Button 
                    variant="outline" 
                    className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-primary transition-colors"
                    data-testid="button-offer-ride"
                  >
                    Offer a Ride
                  </Button>
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
                <Car className="mx-auto text-6xl text-yellow-300 mb-4" />
                <h3 className="text-2xl font-semibold mb-2">Smart Route Matching</h3>
                <p className="text-blue-100">AI-powered ride matching for optimal routes and cost savings</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-4">Why Choose RidePool?</h2>
            <p className="text-xl text-muted-foreground">Experience the future of shared transportation</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-card rounded-xl p-8 shadow-lg border border-border">
              <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center mb-6">
                <Shield className="text-2xl text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-card-foreground">Safety First</h3>
              <p className="text-muted-foreground">Verified drivers and passengers with ratings and reviews for your peace of mind.</p>
            </div>
            
            <div className="bg-card rounded-xl p-8 shadow-lg border border-border">
              <div className="w-16 h-16 bg-secondary/10 rounded-lg flex items-center justify-center mb-6">
                <Wallet className="text-2xl text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-card-foreground">Save Money</h3>
              <p className="text-muted-foreground">Split fuel costs and reduce your transportation expenses by up to 70%.</p>
            </div>
            
            <div className="bg-card rounded-xl p-8 shadow-lg border border-border">
              <div className="w-16 h-16 bg-accent/10 rounded-lg flex items-center justify-center mb-6">
                <Leaf className="text-2xl text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-4 text-card-foreground">Go Green</h3>
              <p className="text-muted-foreground">Reduce carbon footprint by sharing rides and contributing to a cleaner environment.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-primary/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-users">50K+</div>
              <div className="text-muted-foreground">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-rides">1M+</div>
              <div className="text-muted-foreground">Rides Completed</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-cities">500+</div>
              <div className="text-muted-foreground">Cities Covered</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-rating">4.8★</div>
              <div className="text-muted-foreground">Average Rating</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
