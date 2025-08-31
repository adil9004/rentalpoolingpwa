# Rental Pooling Application (RidePool)

## Overview

RidePool is a carpool/rental pooling platform built as a Progressive Web App (PWA) where drivers can post rides and passengers can search and book rides. The application uses a modern full-stack architecture with React frontend, Express backend, and PostgreSQL database, emphasizing scalability, responsiveness, and security.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: Radix UI with shadcn/ui design system for consistent, accessible components
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack React Query for server state management and caching
- **Forms**: React Hook Form with Zod validation for robust form handling
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Authentication**: JWT-based authentication with bcrypt for password hashing
- **Session Management**: PostgreSQL-based sessions with connect-pg-simple
- **API Design**: RESTful API with consistent error handling middleware
- **Development**: Hot module replacement and automatic server restart

### Database Design
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema**: Well-structured tables for users, rides, bookings, and reviews
- **Data Validation**: Zod schemas shared between frontend and backend for consistency
- **Migrations**: Drizzle Kit for database schema management and migrations

### Authentication & Authorization
- **JWT Tokens**: Secure token-based authentication with configurable secret
- **Password Security**: Bcrypt hashing with salt for password storage
- **Role-based Access**: Support for passenger, driver, and admin roles
- **Protected Routes**: Middleware-based route protection for authenticated endpoints

### Progressive Web App Features
- **PWA Ready**: Configured for offline support and installable web app
- **Responsive Design**: Mobile-first approach with Tailwind CSS breakpoints
- **Performance**: Optimized bundle splitting and lazy loading capabilities

### Development Tools
- **Type Safety**: Comprehensive TypeScript configuration across the stack
- **Code Quality**: ESLint and Prettier configuration for consistent code style
- **Development Experience**: Hot reload, error overlays, and debugging tools
- **Path Aliases**: Organized import paths for better code organization

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Neon PostgreSQL serverless driver for cloud database connectivity
- **drizzle-orm**: TypeScript ORM with excellent PostgreSQL support and type safety
- **drizzle-kit**: Database migration and schema management tools

### UI/UX Libraries
- **@radix-ui/***: Comprehensive set of unstyled, accessible UI primitives
- **@tanstack/react-query**: Powerful data synchronization for server state management
- **tailwindcss**: Utility-first CSS framework for rapid UI development
- **class-variance-authority**: Type-safe variant API for component styling
- **cmdk**: Command palette component for enhanced user interactions

### Authentication & Security
- **jsonwebtoken**: JWT token generation and verification
- **bcrypt**: Password hashing and verification
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Development & Build Tools
- **vite**: Next-generation frontend build tool with fast HMR
- **tsx**: TypeScript execution engine for development
- **esbuild**: Fast JavaScript bundler for production builds
- **@replit/vite-plugin-***: Replit-specific development plugins for enhanced IDE integration

### Form Handling & Validation
- **react-hook-form**: Performant form library with minimal re-renders
- **@hookform/resolvers**: Validation resolver for various schema validation libraries
- **zod**: TypeScript-first schema validation with static type inference

### Date & Utility Libraries
- **date-fns**: Modern JavaScript date utility library
- **clsx**: Utility for constructing className strings conditionally
- **lucide-react**: Beautiful and consistent icon set

The application architecture promotes maintainability through shared TypeScript types, consistent validation schemas, and clear separation of concerns between frontend and backend components.