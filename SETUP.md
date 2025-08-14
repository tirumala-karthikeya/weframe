# WeFrame Event Booking System - Setup Guide

This guide provides detailed step-by-step instructions for setting up and running the WeFrame Event Booking System.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (version 18 or higher)
  ```bash
  node --version
  # Should show v18.x.x or higher
  ```

- **npm** (comes with Node.js)
  ```bash
  npm --version
  # Should show 8.x.x or higher
  ```

- **MongoDB** (local installation or cloud service)
  - Local: MongoDB Community Server
  - Cloud: MongoDB Atlas (recommended for production)

## 🛠️ Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd weframe-event-booking
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Payload CMS
- Next.js
- MongoDB driver
- Authentication libraries
- UI components

### 3. Environment Configuration

Create your environment file:

```bash
cp env.example .env.local
```

Edit `.env.local` with your configuration:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/weframe-events?retryWrites=true&w=majority

# Payload CMS Configuration
PAYLOAD_SECRET=your-super-secret-key-here-make-it-long-and-random

# Next.js Configuration
NEXT_PUBLIC_SERVER_URL=http://localhost:3000

# Optional: JWT Secret (if different from PAYLOAD_SECRET)
JWT_SECRET=your-jwt-secret-key-here
```

**Important Notes:**
- Replace `MONGODB_URI` with your actual MongoDB connection string
- Generate a strong `PAYLOAD_SECRET` (at least 32 characters)
- For production, use HTTPS URLs

### 4. Database Setup

#### Option A: MongoDB Atlas (Recommended)

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a free account or sign in
3. Create a new cluster
4. Set up database access (create a user with read/write permissions)
5. Set up network access (allow your IP or 0.0.0.0/0 for all IPs)
6. Get your connection string and update `MONGODB_URI`

#### Option B: Local MongoDB

1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Start MongoDB service
3. Use connection string: `mongodb://localhost:27017/weframe-events`

### 5. Seed the Database

Run the seed script to populate the database with test data:

```bash
npm run seed-mongodb
```

This will create:
- 2 tenants (TechCorp Events, Marketing Solutions)
- 8 users (1 organizer + 3 attendees per tenant)
- 4 events (2 per tenant)
- Initial bookings for testing

**Expected Output:**
```
🌱 Starting MongoDB seeding...
✅ Connected to MongoDB
✅ Cleared existing data
Creating tenants...
✅ Tenants created: TechCorp Events and Marketing Solutions
Creating users for Tenant 1...
Creating users for Tenant 2...
✅ Users created for both tenants
Creating events for Tenant 1...
Creating events for Tenant 2...
✅ Events created for both tenants
Creating initial bookings...
✅ Initial bookings created

🎉 MongoDB seeding completed successfully!

📋 Demo Credentials:
...
```

### 6. Start the Development Server

```bash
npm run dev
```

The application will start and be available at:
- **Frontend**: http://localhost:3000
- **Payload Admin**: http://localhost:3000/admin

### 7. Verify Installation

1. **Check Frontend**: Visit http://localhost:3000
   - Should show the login page
   - No errors in browser console

2. **Check Admin Panel**: Visit http://localhost:3000/admin
   - Should show Payload CMS admin interface
   - Can log in with any of the demo credentials

3. **Test Login**: Use demo credentials to log in
   - Try: `organizer1@techcorp.com` / `password123`

## 🎯 Testing the System

### 1. Multi-Tenant Isolation Test

1. Login as `alice@techcorp.com` (Tenant 1)
2. Browse events - should only see TechCorp events
3. Logout and login as `david@marketingsolutions.com` (Tenant 2)
4. Browse events - should only see Marketing Solutions events

### 2. Booking Flow Test

1. Login as an attendee
2. Go to Events page
3. Book an event with available capacity
4. Verify booking is confirmed
5. Book another event until it's full
6. Verify subsequent bookings are waitlisted

### 3. Waitlist Promotion Test

1. Login as an attendee
2. Book an event that's already full (gets waitlisted)
3. Login as another attendee
4. Cancel a confirmed booking for the same event
5. Check that the waitlisted booking gets promoted

### 4. Dashboard Test

1. Login as an organizer (`organizer1@techcorp.com`)
2. Go to Dashboard
3. Verify analytics are displayed
4. Check progress indicators
5. Review recent activity feed

## 🔧 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:**
- Ensure MongoDB is running
- Check connection string in `.env.local`
- Verify network access if using Atlas

#### 2. Payload Secret Error
```
Error: PAYLOAD_SECRET environment variable is required
```
**Solution:**
- Ensure `.env.local` file exists
- Verify `PAYLOAD_SECRET` is set
- Restart the development server

#### 3. Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::3000
```
**Solution:**
- Kill existing process: `npx kill-port 3000`
- Or use different port: `npm run dev -- -p 3001`

#### 4. Build Errors
```
Error: Cannot find module 'payload'
```
**Solution:**
- Delete `node_modules` and `package-lock.json`
- Run `npm install` again
- Clear Next.js cache: `rm -rf .next`

### Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint

# Seed database
npm run seed-mongodb

# Access Payload CLI
npx payload
```

## 🚀 Production Deployment

### Environment Variables for Production

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/weframe-events?retryWrites=true&w=majority
PAYLOAD_SECRET=your-production-secret-key-here
NEXT_PUBLIC_SERVER_URL=https://your-domain.com
JWT_SECRET=your-production-jwt-secret
```

### Build and Deploy

```bash
# Build the application
npm run build

# Start production server
npm run start
```

### Platform-Specific Deployment

#### Vercel
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically

#### Netlify
1. Build command: `npm run build`
2. Publish directory: `.next`
3. Set environment variables

#### Railway
1. Connect GitHub repository
2. Set environment variables
3. Deploy automatically

## 📊 Monitoring and Logs

### Application Logs
- Check console output during development
- Monitor server logs in production
- Use logging services for production monitoring

### Database Monitoring
- Monitor MongoDB Atlas metrics (if using Atlas)
- Check connection pool usage
- Monitor query performance

### Performance Monitoring
- Use Next.js built-in analytics
- Monitor API response times
- Track user interactions

## 🔒 Security Considerations

### Environment Variables
- Never commit `.env.local` to version control
- Use strong, unique secrets
- Rotate secrets regularly

### Database Security
- Use MongoDB Atlas for production
- Enable network access restrictions
- Use strong database passwords

### API Security
- All endpoints require authentication
- Multi-tenant data isolation enforced
- Role-based access control implemented

## 📞 Support

If you encounter issues:

1. **Check the logs** for error messages
2. **Verify environment variables** are set correctly
3. **Test with demo credentials** to isolate issues
4. **Check MongoDB connection** and permissions
5. **Review the README** for additional information

For additional help:
- Create an issue in the repository
- Check the documentation
- Review the demo video for expected behavior

---

**Happy coding! 🎉**
