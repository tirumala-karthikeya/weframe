import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth, AuthenticatedUser } from '../../utils/auth';
import mongoose from 'mongoose';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://jaddukarthikeya:karthikeya@cluster0.pazijj4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Define schemas
const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  date: { type: Date, required: true },
  capacity: { type: Number, required: true },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  confirmedCount: { type: Number, default: 0 },
  waitlistedCount: { type: Number, default: 0 },
  canceledCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  status: { 
    type: String, 
    enum: ['confirmed', 'waitlisted', 'canceled'], 
    default: 'confirmed' 
  },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  createdAt: { type: Date, default: Date.now },
});

const bookingLogSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  action: { type: String, required: true },
  note: { type: String },
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'Tenant', required: true },
  createdAt: { type: Date, default: Date.now },
});

// Create models with error handling
let Event: mongoose.Model<any>;
let Booking: mongoose.Model<any>;
let BookingLog: mongoose.Model<any>;

try {
  Event = mongoose.model('Event');
} catch {
  Event = mongoose.model('Event', eventSchema);
}

try {
  Booking = mongoose.model('Booking');
} catch {
  Booking = mongoose.model('Booking', bookingSchema);
}

try {
  BookingLog = mongoose.model('BookingLog');
} catch {
  BookingLog = mongoose.model('BookingLog', bookingLogSchema);
}

async function dashboardHandler(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Check if user is organizer or admin
    if (user.role !== 'organizer' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Organizer or admin role required.' });
    }

    // Connect to MongoDB
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
    }

    // Get upcoming events for the tenant
    const upcomingEvents = await Event.find({
      tenant: user.tenant.id,
      date: { $gt: new Date() }
    }).sort('date');

    // Get all bookings for the tenant
    const allBookings = await Booking.find({
      tenant: user.tenant.id
    }).populate('event');

    // Calculate summary analytics
    const totalEvents = upcomingEvents.length;
    const totalConfirmed = allBookings.filter(b => b.status === 'confirmed').length;
    const totalWaitlisted = allBookings.filter(b => b.status === 'waitlisted').length;
    const totalCanceled = allBookings.filter(b => b.status === 'canceled').length;

    // Get recent activity (last 5 booking logs)
    const recentActivity = await BookingLog.find({
      tenant: user.tenant.id
    })
    .populate('user', 'name')
    .populate('event', 'title')
    .sort('-createdAt')
    .limit(5);

    // Prepare events with progress data
    const eventsWithProgress = upcomingEvents.map(event => {
      const eventBookings = allBookings.filter(b => b.event._id.toString() === event._id.toString());
      const confirmedCount = eventBookings.filter(b => b.status === 'confirmed').length;
      const waitlistedCount = eventBookings.filter(b => b.status === 'waitlisted').length;
      const canceledCount = eventBookings.filter(b => b.status === 'canceled').length;
      
      const percentageFilled = event.capacity > 0 ? (confirmedCount / event.capacity) * 100 : 0;

      return {
        id: event._id.toString(),
        title: event.title,
        date: event.date,
        capacity: event.capacity,
        confirmedCount,
        waitlistedCount,
        canceledCount,
        percentageFilled: Math.round(percentageFilled * 100) / 100, // Round to 2 decimal places
      };
    });

    return res.status(200).json({
      success: true,
      data: {
        upcomingEvents: eventsWithProgress,
        summaryAnalytics: {
          totalEvents,
          totalConfirmed,
          totalWaitlisted,
          totalCanceled,
        },
        recentActivity: recentActivity.map(log => ({
          id: log._id.toString(),
          action: log.action,
          note: log.note,
          createdAt: log.createdAt,
          user: {
            name: log.user.name,
          },
          event: {
            title: log.event.title,
          },
        })),
      },
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export default requireAuth(dashboardHandler);
