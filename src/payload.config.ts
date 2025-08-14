import { buildConfig } from 'payload/config';
import path from 'path';
import { Users } from './collections/Users';
import { Tenants } from './collections/Tenants';
import { Events } from './collections/Events';
import { Bookings } from './collections/Bookings';
import { Notifications } from './collections/Notifications';
import { BookingLogs } from './collections/BookingLogs';

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: {
    user: Users.slug,
  },
  db: () => ({
    mongoURL: process.env.MONGODB_URI || 'mongodb+srv://jaddukarthikeya:karthikeya@cluster0.pazijj4.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0',
  }) as any,
  editor: {
    slate: true,
    validate: () => true,
  } as any,
  graphQL: {
    schemaOutputFile: path.resolve(__dirname, 'generated-schema.graphql'),
  },
  collections: [
    Tenants,
    Users,
    Events,
    Bookings,
    Notifications,
    BookingLogs,
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  cors: ['http://localhost:3000', 'http://localhost:3001'],
  csrf: ['http://localhost:3000', 'http://localhost:3001'],
} as any);
