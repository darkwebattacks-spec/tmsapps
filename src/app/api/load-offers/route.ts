import { NextRequest } from 'next/server';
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

// GET /api/load-offers - List load offers
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request);
    
    if (!session) {
      return unauthorizedResponse();
    }

    const { searchParams } = new URL(request.url);
    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      searchParams,
      ALLOWED_SORT_FIELDS.loadOffer
    );

    const status = searchParams.get('status')?.split(',');
    const search = searchParams.get('search');
    const origin = searchParams.get('origin');
    const destination = searchParams.get('destination');
    const vehicleType = searchParams.get('vehicleType');
    const minRate = searchParams.get('minRate');
    const maxRate = searchParams.get('maxRate');

    // Get user role for role-based filtering
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    });
    
    const roleCode = userRole?.role?.code || null;
    const entityIds = await getUserEntityIds(session.userId);

    const where: Record<string, unknown> = {
      tenantId: session.tenantId,
    };

    // Role-based visibility
    if (roleCode === 'VENDOR') {
      // Vendors see public offers and offers where they are allowed
      where.OR = [
        { visibility: 'PUBLIC' },
        { visibility: 'SELECTED', allowedVendorIds: { contains: entityIds.vendorId } },
      ];
    }
    // ADMIN, SUPER_ADMIN, DISPATCHER can see all offers

    if (status && status.length > 0) {
      where.status = { in: status };
    } else {
      // By default, show only open offers
      where.status = 'OPEN';
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { pickupCity: { contains: search, mode: 'insensitive' } },
        { deliveryCity: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (origin) {
      where.pickupCity = { contains: origin, mode: 'insensitive' };
    }

    if (destination) {
      where.deliveryCity = { contains: destination, mode: 'insensitive' };
    }

    if (vehicleType) {
      where.vehicleTypeId = vehicleType;
    }

    if (minRate || maxRate) {
      where.baseRate = {};
      if (minRate) {
        (where.baseRate as Record<string, number>).gte = parseFloat(minRate);
      }
      if (maxRate) {
        (where.baseRate as Record<string, number>).lte = parseFloat(maxRate);
      }
    }

    const [loadOffers, total] = await Promise.all([
      db.loadOffer.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          bids: {
            include: {
              vendor: {
                select: {
                  id: true,
                  companyName: true,
                  rating: true,
                },
              },
            },
          },
          shipment: {
            select: {
              id: true,
              shipmentNumber: true,
            },
          },
        },
      }),
      db.loadOffer.count({ where }),
    ]);

    return successResponse({
      data: loadOffers,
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
    console.error('Get load offers error:', error);
    return errorResponse('Failed to fetch load offers', 500);
  }
}

// POST /api/load-offers - Create new load offer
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

    // Only ADMIN, SUPER_ADMIN, DISPATCHER can create load offers
    if (!['ADMIN', 'SUPER_ADMIN', 'DISPATCHER'].includes(roleCode || '')) {
      return errorResponse('You do not have permission to create load offers', 403);
    }

    const body = await request.json();

    // Generate load offer number
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 5).toUpperCase();
    const loadOfferNumber = `LO-${timestamp}-${random}`;

    const loadOffer = await db.loadOffer.create({
      data: {
        id: crypto.randomUUID(),
        tenantId: session.tenantId,
        shipmentId: body.shipmentId,
        title: body.title,
        description: body.description,
        pickupLocation: body.pickupLocation,
        pickupCity: body.pickupCity,
        pickupState: body.pickupState,
        pickupCountry: body.pickupCountry,
        pickupLat: body.pickupLat,
        pickupLng: body.pickupLng,
        pickupDate: new Date(body.pickupDate),
        pickupTimeFrom: body.pickupTimeFrom,
        pickupTimeTo: body.pickupTimeTo,
        deliveryLocation: body.deliveryLocation,
        deliveryCity: body.deliveryCity,
        deliveryState: body.deliveryState,
        deliveryCountry: body.deliveryCountry,
        deliveryLat: body.deliveryLat,
        deliveryLng: body.deliveryLng,
        deliveryDate: new Date(body.deliveryDate),
        deliveryTimeFrom: body.deliveryTimeFrom,
        deliveryTimeTo: body.deliveryTimeTo,
        vehicleTypeId: body.vehicleTypeId,
        weight: body.weight,
        volume: body.volume,
        pieces: body.pieces,
        distance: body.distance,
        estimatedDuration: body.estimatedDuration,
        baseRate: body.baseRate,
        currency: body.currency || 'USD',
        minBidAmount: body.minBidAmount,
        maxBidAmount: body.maxBidAmount,
        autoAcceptThreshold: body.autoAcceptThreshold,
        status: 'OPEN',
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined,
        visibility: body.visibility || 'PUBLIC',
        allowedVendorIds: body.allowedVendorIds,
      },
    });

    return successResponse(loadOffer, 201);
  } catch (error) {
    console.error('Create load offer error:', error);
    return errorResponse('Failed to create load offer', 500);
  }
}
