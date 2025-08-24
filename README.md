# EatNSay - Hotel Digital Menu Management Platform

A comprehensive hotel menu management platform that empowers hotel administrators to create, manage, and dynamically generate interactive digital menus with advanced features.

## Features

- **Digital Menu Management**: Create and manage hotel menus with categories and items
- **QR Code Generation**: Automatic QR code generation for contactless menu access
- **Template System**: Pre-built menu templates for quick setup
- **Admin Dashboard**: Comprehensive admin panel with statistics and management tools
- **Hotel Admin Panel**: Individual hotel management interface
- **Public Menu Display**: Customer-facing menu pages accessible via QR codes
- **MySQL Database Integration**: Persistent data storage with phpMyAdmin support

## Technology Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS, Vite
- **Backend**: Node.js, Express.js, TypeScript
- **Database**: MySQL with phpMyAdmin
- **UI Components**: shadcn/ui with Radix UI
- **Authentication**: Session-based authentication
- **Deployment**: Hostinger hosting support

## Quick Start

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd qr-menu-pro
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Main site: http://localhost:5000
   - Admin panel: http://localhost:5000/admin
   - Hotel admin: http://localhost:5000/hotel-name/admin

### Production Deployment (Hostinger)

For detailed deployment instructions, see: **[HOSTINGER_DEPLOYMENT_GUIDE.md](HOSTINGER_DEPLOYMENT_GUIDE.md)**

#### Quick Deployment Steps:

1. **Prepare deployment package**
   ```bash
   ./deploy.sh
   ```

2. **Upload to Hostinger**
   - Upload `qrmenu-deployment.zip` to your Hostinger File Manager
   - Extract in `public_html` directory

3. **Configure database**
   - Import `myqr.sql` via phpMyAdmin
   - Update database credentials in `.env` file

4. **Configure Node.js app**
   - Set up Node.js app in Hostinger control panel
   - Set startup file to `dist/index.js`

## Database Configuration

### Your Hostinger Database Details
- **Host**: localhost
- **Database**: u942170945_myqr12
- **Username**: u942170945_myqr12
- **Password**: u942170945_@Myqr12

### Environment Variables
```env
DB_HOST=localhost
DB_USER=u942170945_myqr12
DB_PASSWORD=u942170945_@Myqr12
DB_NAME=u942170945_myqr12
SESSION_SECRET=your-session-secret
NODE_ENV=production
```

## Application Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── pages/          # Application pages
│   │   ├── hooks/          # Custom hooks
│   │   └── lib/            # Utilities
├── server/                 # Express backend
│   ├── routes.ts           # API routes
│   ├── storage.ts          # Database operations
│   ├── db.ts              # Database connection
│   └── index.ts           # Server entry point
├── shared/                 # Shared types and schemas
│   └── schema.ts           # Database schemas
├── myqr.sql               # Database schema file
├── deploy.sh              # Deployment script
└── HOSTINGER_DEPLOYMENT_GUIDE.md  # Deployment guide
```

## Key Features

### Admin Panel
- Dashboard with statistics
- Hotel management (create, edit, delete)
- User management
- System overview

### Hotel Admin Panel
- Menu management
- Category organization
- Item management with pricing
- Template system for quick setup
- QR code generation
- Dashboard with analytics

### Public Menu Display
- Mobile-optimized menu display
- Category-based organization
- Clean, professional design
- Fast loading and responsive

## API Endpoints

### Admin Endpoints
- `POST /api/admin/login` - Admin login
- `GET /api/admin/dashboard/stats` - Dashboard statistics
- `GET /api/admin/hotels` - Get all hotels
- `POST /api/admin/hotels` - Create hotel
- `PUT /api/admin/hotels/:id` - Update hotel
- `DELETE /api/admin/hotels/:id` - Delete hotel

### Hotel Endpoints
- `POST /api/hotel/login` - Hotel login
- `POST /api/hotel/logout` - Hotel logout
- `GET /api/hotel/me` - Get current hotel
- `GET /api/hotel/categories` - Get menu categories
- `POST /api/hotel/categories` - Create category
- `GET /api/hotel/menu-items` - Get menu items
- `POST /api/hotel/menu-items` - Create menu item
- `DELETE /api/hotel/clear-template` - Clear template data

### Public Endpoints
- `GET /api/menu/:hotelSlug` - Get public menu

## Default Accounts

### Admin Account
- **Email**: admin@qrmenu.com
- **Password**: admin123

### Demo Hotel Account
- **Name**: Grand Hotel Restaurant
- **Password**: hotel123

## Security Features

- Session-based authentication
- Password hashing with bcrypt
- SQL injection protection
- XSS protection
- CSRF protection
- Secure session management

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For deployment support and issues:
- Check the deployment guide: [HOSTINGER_DEPLOYMENT_GUIDE.md](HOSTINGER_DEPLOYMENT_GUIDE.md)
- Review the database schema: `myqr.sql`
- Use the deployment script: `./deploy.sh`

## Changelog

- **July 03, 2025**: Initial release with complete menu management system
- **July 03, 2025**: Added Hostinger deployment support
- **July 03, 2025**: Implemented MySQL database integration
- **July 03, 2025**: Created comprehensive deployment guide and scripts