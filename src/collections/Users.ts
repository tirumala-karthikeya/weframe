import { CollectionConfig } from 'payload/types';
import bcrypt from 'bcryptjs';

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'name',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      
      // Users can only see users from their own tenant
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
    create: ({ req: { user } }) => {
      if (!user) return false;
      // Only admins can create users
      return user.role === 'admin';
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      
      // Allow updates for users in the same tenant
      return {
        tenant: {
          equals: user.tenant,
        },
      };
    },
    delete: ({ req: { user } }) => {
      if (!user) return false;
      // Only admins can delete users, and only from their tenant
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
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      options: [
        {
          label: 'Attendee',
          value: 'attendee',
        },
        {
          label: 'Organizer',
          value: 'organizer',
        },
        {
          label: 'Admin',
          value: 'admin',
        },
      ],
      defaultValue: 'attendee',
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
      hasMany: false,
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        // Hash password if it's being changed
        if (data.password) {
          data.password = await bcrypt.hash(data.password, 10);
        }
        
        // Set tenant from the authenticated user if not provided
        if (!data.tenant && req.user) {
          data.tenant = req.user.tenant;
        }
        
        return data;
      },
    ],
  },
};
