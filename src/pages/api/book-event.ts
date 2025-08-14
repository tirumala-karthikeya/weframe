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

// Create models with error handling
let Event: mongoose.Model<any>;
let Booking: mongoose.Model<any>;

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

async function bookEventHandler(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { eventId } = req.body;

    if (!eventId) {
      return res.status(400).json({ error: 'Event ID is required' });
    }

    // Connect to MongoDB
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
    }

    // Check if user already has a booking for this event
    const existingBooking = await Booking.findOne({
      event: eventId,
      user: user.id,
      status: { $ne: 'canceled' }
    });

    if (existingBooking) {
      return res.status(400).json({ error: 'You already have a booking for this event' });
    }

    // Get the event to check capacity
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if event is from the same tenant
    if (event.tenant.toString() !== user.tenant.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Determine booking status based on capacity
    const confirmedBookings = await Booking.countDocuments({
      event: eventId,
      status: 'confirmed'
    });

    const status = confirmedBookings < event.capacity ? 'confirmed' : 'waitlisted';

    // Create the booking
    const booking = new Booking({
      event: eventId,
      user: user.id,
      tenant: user.tenant.id,
      status: status
    });

    await booking.save();

    return res.status(201).json({
      success: true,
      status: booking.status,
      message: booking.status === 'confirmed' 
        ? 'Booking confirmed successfully!' 
        : 'You have been added to the waitlist.',
    });

  } catch (error) {
    console.error('Error booking event:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export default requireAuth(bookEventHandler);
