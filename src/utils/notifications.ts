import { Payload } from 'payload';

interface NotificationData {
  user: string;
  booking: string;
  type: 'booking_confirmed' | 'waitlisted' | 'waitlist_promoted' | 'booking_canceled';
  title: string;
  message: string;
  tenant: string;
}

export async function createNotification(payload: Payload, data: NotificationData) {
  try {
    await payload.create({
      collection: 'notifications',
      data: {
        user: data.user,
        booking: data.booking,
        type: data.type,
        title: data.title,
        message: data.message,
        tenant: data.tenant,
        read: false,
      },
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}
