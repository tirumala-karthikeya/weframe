import { NextApiRequest, NextApiResponse } from 'next';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://jaddukarthikeya:karthikeya@cluster0.pazijj4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Define schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['attendee', 'organizer', 'admin'], default: 'attendee' },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant' },
  createdAt: { type: Date, default: Date.now },
});

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  apiKey: { type: String, required: true, unique: true },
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
    // Connect to MongoDB
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
    }

    const { name, email, password, userType, apiKey, organizationName } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    let userRole = 'attendee';
    let tenantId = null;

    if (userType === 'organization') {
      // Validate organization API key
      if (!apiKey || !organizationName) {
        return res.status(400).json({ error: 'API key and organization name are required for organization signup' });
      }

      if (!VALID_ORGANIZATION_API_KEYS.includes(apiKey)) {
        return res.status(400).json({ error: 'Invalid organization API key' });
      }

      // Check if tenant already exists for this API key
      let tenant = await Tenant.findOne({ apiKey });
      
      if (!tenant) {
        // Create new tenant
        tenant = new Tenant({
          name: organizationName,
          apiKey: apiKey,
        });
        await tenant.save();
      }

      userRole = 'organizer';
      tenantId = tenant._id;
    }

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: userRole,
      tenant: tenantId,
    });

    await user.save();

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        tenant: tenantId,
      },
    });

  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
