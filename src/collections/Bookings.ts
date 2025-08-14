import { CollectionConfig } from 'payload/types';
import { createNotification } from '../utils/notifications';
import { createBookingLog } from '../utils/bookingLogs';
import { promoteWaitlistedBooking } from '../utils/waitlist';

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    useAsTitle: 'id',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can see their own bookings
      if (user.role === 'attendee') {
        return {
          user: {
            equals: user.id,
          },
        };
      }
      
      // Organizers and admins can see all bookings for their tenant's events
      return {
        event: {
          tenant: {
            equals: user.tenant,
          },
        },
      };
    },
    create: ({ req: { user } }) => {
      if (!user) return false;
      return true; // All authenticated users can create bookings
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can update their own bookings
      if (user.role === 'attendee') {
        return {
          user: {
            equals: user.id,
          },
        };
      }
      
      // Organizers and admins can update bookings for their tenant's events
      return {
        event: {
          tenant: {
            equals: user.tenant,
          },
        },
      };
    },
    delete: ({ req: { user } }) => {
      if (!user) return false;
      return user.role === 'admin';
    },
  },
  fields: [
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      hasMany: false,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      hasMany: false,
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      options: [
        {
          label: 'Confirmed',
          value: 'confirmed',
        },
        {
          label: 'Waitlisted',
          value: 'waitlisted',
        },
        {
          label: 'Canceled',
          value: 'canceled',
        },
      ],
      defaultValue: 'confirmed',
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      hasMany: false,
    },
    {
      name: 'createdAt',
      type: 'date',
      admin: {
        readOnly: true,
      },
      hooks: {
        beforeChange: [
          ({ data }) => {
            return new Date().toISOString();
          },
        ],
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, operation }) => {
        // Set tenant and user if not provided
        if (!data.tenant && req.user) {
          data.tenant = req.user.tenant;
        }
        if (!data.user && req.user) {
          data.user = req.user.id;
        }
        
        return data;
      },
    ],
    afterChange: [
      async ({ doc, operation, req }) => {
        // Handle booking creation
        if (operation === 'create') {
          const event = await req.payload.findByID({
            collection: 'events',
            id: doc.event,
          });
          
          // Count confirmed bookings for this event
          const confirmedBookings = await req.payload.find({
            collection: 'bookings',
            where: {
              and: [
                {
                  event: {
                    equals: doc.event,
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
          
          const confirmedCount = confirmedBookings.docs.length;
          
          if (confirmedCount < event.capacity) {
            // Event has capacity, confirm the booking
            await req.payload.update({
              collection: 'bookings',
              id: doc.id,
              data: {
                status: 'confirmed',
              },
            });
            
            // Create notification
            await createNotification(req.payload, {
              user: doc.user,
              booking: doc.id,
              type: 'booking_confirmed',
              title: 'Booking Confirmed',
              message: `Your booking for "${event.title}" has been confirmed!`,
              tenant: doc.tenant,
            });
            
            // Create booking log
            await createBookingLog(req.payload, {
              booking: doc.id,
              event: doc.event,
              user: doc.user,
              action: 'auto_confirm',
              note: 'Booking automatically confirmed due to available capacity',
              tenant: doc.tenant,
            });
            
            // Update event counts
            await req.payload.update({
              collection: 'events',
              id: doc.event,
              data: {
                confirmedCount: confirmedCount + 1,
              },
            });
          } else {
            // Event is full, waitlist the booking
            await req.payload.update({
              collection: 'bookings',
              id: doc.id,
              data: {
                status: 'waitlisted',
              },
            });
            
            // Create notification
            await createNotification(req.payload, {
              user: doc.user,
              booking: doc.id,
              type: 'waitlisted',
              title: 'Added to Waitlist',
              message: `You have been added to the waitlist for "${event.title}". You will be notified if a spot becomes available.`,
              tenant: doc.tenant,
            });
            
            // Create booking log
            await createBookingLog(req.payload, {
              booking: doc.id,
              event: doc.event,
              user: doc.user,
              action: 'auto_waitlist',
              note: 'Booking automatically waitlisted due to full capacity',
              tenant: doc.tenant,
            });
            
            // Update event counts
            const waitlistedBookings = await req.payload.find({
              collection: 'bookings',
              where: {
                and: [
                  {
                    event: {
                      equals: doc.event,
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
            
            await req.payload.update({
              collection: 'events',
              id: doc.event,
              data: {
                waitlistedCount: waitlistedBookings.docs.length + 1,
              },
            });
          }
        }
        
        // Handle booking cancellation
        if (operation === 'update' && doc.status === 'canceled') {
          const event = await req.payload.findByID({
            collection: 'events',
            id: doc.event,
          });
          
          // Create notification
          await createNotification(req.payload, {
            user: doc.user,
            booking: doc.id,
            type: 'booking_canceled',
            title: 'Booking Canceled',
            message: `Your booking for "${event.title}" has been canceled.`,
            tenant: doc.tenant,
          });
          
          // Create booking log
          await createBookingLog(req.payload, {
            booking: doc.id,
            event: doc.event,
            user: doc.user,
            action: 'cancel_confirmed',
            note: 'Booking canceled by user',
            tenant: doc.tenant,
          });
          
          // Update event counts
          const confirmedBookings = await req.payload.find({
            collection: 'bookings',
            where: {
              and: [
                {
                  event: {
                    equals: doc.event,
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
          
          const canceledBookings = await req.payload.find({
            collection: 'bookings',
            where: {
              and: [
                {
                  event: {
                    equals: doc.event,
                  },
                },
                {
                  status: {
                    equals: 'canceled',
                  },
                },
              ],
            },
          });
          
          await req.payload.update({
            collection: 'events',
            id: doc.event,
            data: {
              confirmedCount: confirmedBookings.docs.length,
              canceledCount: canceledBookings.docs.length + 1,
            },
          });
          
          // Try to promote a waitlisted booking
          await promoteWaitlistedBooking(req.payload, doc.event, doc.tenant);
        }
      },
    ],
  },
};
