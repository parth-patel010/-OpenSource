### Overview

EatNSay is a web application providing contactless digital menu solutions for restaurants and hotels. It allows establishments to create digital menus accessible via QR code scans without requiring app downloads. The platform aims to streamline operations and enhance customer experience by offering a production-ready, branded, and SEO-optimized solution with comprehensive order management, template customization, and robust backend capabilities.

### User Preferences

Preferred communication style: Simple, everyday language.

### System Architecture

**Frontend Architecture**
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with custom CSS variables, complemented by professional templates (e.g., Ocean Breeze, Midnight Dark)
- **UI Components**: Radix UI primitives and shadcn/ui component library, focusing on responsive design and accessibility
- **Routing**: Wouter
- **State Management**: TanStack Query
- **Animations**: Framer Motion
- **UI/UX Decisions**: Offers 8 distinct template themes with professional styling, theme-specific decorative elements, and enhanced visibility for hotel details and staff notification.
- **Hotel Management**: Comprehensive settings page allowing hotel owners to modify name, description, email, phone, and URL slug while preserving unique identifiers.

**Backend Architecture**
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: PostgreSQL-based sessions (`connect-pg-simple`)
- **Monorepo Structure**: `client/` for frontend, `server/` for backend, `shared/` for common types and schema.
- **System Design Choices**: Features a robust order placement and management system, image upload handling, and a simplified authentication flow focusing on direct login. The architecture supports a clean production environment.
- **Data Validation**: Implements phone number uniqueness validation across registration and settings update to prevent duplicate registrations.

**Database Architecture**
- **Production Storage**: PostgreSQL (Neon Database recommended)
- **Schema**: Includes tables for `admins`, `users` (hotel/restaurant accounts), `hotels`, `menu_categories`, `menu_items`, `qr_codes`, and `sessions`. `template_theme` and `template_colors` columns added for persistent template storage.
- **Data Flow**: Optimized for production with static asset serving and API requests routed through Express, executing queries via Drizzle ORM.

### External Dependencies

**Core Dependencies**
- `@radix-ui/***`: Accessible UI primitives
- `@tanstack/react-query`: Server state management
- `drizzle-orm`: Type-safe database operations
- `@neondatabase/serverless`: Serverless PostgreSQL connection
- `framer-motion`: Animation library
- `connect-pg-simple`: PostgreSQL session store

**Development Tools**
- `vite`: Build tool and development server
- `typescript`: Type safety
- `tailwindcss`: Utility-first CSS framework
- `tsx`: TypeScript execution for Node.js

**UI/UX Libraries**
- `class-variance-authority`: Component variant management
- `clsx`: Conditional className utility
- `cmdk`: Command palette component
- `wouter`: Lightweight React router

**Deployment & Infrastructure (Integrated Services)**
- `Render`: Backend deployment platform
- `Vercel`: Frontend deployment platform
- `Neon Database`: Serverless PostgreSQL