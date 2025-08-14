import { Payload } from 'payload';
import { createNotification } from './notifications';
import { createBookingLog } from './bookingLogs';

export async function promoteWaitlistedBooking(payload: Payload, eventId: string, tenantId: string) {
  try {
    // Find the oldest waitlisted booking for this event
    const waitlistedBookings = await payload.find({
      collection: 'bookings',
      where: {
        and: [
          {
            event: {
              equals: eventId,
            },
          },
          {
            status: {
              equals: 'waitlisted',
            },
          },
        ],
      },
      sort: 'createdAt',
      limit: 1,
    });

    if (waitlistedBookings.docs.length > 0) {
      const oldestWaitlisted = waitlistedBookings.docs[0];
      
      // Promote the booking to confirmed
      await payload.update({
        collection: 'bookings',
        id: oldestWaitlisted.id,
        data: {
          status: 'confirmed',
        },
      });

      // Get event details for notification
      const event = await payload.findByID({
        collection: 'events',
        id: eventId,
      });

      // Create notification for promoted user
      await createNotification(payload, {
        user: oldestWaitlisted.user as string,
        booking: oldestWaitlisted.id as string,
        type: 'waitlist_promoted',
        title: 'Booking Confirmed from Waitlist',
        message: `Great news! Your booking for "${event.title}" has been confirmed from the waitlist.`,
        tenant: tenantId,
      });

      // Create booking log
      await createBookingLog(payload, {
        booking: oldestWaitlisted.id as string,
        event: eventId,
        user: oldestWaitlisted.user as string,
        action: 'promote_from_waitlist',
        note: 'Booking promoted from waitlist due to cancellation',
        tenant: tenantId,
      });

      // Update event counts
      const confirmedBookings = await payload.find({
        collection: 'bookings',
        where: {
          and: [
            {
              event: {
                equals: eventId,
              },
            },
            {
              status: {
                equals: 'confirmed',
              },
            },
          ],
        },
      });

      const waitlistedBookingsCount = await payload.find({
        collection: 'bookings',
        where: {
          and: [
            {
              event: {
                equals: eventId,
              },
            },
            {
              status: {
                equals: 'waitlisted',
              },
            },
          ],
        },
      });

      await payload.update({
        collection: 'events',
        id: eventId,
        data: {
          confirmedCount: confirmedBookings.docs.length,
          waitlistedCount: waitlistedBookingsCount.docs.length - 1, // -1 because we just promoted one
        },
      });
    }
  } catch (error) {
    console.error('Error promoting waitlisted booking:', error);
  }
}
