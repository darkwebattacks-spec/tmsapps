import { db } from '../src/lib/db';
import { hash } from 'bcryptjs';

async function main() {
  console.log('Starting seed...');

  // Create subscription plans
  const plans = await Promise.all([
    db.subscriptionPlan.upsert({
      where: { code: 'STARTER' },
      update: {},
      create: {
        name: 'Starter',
        code: 'STARTER',
        description: 'Perfect for small businesses',
        priceMonthly: 99,
        priceYearly: 999,
        maxUsers: 5,
        maxShipments: 100,
        maxVehicles: 10,
        maxDrivers: 10,
        features: { basicTracking: true, basicReporting: true },
      },
    }),
    db.subscriptionPlan.upsert({
      where: { code: 'PROFESSIONAL' },
      update: {},
      create: {
        name: 'Professional',
        code: 'PROFESSIONAL',
        description: 'For growing logistics companies',
        priceMonthly: 299,
        priceYearly: 2999,
        maxUsers: 20,
        maxShipments: 1000,
        maxVehicles: 50,
        maxDrivers: 50,
        features: { basicTracking: true, advancedReporting: true, marketplace: true },
      },
    }),
    db.subscriptionPlan.upsert({
      where: { code: 'ENTERPRISE' },
      update: {},
      create: {
        name: 'Enterprise',
        code: 'ENTERPRISE',
        description: 'For large scale operations',
        priceMonthly: 999,
        priceYearly: 9999,
        maxUsers: -1,
        maxShipments: -1,
        maxVehicles: -1,
        maxDrivers: -1,
        features: { 
          basicTracking: true, 
          advancedReporting: true, 
          marketplace: true,
          api: true,
          sso: true,
          whiteLabel: true,
        },
      },
    }),
  ]);

  console.log('Created subscription plans:', plans.length);

  // Create demo tenant
  const tenant = await db.tenant.upsert({
    where: { slug: 'demo' },
    update: {},
    create: {
      name: 'Demo Logistics',
      slug: 'demo',
      planId: plans[2].id,
      status: 'ACTIVE',
      currency: 'USD',
      timezone: 'America/New_York',
      locale: 'en',
      features: { 
        basicTracking: true, 
        advancedReporting: true, 
        marketplace: true,
        api: true,
      },
      settings: { notifications: { email: true, sms: true } },
    },
  });

  console.log('Created tenant:', tenant.name);

  // Create roles
  const superAdminRole = await db.role.upsert({
    where: { code: 'SUPER_ADMIN' },
    update: {},
    create: {
      name: 'Super Administrator',
      code: 'SUPER_ADMIN',
      description: 'Platform administrator with full system access',
      isSystem: true,
    },
  });

  const adminRole = await db.role.upsert({
    where: { code: 'ADMIN' },
    update: {},
    create: {
      name: 'Administrator',
      code: 'ADMIN',
      description: 'Tenant administrator with full access',
      isSystem: true,
    },
  });

  const dispatcherRole = await db.role.upsert({
    where: { code: 'DISPATCHER' },
    update: {},
    create: {
      name: 'Dispatcher',
      code: 'DISPATCHER',
      description: 'Dispatch operations access',
      isSystem: true,
    },
  });

  const vendorRole = await db.role.upsert({
    where: { code: 'VENDOR' },
    update: {},
    create: {
      name: 'Vendor',
      code: 'VENDOR',
      description: 'Vendor portal access',
      isSystem: true,
    },
  });

  const driverRole = await db.role.upsert({
    where: { code: 'DRIVER' },
    update: {},
    create: {
      name: 'Driver',
      code: 'DRIVER',
      description: 'Driver app access',
      isSystem: true,
    },
  });

  const shipperRole = await db.role.upsert({
    where: { code: 'SHIPPER' },
    update: {},
    create: {
      name: 'Shipper',
      code: 'SHIPPER',
      description: 'Shipper portal access for booking shipments',
      isSystem: true,
    },
  });

  const financeRole = await db.role.upsert({
    where: { code: 'FINANCE' },
    update: {},
    create: {
      name: 'Finance Manager',
      code: 'FINANCE',
      description: 'Finance and billing access',
      isSystem: true,
    },
  });

  const operationsRole = await db.role.upsert({
    where: { code: 'OPERATIONS' },
    update: {},
    create: {
      name: 'Operations Manager',
      code: 'OPERATIONS',
      description: 'Operations management access',
      isSystem: true,
    },
  });

  console.log('Created roles');

  // Create password hash
  const passwordHash = await hash('Demo@123', 10);

  // ============================================
  // CREATE USERS FOR EACH ROLE
  // ============================================

  // 1. SUPER_ADMIN - Platform Administrator
  const superAdminUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'superadmin@tms.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'superadmin@tms.com',
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      phone: '+1 555-0001',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: superAdminUser.id, roleId: superAdminRole.id } },
    update: {},
    create: {
      userId: superAdminUser.id,
      roleId: superAdminRole.id,
    },
  });

  console.log('Created SUPER_ADMIN user:', superAdminUser.email);

  // 2. ADMIN - Tenant Administrator
  const adminUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'admin@demo.com' } },
    update: { passwordHash },
    create: {
      tenantId: tenant.id,
      email: 'admin@demo.com',
      passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      phone: '+1 555-0100',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });

  console.log('Created ADMIN user:', adminUser.email);

  // 3. DISPATCHER
  const dispatcherUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'dispatcher@demo.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'dispatcher@demo.com',
      passwordHash,
      firstName: 'Sarah',
      lastName: 'Dispatcher',
      phone: '+1 555-0200',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: dispatcherUser.id, roleId: dispatcherRole.id } },
    update: {},
    create: {
      userId: dispatcherUser.id,
      roleId: dispatcherRole.id,
    },
  });

  console.log('Created DISPATCHER user:', dispatcherUser.email);

  // 4. VENDOR
  const vendorUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'vendor@demo.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'vendor@demo.com',
      passwordHash,
      firstName: 'Victor',
      lastName: 'Vendor',
      phone: '+1 555-0300',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: vendorUser.id, roleId: vendorRole.id } },
    update: {},
    create: {
      userId: vendorUser.id,
      roleId: vendorRole.id,
    },
  });

  console.log('Created VENDOR user:', vendorUser.email);

  // 5. DRIVER
  const driverUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'driver@demo.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'driver@demo.com',
      passwordHash,
      firstName: 'David',
      lastName: 'Driver',
      phone: '+1 555-0400',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: driverUser.id, roleId: driverRole.id } },
    update: {},
    create: {
      userId: driverUser.id,
      roleId: driverRole.id,
    },
  });

  console.log('Created DRIVER user:', driverUser.email);

  // 6. SHIPPER
  const shipperUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'shipper@demo.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'shipper@demo.com',
      passwordHash,
      firstName: 'Steven',
      lastName: 'Shipper',
      phone: '+1 555-0500',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: shipperUser.id, roleId: shipperRole.id } },
    update: {},
    create: {
      userId: shipperUser.id,
      roleId: shipperRole.id,
    },
  });

  console.log('Created SHIPPER user:', shipperUser.email);

  // 7. FINANCE Manager
  const financeUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'finance@demo.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'finance@demo.com',
      passwordHash,
      firstName: 'Fiona',
      lastName: 'Finance',
      phone: '+1 555-0600',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: financeUser.id, roleId: financeRole.id } },
    update: {},
    create: {
      userId: financeUser.id,
      roleId: financeRole.id,
    },
  });

  console.log('Created FINANCE user:', financeUser.email);

  // 8. OPERATIONS Manager
  const operationsUser = await db.user.upsert({
    where: { tenantId_email: { tenantId: tenant.id, email: 'operations@demo.com' } },
    update: {},
    create: {
      tenantId: tenant.id,
      email: 'operations@demo.com',
      passwordHash,
      firstName: 'Oliver',
      lastName: 'Operations',
      phone: '+1 555-0700',
      status: 'ACTIVE',
      emailVerified: new Date(),
    },
  });

  await db.userRole.upsert({
    where: { userId_roleId: { userId: operationsUser.id, roleId: operationsRole.id } },
    update: {},
    create: {
      userId: operationsUser.id,
      roleId: operationsRole.id,
    },
  });

  console.log('Created OPERATIONS user:', operationsUser.email);

  // Create vehicle types
  const vehicleTypes = await Promise.all([
    db.vehicleType.upsert({
      where: { code: 'DRY_VAN' },
      update: {},
      create: {
        name: 'Dry Van',
        code: 'DRY_VAN',
        description: 'Standard enclosed trailer',
        maxWeight: 24000,
        maxVolume: 60,
        length: 16,
        width: 2.6,
        height: 2.7,
        isActive: true,
      },
    }),
    db.vehicleType.upsert({
      where: { code: 'REEFER' },
      update: {},
      create: {
        name: 'Refrigerated',
        code: 'REEFER',
        description: 'Temperature controlled trailer',
        maxWeight: 22000,
        maxVolume: 55,
        length: 16,
        width: 2.6,
        height: 2.7,
        isActive: true,
      },
    }),
    db.vehicleType.upsert({
      where: { code: 'FLATBED' },
      update: {},
      create: {
        name: 'Flatbed',
        code: 'FLATBED',
        description: 'Open flatbed trailer',
        maxWeight: 40000,
        maxVolume: 0,
        length: 14,
        width: 2.5,
        height: 0,
        isActive: true,
      },
    }),
    db.vehicleType.upsert({
      where: { code: 'SPRINTER' },
      update: {},
      create: {
        name: 'Sprinter Van',
        code: 'SPRINTER',
        description: 'Small delivery van',
        maxWeight: 1500,
        maxVolume: 15,
        length: 4.3,
        width: 1.7,
        height: 1.9,
        isActive: true,
      },
    }),
  ]);

  console.log('Created vehicle types:', vehicleTypes.length);

  // Create sample vendors with linked user
  const vendors = await Promise.all([
    db.vendor.create({
      data: {
        tenantId: tenant.id,
        userId: vendorUser.id,
        companyName: 'Swift Logistics Inc',
        contactName: 'Victor Vendor',
        email: 'vendor@demo.com',
        phone: '+1 555-0300',
        city: 'Los Angeles',
        state: 'CA',
        country: 'US',
        rating: 4.8,
        totalTrips: 245,
        completedTrips: 238,
        onTimeRate: 96.5,
        complianceScore: 98,
        status: 'ACTIVE',
        verifiedAt: new Date(),
      },
    }),
    db.vendor.create({
      data: {
        tenantId: tenant.id,
        companyName: 'FastTrack Transport',
        contactName: 'Mike Johnson',
        email: 'mike@fasttrack.com',
        phone: '+1 555-0102',
        city: 'Chicago',
        state: 'IL',
        country: 'US',
        rating: 4.5,
        totalTrips: 189,
        completedTrips: 180,
        onTimeRate: 94.2,
        complianceScore: 95,
        status: 'ACTIVE',
        verifiedAt: new Date(),
      },
    }),
  ]);

  console.log('Created vendors:', vendors.length);

  // Create sample shippers with linked user
  const shippers = await Promise.all([
    db.shipper.create({
      data: {
        tenantId: tenant.id,
        userId: shipperUser.id,
        companyName: 'Acme Corp',
        contactName: 'Steven Shipper',
        email: 'shipper@demo.com',
        phone: '+1 555-0500',
        city: 'New York',
        state: 'NY',
        country: 'US',
        creditLimit: 100000,
        creditUsed: 25000,
        paymentTerms: 30,
        rating: 4.9,
        totalShipments: 156,
        status: 'ACTIVE',
      },
    }),
    db.shipper.create({
      data: {
        tenantId: tenant.id,
        companyName: 'TechStart Inc',
        contactName: 'Bob Wilson',
        email: 'bob@techstart.com',
        phone: '+1 555-0202',
        city: 'San Francisco',
        state: 'CA',
        country: 'US',
        creditLimit: 50000,
        creditUsed: 12000,
        paymentTerms: 30,
        rating: 4.7,
        totalShipments: 89,
        status: 'ACTIVE',
      },
    }),
  ]);

  console.log('Created shippers:', shippers.length);

  // Create sample customers
  const customers = await Promise.all([
    db.customer.create({
      data: {
        tenantId: tenant.id,
        companyName: 'Global Retail Co',
        contactName: 'Carol Davis',
        email: 'carol@globalretail.com',
        phone: '+1 555-0301',
        billingCity: 'Chicago',
        billingState: 'IL',
        billingCountry: 'US',
        creditLimit: 200000,
        creditUsed: 45000,
        paymentTerms: 45,
        rating: 4.8,
        status: 'ACTIVE',
      },
    }),
  ]);

  console.log('Created customers:', customers.length);

  // Create sample drivers with linked user
  const drivers = await Promise.all([
    db.driver.create({
      data: {
        tenantId: tenant.id,
        userId: driverUser.id,
        vendorId: vendors[0].id,
        firstName: 'David',
        lastName: 'Driver',
        email: 'driver@demo.com',
        phone: '+1 555-0400',
        licenseNumber: 'DL123456',
        licenseExpiry: new Date('2025-06-15'),
        licenseClass: 'A',
        rating: 4.9,
        totalTrips: 125,
        completedTrips: 122,
        onTimeRate: 97.5,
        status: 'ACTIVE',
        verifiedAt: new Date(),
      },
    }),
    db.driver.create({
      data: {
        tenantId: tenant.id,
        vendorId: vendors[0].id,
        firstName: 'Maria',
        lastName: 'Garcia',
        email: 'maria@swiftlogistics.com',
        phone: '+1 555-0402',
        licenseNumber: 'DL789012',
        licenseExpiry: new Date('2024-12-20'),
        licenseClass: 'A',
        rating: 4.8,
        totalTrips: 98,
        completedTrips: 95,
        onTimeRate: 96.2,
        status: 'ACTIVE',
        verifiedAt: new Date(),
      },
    }),
  ]);

  console.log('Created drivers:', drivers.length);

  // Create sample vehicles
  const vehicles = await Promise.all([
    db.vehicle.create({
      data: {
        tenantId: tenant.id,
        vendorId: vendors[0].id,
        vehicleTypeId: vehicleTypes[0].id,
        registrationNo: 'ABC-1234',
        make: 'Volvo',
        model: 'VNL 760',
        year: 2022,
        capacity: 24000,
        status: 'ACTIVE',
      },
    }),
    db.vehicle.create({
      data: {
        tenantId: tenant.id,
        vendorId: vendors[0].id,
        vehicleTypeId: vehicleTypes[1].id,
        registrationNo: 'DEF-5678',
        make: 'Freightliner',
        model: 'Cascadia',
        year: 2023,
        capacity: 22000,
        status: 'ACTIVE',
      },
    }),
    db.vehicle.create({
      data: {
        tenantId: tenant.id,
        vendorId: vendors[1].id,
        vehicleTypeId: vehicleTypes[0].id,
        registrationNo: 'GHI-9012',
        make: 'Kenworth',
        model: 'T680',
        year: 2021,
        capacity: 24000,
        status: 'ACTIVE',
      },
    }),
  ]);

  console.log('Created vehicles:', vehicles.length);

  // Create sample shipments
  const shipments = await Promise.all([
    db.shipment.create({
      data: {
        tenantId: tenant.id,
        shipperId: shippers[0].id,
        shipmentNumber: 'SHP-2024-001',
        status: 'IN_TRANSIT',
        priority: 'HIGH',
        description: 'Electronics shipment - High value goods',
        totalWeight: 500,
        totalVolume: 12,
        totalPieces: 25,
        currency: 'USD',
        value: 50000,
        hazardous: false,
        insuranceRequired: true,
        pickupDate: new Date('2024-01-15'),
        deliveryDate: new Date('2024-01-18'),
        stops: {
          create: [
            {
              sequence: 1,
              type: 'PICKUP',
              address: '123 Industrial Blvd',
              city: 'Los Angeles',
              state: 'CA',
              country: 'US',
              postalCode: '90001',
              contactName: 'Warehouse Manager',
              contactPhone: '+1 555-1001',
              plannedDate: new Date('2024-01-15'),
              status: 'COMPLETED',
            },
            {
              sequence: 2,
              type: 'DELIVERY',
              address: '456 Commerce St',
              city: 'New York',
              state: 'NY',
              country: 'US',
              postalCode: '10001',
              contactName: 'Receiving Dept',
              contactPhone: '+1 555-1002',
              plannedDate: new Date('2024-01-18'),
              status: 'PENDING',
            },
          ],
        },
        items: {
          create: [
            {
              description: 'Electronics - Laptops',
              quantity: 10,
              weight: 200,
              value: 25000,
              isFragile: true,
            },
            {
              description: 'Electronics - Monitors',
              quantity: 15,
              weight: 300,
              value: 25000,
              isFragile: true,
            },
          ],
        },
      },
    }),
    db.shipment.create({
      data: {
        tenantId: tenant.id,
        shipperId: shippers[1].id,
        shipmentNumber: 'SHP-2024-002',
        status: 'PENDING',
        priority: 'NORMAL',
        description: 'General merchandise',
        totalWeight: 1200,
        totalVolume: 25,
        totalPieces: 40,
        currency: 'USD',
        hazardous: false,
        insuranceRequired: false,
        pickupDate: new Date('2024-01-20'),
        deliveryDate: new Date('2024-01-22'),
        stops: {
          create: [
            {
              sequence: 1,
              type: 'PICKUP',
              address: '789 Tech Park',
              city: 'San Francisco',
              state: 'CA',
              country: 'US',
              postalCode: '94102',
              contactName: 'Shipping Dept',
              contactPhone: '+1 555-2001',
              plannedDate: new Date('2024-01-20'),
              status: 'PENDING',
            },
            {
              sequence: 2,
              type: 'DELIVERY',
              address: '321 Retail Center',
              city: 'Seattle',
              state: 'WA',
              country: 'US',
              postalCode: '98101',
              contactName: 'Store Manager',
              contactPhone: '+1 555-2002',
              plannedDate: new Date('2024-01-22'),
              status: 'PENDING',
            },
          ],
        },
      },
    }),
  ]);

  console.log('Created shipments:', shipments.length);

  // Create sample load offers
  const loadOffers = await Promise.all([
    db.loadOffer.create({
      data: {
        tenantId: tenant.id,
        shipmentId: shipments[1].id,
        title: 'Full Truckload - General Merchandise',
        description: 'Standard freight shipment',
        pickupLocation: '789 Tech Park',
        pickupCity: 'San Francisco',
        pickupState: 'CA',
        pickupCountry: 'US',
        pickupDate: new Date('2024-01-20'),
        deliveryLocation: '321 Retail Center',
        deliveryCity: 'Seattle',
        deliveryState: 'WA',
        deliveryCountry: 'US',
        deliveryDate: new Date('2024-01-22'),
        weight: 1200,
        volume: 25,
        pieces: 40,
        distance: 1300,
        baseRate: 2500,
        currency: 'USD',
        minBidAmount: 2000,
        maxBidAmount: 3500,
        status: 'OPEN',
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
        visibility: 'PUBLIC',
      },
    }),
  ]);

  console.log('Created load offers:', loadOffers.length);

  console.log('\n============================================');
  console.log('SEED COMPLETED SUCCESSFULLY!');
  console.log('============================================');
  console.log('\nLogin Credentials for Each Role:');
  console.log('--------------------------------------------');
  console.log('All passwords: Demo@123');
  console.log('--------------------------------------------');
  console.log('1. SUPER_ADMIN   : superadmin@tms.com');
  console.log('2. ADMIN         : admin@demo.com');
  console.log('3. DISPATCHER    : dispatcher@demo.com');
  console.log('4. VENDOR        : vendor@demo.com');
  console.log('5. DRIVER        : driver@demo.com');
  console.log('6. SHIPPER       : shipper@demo.com');
  console.log('7. FINANCE       : finance@demo.com');
  console.log('8. OPERATIONS    : operations@demo.com');
  console.log('============================================\n');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
