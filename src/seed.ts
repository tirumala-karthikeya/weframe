import payload from 'payload';
import { getPayload } from 'payload/dist/payload';

async function seed() {
  try {
    // Initialize Payload
    const payloadInstance = await getPayload({
      secret: process.env.PAYLOAD_SECRET || 'your-secret-key',
      local: true,
    });

    console.log('🌱 Starting database seeding...');

    // Create Tenants
    console.log('Creating tenants...');
    const tenant1 = await payloadInstance.create({
      collection: 'tenants',
      data: {
        name: 'TechCorp Events',
      },
    });

    const tenant2 = await payloadInstance.create({
      collection: 'tenants',
      data: {
        name: 'Marketing Solutions',
      },
    });

    console.log('✅ Tenants created:', tenant1.name, 'and', tenant2.name);

    // Create Users for Tenant 1
    console.log('Creating users for Tenant 1...');
    const organizer1 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'John Organizer',
        email: 'organizer1@techcorp.com',
        password: 'password123',
        role: 'organizer',
        tenant: tenant1.id,
      },
    });

    const attendee1_1 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'Alice Attendee',
        email: 'alice@techcorp.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant1.id,
      },
    });

    const attendee1_2 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'Bob Attendee',
        email: 'bob@techcorp.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant1.id,
      },
    });

    const attendee1_3 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'Carol Attendee',
        email: 'carol@techcorp.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant1.id,
      },
    });

    // Create Users for Tenant 2
    console.log('Creating users for Tenant 2...');
    const organizer2 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'Sarah Organizer',
        email: 'organizer2@marketingsolutions.com',
        password: 'password123',
        role: 'organizer',
        tenant: tenant2.id,
      },
    });

    const attendee2_1 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'David Attendee',
        email: 'david@marketingsolutions.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant2.id,
      },
    });

    const attendee2_2 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'Eva Attendee',
        email: 'eva@marketingsolutions.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant2.id,
      },
    });

    const attendee2_3 = await payloadInstance.create({
      collection: 'users',
      data: {
        name: 'Frank Attendee',
        email: 'frank@marketingsolutions.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant2.id,
      },
    });

    console.log('✅ Users created for both tenants');

    // Create Events for Tenant 1
    console.log('Creating events for Tenant 1...');
    const event1_1 = await payloadInstance.create({
      collection: 'events',
      data: {
        title: 'Tech Conference 2024',
        description: [
          {
            children: [
              {
                text: 'Join us for the biggest tech conference of the year! Learn about the latest trends in AI, machine learning, and web development.',
              },
            ],
          },
        ],
        date: new Date('2024-12-15T10:00:00Z').toISOString(),
        capacity: 50,
        organizer: organizer1.id,
        tenant: tenant1.id,
      },
    });

    const event1_2 = await payloadInstance.create({
      collection: 'events',
      data: {
        title: 'Workshop: React Best Practices',
        description: [
          {
            children: [
              {
                text: 'A hands-on workshop covering React best practices, performance optimization, and modern development patterns.',
              },
            ],
          },
        ],
        date: new Date('2024-12-20T14:00:00Z').toISOString(),
        capacity: 20,
        organizer: organizer1.id,
        tenant: tenant1.id,
      },
    });

    // Create Events for Tenant 2
    console.log('Creating events for Tenant 2...');
    const event2_1 = await payloadInstance.create({
      collection: 'events',
      data: {
        title: 'Digital Marketing Summit',
        description: [
          {
            children: [
              {
                text: 'Discover the latest digital marketing strategies, SEO techniques, and social media trends.',
              },
            ],
          },
        ],
        date: new Date('2024-12-18T09:00:00Z').toISOString(),
        capacity: 100,
        organizer: organizer2.id,
        tenant: tenant2.id,
      },
    });

    const event2_2 = await payloadInstance.create({
      collection: 'events',
      data: {
        title: 'Content Creation Workshop',
        description: [
          {
            children: [
              {
                text: 'Learn how to create engaging content that converts. From blog posts to social media content.',
              },
            ],
          },
        ],
        date: new Date('2024-12-22T13:00:00Z').toISOString(),
        capacity: 30,
        organizer: organizer2.id,
        tenant: tenant2.id,
      },
    });

    console.log('✅ Events created for both tenants');

    // Create some initial bookings to test the system
    console.log('Creating initial bookings...');

    // Tenant 1 bookings
    await payloadInstance.create({
      collection: 'bookings',
      data: {
        event: event1_1.id,
        user: attendee1_1.id,
        tenant: tenant1.id,
      },
    });

    await payloadInstance.create({
      collection: 'bookings',
      data: {
        event: event1_1.id,
        user: attendee1_2.id,
        tenant: tenant1.id,
      },
    });

    await payloadInstance.create({
      collection: 'bookings',
      data: {
        event: event1_2.id,
        user: attendee1_3.id,
        tenant: tenant1.id,
      },
    });

    // Tenant 2 bookings
    await payloadInstance.create({
      collection: 'bookings',
      data: {
        event: event2_1.id,
        user: attendee2_1.id,
        tenant: tenant2.id,
      },
    });

    await payloadInstance.create({
      collection: 'bookings',
      data: {
        event: event2_2.id,
        user: attendee2_2.id,
        tenant: tenant2.id,
      },
    });

    console.log('✅ Initial bookings created');

    console.log('\n🎉 Database seeding completed successfully!');
    console.log('\n📋 Demo Credentials:');
    console.log('\nTenant 1 - TechCorp Events:');
    console.log('Organizer: organizer1@techcorp.com / password123');
    console.log('Attendee: alice@techcorp.com / password123');
    console.log('Attendee: bob@techcorp.com / password123');
    console.log('Attendee: carol@techcorp.com / password123');
    
    console.log('\nTenant 2 - Marketing Solutions:');
    console.log('Organizer: organizer2@marketingsolutions.com / password123');
    console.log('Attendee: david@marketingsolutions.com / password123');
    console.log('Attendee: eva@marketingsolutions.com / password123');
    console.log('Attendee: frank@marketingsolutions.com / password123');

    console.log('\n🚀 You can now test the booking system with these credentials!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seed();
