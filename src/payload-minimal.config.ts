import { buildConfig } from 'payload/config';
import path from 'path';

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: {
    user: 'users',
  },
  db: () => ({
    mongoURL: process.env.MONGODB_URI || 'mongodb+srv://jaddukarthikeya:karthikeya@cluster0.pazijj4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0',
  }) as any,
  collections: [
    {
      slug: 'tenants',
      admin: {
        useAsTitle: 'name',
      },
      access: {
        read: () => true,
        create: () => true,
        update: () => true,
        delete: () => true,
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
      ],
    },
    {
      slug: 'users',
      auth: true,
      admin: {
        useAsTitle: 'name',
      },
      access: {
        read: () => true,
        create: () => true,
        update: () => true,
        delete: () => true,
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
            { label: 'Attendee', value: 'attendee' },
            { label: 'Organizer', value: 'organizer' },
            { label: 'Admin', value: 'admin' },
          ],
          defaultValue: 'attendee',
        },
        {
          name: 'tenant',
          type: 'relationship',
          relationTo: 'tenants',
          required: true,
        },
      ],
    },
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  cors: ['http://localhost:3000', 'http://localhost:3001'],
  csrf: ['http://localhost:3000', 'http://localhost:3001'],
} as any);
