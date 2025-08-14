import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth, AuthenticatedUser } from '../../utils/auth';
import mongoose from 'mongoose';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://jaddukarthikeya:karthikeya@cluster0.pazijj4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Define schemas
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
let Booking: mongoose.Model<any>;

try {
  Booking = mongoose.model('Booking');
} catch {
  Booking = mongoose.model('Booking', bookingSchema);
}

async function cancelBookingHandler(req: NextApiRequest, res: NextApiResponse, user: AuthenticatedUser) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: 'Booking ID is required' });
    }

    // Connect to MongoDB
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(MONGODB_URI);
    }

    // Get the booking
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Check if user can cancel this booking
    if (booking.user.toString() !== user.id && user.role !== 'admin' && user.role !== 'organizer') {
      return res.status(403).json({ error: 'You can only cancel your own bookings' });
    }

    // Check if booking is already canceled
    if (booking.status === 'canceled') {
      return res.status(400).json({ error: 'Booking is already canceled' });
    }

    // Cancel the booking
    booking.status = 'canceled';
    await booking.save();

    return res.status(200).json({
      success: true,
      message: 'Booking canceled successfully',
    });

  } catch (error) {
    console.error('Error canceling booking:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export default requireAuth(cancelBookingHandler);
