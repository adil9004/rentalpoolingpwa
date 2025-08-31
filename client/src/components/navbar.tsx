import { Link, useLocation } from "wouter";
import { Car, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const isActive = (path: string) => location === path;

  return (
    <nav className="glass-effect border-b border-border fixed w-full top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex-shrink-0" data-testid="link-home">
              <h1 className="text-2xl font-bold text-primary flex items-center">
                <Car className="mr-2 h-6 w-6" />
                RidePool
              </h1>
            </Link>
          </div>
          
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              <Link href="/" data-testid="link-home-nav">
                <Button
                  variant="ghost"
                  className={`${isActive("/") ? "text-primary" : "text-foreground hover:text-primary"}`}
                >
                  Home
                </Button>
              </Link>
              <Link href="/search" data-testid="link-search">
                <Button
                  variant="ghost"
                  className={`${isActive("/search") ? "text-primary" : "text-foreground hover:text-primary"}`}
                >
                  Find Rides
                </Button>
              </Link>
              {user && (
                <Link href="/create-ride" data-testid="link-create-ride">
                  <Button
                    variant="ghost"
                    className={`${isActive("/create-ride") ? "text-primary" : "text-foreground hover:text-primary"}`}
                  >
                    Create Ride
                  </Button>
                </Link>
              )}
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="flex items-center space-x-2" data-testid="button-user-menu">
                    <User className="h-4 w-4" />
                    <span className="hidden md:inline">{user.fullName}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/profile" data-testid="link-profile">
                      <User className="mr-2 h-4 w-4" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout} data-testid="button-logout">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/auth" data-testid="link-auth">
                <Button className="btn-primary">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
