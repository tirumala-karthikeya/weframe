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

async function eventsHandler(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) {
  // Connect to MongoDB
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(MONGODB_URI);
  }

  switch (req.method) {
    case 'GET':
      return handleGetEvents(req, res, user);
    case 'POST':
      return handleCreateEvent(req, res, user);
    default:
      return res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetEvents(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) {
  try {
    // Get upcoming events for the tenant
    const events = await Event.find({
      tenant: user.tenant.id,
      date: { $gt: new Date() }
    }).populate('organizer', 'name').sort('date');

    // Calculate percentage filled for each event
    const eventsWithProgress = await Promise.all(
      events.map(async (event) => {
        const bookings = await Booking.find({
          event: event._id
        });

        const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;
        const waitlistedCount = bookings.filter(b => b.status === 'waitlisted').length;
        const canceledCount = bookings.filter(b => b.status === 'canceled').length;
        
        const percentageFilled = event.capacity > 0 ? (confirmedCount / event.capacity) * 100 : 0;

        return {
          id: event._id.toString(),
          title: event.title,
          description: event.description,
          date: event.date,
          capacity: event.capacity,
          confirmedCount,
          waitlistedCount,
          canceledCount,
          percentageFilled: Math.round(percentageFilled * 100) / 100,
          organizer: {
            name: event.organizer.name,
          },
        };
      })
    );

    return res.status(200).json({
      success: true,
      events: eventsWithProgress,
    });

  } catch (error) {
    console.error('Error fetching events:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

async function handleCreateEvent(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) {
  try {
    const { title, description, date, capacity } = req.body;

    // Validate required fields
    if (!title || !description || !date || !capacity) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user has permission to create events
    if (user.role !== 'organizer' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Organizer or admin role required.' });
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

    // Create the event
    const event = new Event({
      title,
      description,
      date: eventDate,
      capacity: parseInt(capacity),
      organizer: user.id,
      tenant: user.tenant.id,
    });

    await event.save();

    return res.status(201).json({
      success: true,
      event: {
        id: event._id.toString(),
        title: event.title,
        description: event.description,
        date: event.date,
        capacity: event.capacity,
        confirmedCount: 0,
        waitlistedCount: 0,
        canceledCount: 0,
        organizer: {
          name: user.name,
        },
      },
    });

  } catch (error) {
    console.error('Error creating event:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export default requireAuth(eventsHandler);
