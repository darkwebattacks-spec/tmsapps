import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { getUserEntityIds } from '@/lib/auth-guards';
import { 
  successResponse, 
  errorResponse, 
  unauthorizedResponse,
  parsePaginationParams,
  ALLOWED_SORT_FIELDS,
} from '@/lib/api-utils';

// GET /api/shipments - List shipments with filters
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request);
    
    if (!session) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    
    // Pagination with validated sort fields
    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      searchParams, 
      ALLOWED_SORT_FIELDS.shipment
    );

    // Filters
    const status = searchParams.get('status')?.split(',');
    const priority = searchParams.get('priority')?.split(',');
    const search = searchParams.get('search');
    const shipperId = searchParams.get('shipperId');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    // Get user role for role-based filtering
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    });
    
    const roleCode = userRole?.role?.code || null;
    const entityIds = await getUserEntityIds(session.userId);

    // Build where clause with tenant isolation
    const where: Record<string, unknown> = {
      tenantId: session.tenantId,
    };

    // Role-based data access
    if (roleCode === 'SHIPPER' && entityIds.shipperId) {
      // Shippers can only see their own shipments
      where.shipperId = entityIds.shipperId;
    } else if (roleCode === 'DRIVER') {
      // Drivers see shipments from their assigned trips
      const driverTrips = await db.trip.findMany({
        where: { driverId: entityIds.driverId },
        select: { shipmentId: true }
      });
      const shipmentIds = driverTrips.map(t => t.shipmentId).filter(Boolean);
      where.id = { in: shipmentIds.length > 0 ? shipmentIds : ['no-results'] };
    }
    // ADMIN, SUPER_ADMIN, DISPATCHER, OPERATIONS, FINANCE can see all shipments in their tenant

    if (status && status.length > 0) {
      where.status = { in: status };
    }

    if (priority && priority.length > 0) {
      where.priority = { in: priority };
    }

    if (shipperId && roleCode !== 'SHIPPER') {
      where.shipperId = shipperId;
    }

    if (search) {
      where.OR = [
        { shipmentNumber: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (dateFrom || dateTo) {
      where.createdAt = {};
      if (dateFrom) {
        (where.createdAt as Record<string, Date>).gte = new Date(dateFrom);
      }
      if (dateTo) {
        (where.createdAt as Record<string, Date>).lte = new Date(dateTo);
      }
    }

    // Get shipments with pagination
    const [shipments, total] = await Promise.all([
      db.shipment.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          shipper: {
            select: {
              id: true,
              companyName: true,
            },
          },
          stops: {
            orderBy: { sequence: 'asc' },
          },
          items: true,
        },
      }),
      db.shipment.count({ where }),
    ]);

    return successResponse({
      data: shipments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    });
  } catch (error) {
    console.error('Get shipments error:', error);
    return errorResponse('Failed to fetch shipments', 500);
  }
}

// POST /api/shipments - Create new shipment
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request);
    
    if (!session) {
      return unauthorizedResponse();
    }

    // Get user role
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    });
    
    const roleCode = userRole?.role?.code || null;
    const entityIds = await getUserEntityIds(session.userId);

    // Only ADMIN, SUPER_ADMIN, DISPATCHER, SHIPPER can create shipments
    if (!['ADMIN', 'SUPER_ADMIN', 'DISPATCHER', 'SHIPPER'].includes(roleCode || '')) {
      return errorResponse('You do not have permission to create shipments', 403);
    }

    const body = await request.json();
    
    // Generate shipment number
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    const shipmentNumber = `SHP-${timestamp}-${random}`;

    // If shipper is creating, use their shipperId
    const shipperId = roleCode === 'SHIPPER' ? entityIds.shipperId : body.shipperId;

    // Create shipment with stops and items
    const shipment = await db.shipment.create({
      data: {
        tenantId: session.tenantId,
        shipmentNumber,
        status: 'DRAFT',
        priority: body.priority?.toUpperCase() || 'NORMAL',
        shipperId,
        customerId: body.customerId,
        contractId: body.contractId,
        description: body.description,
        specialInstructions: body.specialInstructions,
        hazardous: body.hazardous || false,
        hazardousDetails: body.hazardousDetails,
        temperature: body.temperature,
        temperatureUnit: body.temperatureUnit,
        value: body.value,
        currency: body.currency || 'USD',
        insuranceRequired: body.insuranceRequired || false,
        totalWeight: body.totalWeight,
        totalVolume: body.totalVolume,
        totalPieces: body.totalPieces,
        estimatedDistance: body.estimatedDistance,
        estimatedDuration: body.estimatedDuration,
        pickupDate: body.pickupDate ? new Date(body.pickupDate) : undefined,
        deliveryDate: body.deliveryDate ? new Date(body.deliveryDate) : undefined,
        createdById: session.userId,
        notes: body.notes,
        tags: body.tags,
        stops: body.stops ? {
          create: body.stops.map((stop: Record<string, unknown>, index: number) => ({
            sequence: index + 1,
            type: stop.type,
            locationName: stop.locationName,
            address: stop.address,
            city: stop.city,
            state: stop.state,
            country: stop.country || 'US',
            postalCode: stop.postalCode,
            lat: stop.lat,
            lng: stop.lng,
            contactName: stop.contactName,
            contactPhone: stop.contactPhone,
            contactEmail: stop.contactEmail,
            instructions: stop.instructions,
            plannedDate: stop.plannedDate ? new Date(stop.plannedDate as string) : undefined,
            plannedTimeFrom: stop.plannedTimeFrom,
            plannedTimeTo: stop.plannedTimeTo,
            status: 'PENDING',
          })),
        } : undefined,
        items: body.items ? {
          create: body.items.map((item: Record<string, unknown>) => ({
            description: item.description,
            quantity: item.quantity,
            weight: item.weight,
            length: item.length,
            width: item.width,
            height: item.height,
            volume: item.volume,
            isStackable: item.isStackable ?? true,
            isFragile: item.isFragile ?? false,
            isHazardous: item.isHazardous ?? false,
            temperatureMin: item.temperatureMin,
            temperatureMax: item.temperatureMax,
            value: item.value,
            barcode: item.barcode,
            reference: item.reference,
            notes: item.notes,
          })),
        } : undefined,
      },
      include: {
        stops: {
          orderBy: { sequence: 'asc' },
        },
        items: true,
      },
    });

    // Create status event
    await db.shipmentStatusEvent.create({
      data: {
        id: crypto.randomUUID(),
        shipmentId: shipment.id,
        status: 'DRAFT',
        notes: 'Shipment created',
        createdById: session.userId,
      },
    });

    return successResponse(shipment, 201);
  } catch (error) {
    console.error('Create shipment error:', error);
    return errorResponse('Failed to create shipment', 500);
  }
}
