import { Payload } from 'payload';

interface BookingLogData {
  booking: string;
  event: string;
  user: string;
  action: 'create_request' | 'auto_waitlist' | 'auto_confirm' | 'promote_from_waitlist' | 'cancel_confirmed';
  note: string;
  tenant: string;
}

export async function createBookingLog(payload: Payload, data: BookingLogData) {
  try {
    await payload.create({
      collection: 'booking-logs',
      data: {
        booking: data.booking,
        event: data.event,
        user: data.user,
        action: data.action,
        note: data.note,
        tenant: data.tenant,
      },
    });
  } catch (error) {
    console.error('Error creating booking log:', error);
  }
}
