import { CollectionConfig } from 'payload/types';

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: {
    useAsTitle: 'name',
  },
  access: {
    read: ({ req: { user } }) => {
      if (!user) return false;
      return true;
    },
    create: ({ req: { user } }) => {
      if (!user) return false;
      return user.role === 'admin';
    },
    update: ({ req: { user } }) => {
      if (!user) return false;
      return user.role === 'admin';
    },
    delete: ({ req: { user } }) => {
      if (!user) return false;
      return user.role === 'admin';
    },
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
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
};
