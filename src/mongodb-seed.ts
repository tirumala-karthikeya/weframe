import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://jaddukarthikeya:karthikeya@cluster0.pazijj4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Define schemas
const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  apiKey: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
});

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

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  capacity: { type: Number, required: true, min: 1 },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  confirmedCount: { type: Number, default: 0 },
  waitlistedCount: { type: Number, default: 0 },
  canceledCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const bookingSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['confirmed', 'waitlisted', 'canceled'], 
    default: 'confirmed' 
  },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  createdAt: { type: Date, default: Date.now },
});

// Create models
const Tenant = mongoose.model('Tenant', tenantSchema);
const User = mongoose.model('User', userSchema);
const Event = mongoose.model('Event', eventSchema);
const Booking = mongoose.model('Booking', bookingSchema);

async function seedMongoDB() {
  try {
    console.log('🌱 Starting MongoDB seeding...');

    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Tenant.deleteMany({});
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});
    console.log('✅ Cleared existing data');

    // Create Tenants with API keys
    console.log('Creating tenants...');
    const tenant1 = await Tenant.create({
      name: 'TechCorp Events',
      apiKey: 'org_techcorp_2024',
    });

    const tenant2 = await Tenant.create({
      name: 'Marketing Solutions',
      apiKey: 'org_marketingsolutions_2024',
    });

    const adminTenant = await Tenant.create({
      name: 'WeFrame Admin',
      apiKey: 'admin_super_2024',
    });

    console.log('✅ Tenants created:', tenant1.name, tenant2.name, 'and', adminTenant.name);

    // Create Users for Tenant 1
    console.log('Creating users for Tenant 1...');
    const organizer1 = await User.create({
      name: 'John Organizer',
      email: 'organizer1@techcorp.com',
      password: await bcrypt.hash('password123', 10),
      role: 'organizer',
      tenant: tenant1._id,
    });

    const attendee1_1 = await User.create({
      name: 'Alice Attendee',
      email: 'alice@techcorp.com',
      password: await bcrypt.hash('password123', 10),
      role: 'attendee',
      tenant: tenant1._id,
    });

    const attendee1_2 = await User.create({
      name: 'Bob Attendee',
      email: 'bob@techcorp.com',
      password: await bcrypt.hash('password123', 10),
      role: 'attendee',
      tenant: tenant1._id,
    });

    const attendee1_3 = await User.create({
      name: 'Carol Attendee',
      email: 'carol@techcorp.com',
      password: await bcrypt.hash('password123', 10),
      role: 'attendee',
      tenant: tenant1._id,
    });

    // Create Users for Tenant 2
    console.log('Creating users for Tenant 2...');
    const organizer2 = await User.create({
      name: 'Sarah Organizer',
      email: 'organizer2@marketingsolutions.com',
      password: await bcrypt.hash('password123', 10),
      role: 'organizer',
      tenant: tenant2._id,
    });

    const attendee2_1 = await User.create({
      name: 'David Attendee',
      email: 'david@marketingsolutions.com',
      password: await bcrypt.hash('password123', 10),
      role: 'attendee',
      tenant: tenant2._id,
    });

    const attendee2_2 = await User.create({
      name: 'Eva Attendee',
      email: 'eva@marketingsolutions.com',
      password: await bcrypt.hash('password123', 10),
      role: 'attendee',
      tenant: tenant2._id,
    });

    const attendee2_3 = await User.create({
      name: 'Frank Attendee',
      email: 'frank@marketingsolutions.com',
      password: await bcrypt.hash('password123', 10),
      role: 'attendee',
      tenant: tenant2._id,
    });

    console.log('✅ Users created for both tenants');

    // Create Admin Users
    console.log('Creating admin users...');
    const admin1 = await User.create({
      name: 'System Administrator',
      email: 'admin@weframe.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin',
      tenant: adminTenant._id,
    });

    const admin2 = await User.create({
      name: 'Super Admin',
      email: 'superadmin@weframe.com',
      password: await bcrypt.hash('admin123', 10),
      role: 'admin',
      tenant: adminTenant._id,
    });

    console.log('✅ Admin users created');

    // Create Events for Tenant 1
    console.log('Creating events for Tenant 1...');
    const event1_1 = await Event.create({
      title: 'Tech Conference 2024',
      description: 'Join us for the biggest tech conference of the year! Learn about the latest trends in AI, machine learning, and web development.',
      date: new Date('2024-12-15T10:00:00Z'),
      capacity: 50,
      organizer: organizer1._id,
      tenant: tenant1._id,
    });

    const event1_2 = await Event.create({
      title: 'Workshop: React Best Practices',
      description: 'A hands-on workshop covering React best practices, performance optimization, and modern development patterns.',
      date: new Date('2024-12-20T14:00:00Z'),
      capacity: 20,
      organizer: organizer1._id,
      tenant: tenant1._id,
    });

    // Create Events for Tenant 2
    console.log('Creating events for Tenant 2...');
    const event2_1 = await Event.create({
      title: 'Digital Marketing Summit',
      description: 'Discover the latest digital marketing strategies, SEO techniques, and social media trends.',
      date: new Date('2024-12-18T09:00:00Z'),
      capacity: 100,
      organizer: organizer2._id,
      tenant: tenant2._id,
    });

    const event2_2 = await Event.create({
      title: 'Content Creation Workshop',
      description: 'Learn how to create engaging content that converts. From blog posts to social media content.',
      date: new Date('2024-12-22T13:00:00Z'),
      capacity: 30,
      organizer: organizer2._id,
      tenant: tenant2._id,
    });

    console.log('✅ Events created for both tenants');

    // Create some initial bookings to test the system
    console.log('Creating initial bookings...');

    // Tenant 1 bookings
    await Booking.create({
      event: event1_1._id,
      user: attendee1_1._id,
      tenant: tenant1._id,
    });

    await Booking.create({
      event: event1_1._id,
      user: attendee1_2._id,
      tenant: tenant1._id,
    });

    await Booking.create({
      event: event1_2._id,
      user: attendee1_3._id,
      tenant: tenant1._id,
    });

    // Tenant 2 bookings
    await Booking.create({
      event: event2_1._id,
      user: attendee2_1._id,
      tenant: tenant2._id,
    });

    await Booking.create({
      event: event2_2._id,
      user: attendee2_2._id,
      tenant: tenant2._id,
    });

    console.log('✅ Initial bookings created');

    console.log('\n🎉 MongoDB seeding completed successfully!');
    console.log('\n📋 Demo Credentials:');
    console.log('\n🔑 API Keys:');
    console.log('Organization API Keys:');
    console.log('- org_techcorp_2024 (TechCorp Events)');
    console.log('- org_marketingsolutions_2024 (Marketing Solutions)');
    console.log('Admin API Keys:');
    console.log('- admin_super_2024 (WeFrame Admin)');
    
    console.log('\n👥 User Logins:');
    console.log('\n📧 Attendee Login (No API Key Required):');
    console.log('Email: alice@techcorp.com');
    console.log('Password: password123');
    
    console.log('\n🏢 Organization Login (API Key Required):');
    console.log('Email: organizer1@techcorp.com');
    console.log('Password: password123');
    console.log('API Key: org_techcorp_2024');
    
    console.log('\n👨‍💼 Admin Login (Admin API Key Required):');
    console.log('Email: admin@weframe.com');
    console.log('Password: admin123');
    console.log('Admin API Key: admin_super_2024');

    console.log('\n🚀 You can now test the booking system with these credentials!');

  } catch (error) {
    console.error('❌ Error seeding MongoDB:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('✅ Disconnected from MongoDB');
  }
}

seedMongoDB();
