# WeFrame Event Booking System

A multi-tenant event booking system built with Payload CMS, Next.js, and MongoDB. This system supports multiple organizations (tenants) managing their own events, users, and bookings with complete data isolation.

## 🚀 Features

### Multi-Tenancy
- Complete data isolation between tenants
- Role-based access control (Attendee, Organizer, Admin)
- Tenant-specific event management

### Event Booking System
- **Capacity Management**: Automatic enforcement of event capacity limits
- **Waitlist System**: Automatic waitlisting when events are full
- **Smart Promotion**: Automatic promotion of oldest waitlisted booking when seats become available
- **Real-time Updates**: Live booking status updates

### Notifications & Logging
- **In-App Notifications**: Automatic notifications for all booking status changes
- **Activity Logging**: Comprehensive booking logs for tracking
- **Status Tracking**: Real-time status updates (confirmed, waitlisted, canceled, promoted)

### Organizer Dashboard
- **Event Overview**: Upcoming events with booking counts
- **Progress Indicators**: Circular progress bars showing capacity usage
- **Analytics**: Summary statistics (total events, bookings, etc.)
- **Activity Feed**: Recent booking activity and logs

### User Management
- **Role-Based Access**: Different permissions for attendees, organizers, and admins
- **Self-Service**: Users can manage their own bookings and notifications
- **Cross-Tenant Security**: Complete isolation between organizations

## 🏗️ Architecture

### Tech Stack
- **Backend**: Payload CMS (Headless CMS)
- **Frontend**: Next.js with TypeScript
- **Database**: MongoDB
- **Authentication**: JWT with bcrypt
- **Styling**: Tailwind CSS

### Collections Structure
```
Tenants
├── name (string)
└── createdAt (date)

Users
├── name (string)
├── email (string, unique)
├── role (attendee | organizer | admin)
├── tenant (relation → Tenants)
└── password (hashed)

Events
├── title (string)
├── description (rich text)
├── date (datetime)
├── capacity (number)
├── organizer (relation → Users)
├── tenant (relation → Tenants)
├── confirmedCount (number)
├── waitlistedCount (number)
└── canceledCount (number)

Bookings
├── event (relation → Events)
├── user (relation → Users)
├── status (confirmed | waitlisted | canceled)
├── tenant (relation → Tenants)
└── createdAt (date)

Notifications
├── user (relation → Users)
├── booking (relation → Bookings)
├── type (booking_confirmed | waitlisted | waitlist_promoted | booking_canceled)
├── title (string)
├── message (text)
├── read (boolean)
├── tenant (relation → Tenants)
└── createdAt (date)

BookingLogs
├── booking (relation → Bookings)
├── event (relation → Events)
├── user (relation → Users)
├── action (create_request | auto_waitlist | auto_confirm | promote_from_waitlist | cancel_confirmed)
├── note (string)
├── tenant (relation → Tenants)
└── createdAt (date)
```

## 📋 Prerequisites

- Node.js 18+ 
- MongoDB (local or cloud)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd weframe-event-booking
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env.local
   ```
   
   Update `.env.local` with your configuration:
   ```env
   MONGODB_URI=your_mongodb_connection_string
   PAYLOAD_SECRET=your_payload_secret_key
   NEXT_PUBLIC_SERVER_URL=http://localhost:3000
   ```

4. **Seed the database**
   ```bash
   npm run seed-mongodb
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Payload Admin: http://localhost:3000/admin

## 🎯 Demo Credentials

After running the seed script, you can test the system with these credentials:

### Tenant 1 - TechCorp Events
- **Organizer**: `organizer1@techcorp.com` / `password123`
- **Attendee**: `alice@techcorp.com` / `password123`
- **Attendee**: `bob@techcorp.com` / `password123`
- **Attendee**: `carol@techcorp.com` / `password123`

### Tenant 2 - Marketing Solutions
- **Organizer**: `organizer2@marketingsolutions.com` / `password123`
- **Attendee**: `david@marketingsolutions.com` / `password123`
- **Attendee**: `eva@marketingsolutions.com` / `password123`
- **Attendee**: `frank@marketingsolutions.com` / `password123`

## 🔄 Booking Flow

### 1. Creating a Booking
1. User selects an event and clicks "Book Event"
2. System checks event capacity
3. If capacity available:
   - Status set to "confirmed"
   - Notification created
   - Booking log created
4. If event full:
   - Status set to "waitlisted"
   - Notification created
   - Booking log created

### 2. Canceling a Booking
1. User cancels a confirmed booking
2. Booking status changed to "canceled"
3. Notification created for cancellation
4. Booking log created
5. System checks for waitlisted bookings
6. If waitlisted bookings exist:
   - Oldest waitlisted booking promoted to "confirmed"
   - Notification created for promotion
   - Booking log created

### 3. Waitlist Promotion
- Automatic promotion when confirmed bookings are canceled
- FIFO (First In, First Out) promotion system
- Real-time notifications for promoted users

## 🔐 Access Control

### Attendee
- Can book events for themselves
- Can view their own bookings and notifications
- Can cancel their own confirmed bookings
- Cannot access other users' data

### Organizer
- Can manage events for their tenant
- Can view all bookings for their tenant's events
- Can access organizer dashboard
- Cannot access other tenants' data

### Admin
- Full access for their tenant
- Can manage users within their tenant
- Can delete events and bookings
- Cannot access other tenants' data

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Events
- `GET /api/events` - List events for tenant
- `POST /api/book-event` - Book an event
- `POST /api/cancel-booking` - Cancel a booking

### User Data
- `GET /api/my-bookings` - Get user's bookings
- `GET /api/my-notifications` - Get user's notifications
- `POST /api/notifications/:id/read` - Mark notification as read

### Dashboard
- `GET /api/dashboard` - Get organizer dashboard data

## 🎨 UI Components

### Dashboard Features
- **Summary Analytics**: Total events, confirmed bookings, waitlisted, canceled
- **Progress Indicators**: Circular progress bars for event capacity
- **Recent Activity**: Last 5 booking logs with user and event details
- **Event Management**: Upcoming events with real-time booking counts

### Responsive Design
- Mobile-first approach
- Tailwind CSS for styling
- Modern, clean interface
- Loading states and error handling

## 🚀 Deployment

### Vercel Deployment
1. **Connect to Vercel**
   ```bash
   npm install -g vercel
   vercel login
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Environment Variables**
   Set the following in Vercel dashboard:
   - `MONGODB_URI`
   - `PAYLOAD_SECRET`
   - `NEXT_PUBLIC_SERVER_URL`

### Other Platforms
The application can be deployed to any platform that supports Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🔧 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run seed-mongodb # Seed database with test data
```

### Project Structure
```
src/
├── collections/     # Payload CMS collections
├── pages/          # Next.js pages and API routes
├── styles/         # Global styles
└── utils/          # Utility functions
```

## 🧪 Testing

### Manual Testing Scenarios
1. **Multi-tenant Isolation**
   - Login as user from Tenant 1
   - Verify cannot see Tenant 2 data
   - Switch to Tenant 2 user
   - Verify cannot see Tenant 1 data

2. **Booking Flow**
   - Book event with available capacity → Should be confirmed
   - Book event at full capacity → Should be waitlisted
   - Cancel confirmed booking → Should promote waitlisted booking

3. **Notifications**
   - Verify notifications created for all status changes
   - Test marking notifications as read
   - Verify notification counts update

4. **Dashboard**
   - Login as organizer
   - Verify dashboard shows correct analytics
   - Check progress indicators update
   - Verify recent activity feed

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the demo credentials for testing

## 🎥 Demo Video

The demo video shows:
1. Booking flow until event is full → user becomes waitlisted
2. Canceling a confirmed booking → oldest waitlisted booking is promoted
3. Notifications generated for each status change
4. Organizer dashboard with progress bars, analytics, and recent activity
5. Access control preventing cross-tenant access

---

**Built with ❤️ using Payload CMS, Next.js, and MongoDB**
