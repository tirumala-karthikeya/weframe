import { CollectionConfig } from 'payload/types';

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can only see their own notifications
      if (user.role === 'attendee') {
        return {
          user: {
            equals: user.id,
          },
        };
      }
      
      // Organizers and admins can see notifications for their tenant
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
    create: ({ req: { user } }) => {
      if (!user) return false;
      return true; // Allow system to create notifications
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can update their own notifications
      if (user.role === 'attendee') {
        return {
          user: {
            equals: user.id,
          },
        };
      }
      
      // Organizers and admins can update notifications for their tenant
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
    delete: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can delete their own notifications
      if (user.role === 'attendee') {
        return {
          user: {
            equals: user.id,
          },
        };
      }
      
      // Organizers and admins can delete notifications for their tenant
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      hasMany: false,
    },
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
      hasMany: false,
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Booking Confirmed', value: 'booking_confirmed' },
        { label: 'Waitlisted', value: 'waitlisted' },
        { label: 'Waitlist Promoted', value: 'waitlist_promoted' },
        { label: 'Booking Canceled', value: 'booking_canceled' },
      ],
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
    },
    {
      name: 'read',
      type: 'checkbox',
      defaultValue: false,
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
      ({ data, req }) => {
        // Set tenant from the authenticated user if not provided
        if (!data.tenant && req.user) {
          data.tenant = req.user.tenant;
        }
        return data;
      },
    ],
  },
};
