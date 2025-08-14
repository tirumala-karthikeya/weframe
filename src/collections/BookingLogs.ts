import { CollectionConfig } from 'payload/types';

export const BookingLogs: CollectionConfig = {
  slug: 'booking-logs',
  admin: {
    useAsTitle: 'action',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can only see booking logs from their own tenant
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
    create: ({ req: { user } }) => {
      if (!user) return false;
      return true; // Allow system to create booking logs
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      // Only admins can update booking logs
      return user.role === 'admin';
    },
    delete: ({ req: { user } }) => {
      if (!user) return false;
      // Only admins can delete booking logs
      return user.role === 'admin';
    },
  },
  fields: [
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
      hasMany: false,
    },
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
      name: 'action',
      type: 'select',
      required: true,
      options: [
        { label: 'Create Request', value: 'create_request' },
        { label: 'Auto Waitlist', value: 'auto_waitlist' },
        { label: 'Auto Confirm', value: 'auto_confirm' },
        { label: 'Promote from Waitlist', value: 'promote_from_waitlist' },
        { label: 'Cancel Confirmed', value: 'cancel_confirmed' },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      required: false,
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
