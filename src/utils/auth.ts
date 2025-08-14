import { NextApiRequest, NextApiResponse } from 'next';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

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
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  createdAt: { type: Date, default: Date.now },
});

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

// Create models with error handling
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

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  tenant: {
    id: string;
    name: string;
  };
}

export async function authenticateUser(req: NextApiRequest): Promise<AuthenticatedUser | null> {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key') as any;
    
    if (!decoded.userId) {
      return null;
    }

    // Connect to MongoDB
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
    }

    // Find user by ID
    const user = await User.findById(decoded.userId).populate('tenant', 'name');
    
    if (!user) {
      return null;
    }

    // Return user data (without password)
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      tenant: {
        id: user.tenant._id.toString(),
        name: user.tenant.name,
      },
    };

  } catch (error) {
    console.error('Authentication error:', error);
    return null;
  }
}

export function requireAuth(handler: (req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) => Promise<void>) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const user = await authenticateUser(req);
    
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    return handler(req, res, user);
  };
}
