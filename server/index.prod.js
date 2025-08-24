import express from 'express';
import session from 'express-session';
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const app = express();

// Trust proxy for Render
app.set('trust proxy', 1);

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin?.includes('vercel.app') || origin?.includes('localhost')) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Session
app.use(session({
  secret: process.env.SESSION_SECRET || 'production-secret-change-this',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));

// Health endpoints
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    message: 'Hotel Menu API is running',
    environment: process.env.NODE_ENV 
  });
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    message: 'Hotel Menu API is running',
    environment: process.env.NODE_ENV 
  });
});

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend API is working correctly', 
    timestamp: new Date().toISOString(),
    database: process.env.DATABASE_URL ? 'Connected' : 'Not configured'
  });
});

// Basic hotel menu endpoint for testing
app.get('/api/menu/:hotelSlug', async (req, res) => {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const hotels = await sql`SELECT * FROM hotels WHERE slug = ${req.params.hotelSlug}`;
    if (hotels.length === 0) {
      return res.status(404).json({ error: 'Hotel not found' });
    }
    res.json({ hotel: hotels[0], message: 'Menu endpoint working' });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ error: 'Database connection failed' });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Hotel Menu API running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 Health: http://localhost:${PORT}/health`);
  console.log(`🔗 API Health: http://localhost:${PORT}/api/health`);
});