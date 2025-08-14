import { CollectionConfig } from 'payload/types';

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can only see events from their own tenant
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
    create: ({ req: { user } }) => {
      if (!user) return false;
      // Only organizers and admins can create events
      return user.role === 'organizer' || user.role === 'admin';
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      
      // Only organizers and admins can update events, and only for their tenant
      if (user.role !== 'organizer' && user.role !== 'admin') return false;
      
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
    delete: ({ req: { user } }) => {
      if (!user) return false;
      
      // Only admins can delete events, and only for their tenant
      if (user.role !== 'admin') return false;
      
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'textarea',
      required: true,
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'capacity',
      type: 'number',
      required: true,
      min: 1,
      admin: {
        description: 'Maximum number of attendees',
      },
    },
    {
      name: 'organizer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      hasMany: false,
      admin: {
        description: 'Event organizer',
      },
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      hasMany: false,
    },
    {
      name: 'confirmedCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
        description: 'Number of confirmed bookings',
      },
    },
    {
      name: 'waitlistedCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
        description: 'Number of waitlisted bookings',
      },
    },
    {
      name: 'canceledCount',
      type: 'number',
      defaultValue: 0,
      admin: {
        readOnly: true,
        description: 'Number of canceled bookings',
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
        
        // Set organizer from the authenticated user if not provided
        if (!data.organizer && req.user) {
          data.organizer = req.user.id;
        }
        
        return data;
      },
    ],
  },
};
