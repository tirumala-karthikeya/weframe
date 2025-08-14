import payload from 'payload';

async function seedMinimal() {
  try {
    // Initialize Payload with minimal config
    await payload.init({
      secret: process.env.PAYLOAD_SECRET || 'your-secret-key',
      local: true,
    });

    console.log('🌱 Starting minimal database seeding...');

    // Create Tenants
    console.log('Creating tenants...');
    const tenant1 = await payload.create({
      collection: 'tenants',
      data: {
        name: 'TechCorp Events',
      },
    });

    const tenant2 = await payload.create({
      collection: 'tenants',
      data: {
        name: 'Marketing Solutions',
      },
    });

    console.log('✅ Tenants created:', tenant1.name, 'and', tenant2.name);

    // Create Users for Tenant 1
    console.log('Creating users for Tenant 1...');
    const organizer1 = await payload.create({
      collection: 'users',
      data: {
        name: 'John Organizer',
        email: 'organizer1@techcorp.com',
        password: 'password123',
        role: 'organizer',
        tenant: tenant1.id,
      },
    });

    const attendee1_1 = await payload.create({
      collection: 'users',
      data: {
        name: 'Alice Attendee',
        email: 'alice@techcorp.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant1.id,
      },
    });

    console.log('✅ Users created for Tenant 1');

    // Create Users for Tenant 2
    console.log('Creating users for Tenant 2...');
    const organizer2 = await payload.create({
      collection: 'users',
      data: {
        name: 'Sarah Organizer',
        email: 'organizer2@marketingsolutions.com',
        password: 'password123',
        role: 'organizer',
        tenant: tenant2.id,
      },
    });

    const attendee2_1 = await payload.create({
      collection: 'users',
      data: {
        name: 'David Attendee',
        email: 'david@marketingsolutions.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant2.id,
      },
    });

    console.log('✅ Users created for Tenant 2');

    console.log('\n🎉 Minimal database seeding completed successfully!');
    console.log('\n📋 Demo Credentials:');
    console.log('\nTenant 1 - TechCorp Events:');
    console.log('Organizer: organizer1@techcorp.com / password123');
    console.log('Attendee: alice@techcorp.com / password123');
    
    console.log('\nTenant 2 - Marketing Solutions:');
    console.log('Organizer: organizer2@marketingsolutions.com / password123');
    console.log('Attendee: david@marketingsolutions.com / password123');

    console.log('\n🚀 You can now test the basic system with these credentials!');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedMinimal();
