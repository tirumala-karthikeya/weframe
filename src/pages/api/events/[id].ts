import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth, AuthenticatedUser } from '../../../utils/auth';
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

async function eventHandler(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ error: 'Event ID is required' });
  }

  // Connect to MongoDB
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGODB_URI);
  }

  switch (req.method) {
    case 'PUT':
      return handleUpdateEvent(req, res, user, id);
    case 'DELETE':
      return handleDeleteEvent(req, res, user, id);
    default:
      return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleUpdateEvent(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser, eventId: string) {
  try {
    const { title, description, date, capacity } = req.body;

    // Validate required fields
    if (!title || !description || !date || !capacity) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user has permission to update events
    if (user.role !== 'organizer' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Organizer or admin role required.' });
    }

    // Find the event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if event belongs to user's tenant
    if (event.tenant.toString() !== user.tenant.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Validate capacity
    if (capacity < 1) {
      return res.status(400).json({ error: 'Capacity must be at least 1' });
    }

    // Validate date
    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    if (eventDate <= new Date()) {
      return res.status(400).json({ error: 'Event date must be in the future' });
    }

    // Check if reducing capacity would affect existing confirmed bookings
    const confirmedBookings = await Booking.countDocuments({
      event: eventId,
      status: 'confirmed'
    });

    if (capacity < confirmedBookings) {
      return res.status(400).json({ 
        error: `Cannot reduce capacity below ${confirmedBookings} (current confirmed bookings)` 
      });
    }

    // Update the event
    event.title = title;
    event.description = description;
    event.date = eventDate;
    event.capacity = parseInt(capacity);

    await event.save();

    return res.status(200).json({
      success: true,
      event: {
        id: event._id.toString(),
        title: event.title,
        description: event.description,
        date: event.date,
        capacity: event.capacity,
        confirmedCount: event.confirmedCount,
        waitlistedCount: event.waitlistedCount,
        canceledCount: event.canceledCount,
      },
    });

  } catch (error) {
    console.error('Error updating event:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleDeleteEvent(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser, eventId: string) {
  try {
    // Check if user has permission to delete events
    if (user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }

    // Find the event
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check if event belongs to user's tenant
    if (event.tenant.toString() !== user.tenant.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if there are any bookings for this event
    const bookingsCount = await Booking.countDocuments({ event: eventId });
    if (bookingsCount > 0) {
      return res.status(400).json({ 
        error: `Cannot delete event with ${bookingsCount} existing bookings. Please cancel all bookings first.` 
      });
    }

    // Delete the event
    await Event.findByIdAndDelete(eventId);

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
    });

  } catch (error) {
    console.error('Error deleting event:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export default requireAuth(eventHandler);
