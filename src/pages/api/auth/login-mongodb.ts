import { NextApiRequest, NextApiResponse } from 'next';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://jaddukarthikeya:karthikeya@cluster0.pazijj4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Define schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['attendee', 'organizer', 'admin'], 
    default: 'attendee' 
  },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  createdAt: { type: Date, default: Date.now },
});

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  apiKey: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

// Create models with error handling to prevent overwrite
let User: mongoose.Model<any>;
let Tenant: mongoose.Model<any>;

try {
  User = mongoose.model('User');
} catch {
  User = mongoose.model('User', userSchema);
}

try {
  Tenant = mongoose.model('Tenant');
} catch {
  Tenant = mongoose.model('Tenant', tenantSchema);
}

// Predefined API keys for demo
const VALID_ORGANIZATION_API_KEYS = [
  'org_techcorp_2024',
  'org_marketingsolutions_2024',
  'org_startup_2024',
  'org_enterprise_2024'
];

const VALID_ADMIN_API_KEYS = [
  'admin_super_2024',
  'admin_system_2024'
];

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { email, password, loginType, apiKey } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Connect to MongoDB
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
    }

    // Validate API key for organization and admin login
    if (loginType === 'organization') {
      if (!apiKey) {
        return res.status(400).json({ error: 'Organization API key is required' });
      }
      if (!VALID_ORGANIZATION_API_KEYS.includes(apiKey)) {
        return res.status(401).json({ error: 'Invalid organization API key' });
      }
    }

    if (loginType === 'admin') {
      if (!apiKey) {
        return res.status(400).json({ error: 'Admin API key is required' });
      }
      if (!VALID_ADMIN_API_KEYS.includes(apiKey)) {
        return res.status(401).json({ error: 'Invalid admin API key' });
      }
    }

    // Find user by email
    const user = await User.findOne({ email }).populate('tenant', 'name');
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Validate user role based on login type
    if (loginType === 'organization' && user.role !== 'organizer') {
      return res.status(403).json({ error: 'Access denied. Organization login requires organizer role.' });
    }

    if (loginType === 'admin' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin login requires admin role.' });
    }

    if (loginType === 'attendee' && user.role !== 'attendee') {
      return res.status(403).json({ error: 'Access denied. Attendee login requires attendee role.' });
    }

    // Create JWT token
    const token = jwt.sign(
      { 
        userId: user._id, 
        email: user.email, 
        role: user.role, 
        tenant: user.tenant?._id,
        tenantName: user.tenant?.name
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );

    // Return user data (without password) and token
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      tenant: user.tenant ? {
        id: user.tenant._id,
        name: user.tenant.name,
      } : null,
    };

    res.status(200).json({
      user: userData,
      token,
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
