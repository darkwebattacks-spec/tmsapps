import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { 
  successResponse, 
  errorResponse, 
  unauthorizedResponse,
  getClientInfo, 
  createAuditLog,
  parsePaginationParams,
  parseFilterParams,
  withTenantFilter,
  ALLOWED_SORT_FIELDS,
} from '@/lib/api-utils'

// GET /api/vehicles - List vehicles
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      new URL(request.url).searchParams,
      ALLOWED_SORT_FIELDS.vehicle
    )
    const filters = parseFilterParams(new URL(request.url).searchParams, ['status', 'vendorId', 'vehicleTypeId'])
    const searchParams = new URL(request.url).searchParams
    const search = searchParams.get('search')

    const where: Record<string, unknown> = withTenantFilter({}, session.tenantId)
    
    if (filters.status) where.status = filters.status
    if (filters.vendorId) where.vendorId = filters.vendorId
    if (filters.vehicleTypeId) where.vehicleTypeId = filters.vehicleTypeId
    if (search) {
      where.OR = [
        { registrationNo: { contains: search } },
        { make: { contains: search } },
        { model: { contains: search } },
      ]
    }

    const [vehicles, total] = await Promise.all([
      db.vehicle.findMany({
        where,
        include: {
          vehicleType: true,
          vendor: {
            select: {
              id: true,
              companyName: true,
            }
          },
          fleet: {
            select: {
              id: true,
              name: true,
            }
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      db.vehicle.count({ where })
    ])

    return successResponse({
      data: vehicles,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      }
    })
  } catch (error) {
    console.error('List vehicles error:', error)
    return errorResponse('An error occurred while fetching vehicles', 500)
  }
}

// POST /api/vehicles - Create vehicle
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const body = await request.json()
    const {
      registrationNo,
      vehicleTypeId,
      vendorId,
      fleetId,
      vin,
      make,
      model,
      year,
      color,
      capacity,
      volumeCapacity,
      fuelType,
      gpsDeviceId,
      notes,
    } = body

    if (!registrationNo || !vehicleTypeId) {
      return errorResponse('Registration number and vehicle type are required', 400)
    }

    // Check if registration number already exists
    const existingVehicle = await db.vehicle.findFirst({
      where: {
        registrationNo: registrationNo.toUpperCase(),
        tenantId: session.tenantId,
      }
    })

    if (existingVehicle) {
      return errorResponse('Vehicle with this registration number already exists', 400)
    }

    // Verify vehicle type exists
    const vehicleType = await db.vehicleType.findUnique({
      where: { id: vehicleTypeId }
    })

    if (!vehicleType) {
      return errorResponse('Invalid vehicle type', 400)
    }

    const vehicle = await db.vehicle.create({
      data: {
        tenantId: session.tenantId,
        registrationNo: registrationNo.toUpperCase(),
        vehicleTypeId,
        vendorId,
        fleetId,
        vin,
        make,
        model,
        year,
        color,
        capacity,
        volumeCapacity,
        fuelType,
        gpsDeviceId,
        notes,
        status: 'ACTIVE',
      },
      include: {
        vehicleType: true,
        vendor: {
          select: {
            id: true,
            companyName: true,
          }
        },
        fleet: {
          select: {
            id: true,
            name: true,
          }
        },
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'CREATE',
      entity: 'Vehicle',
      entityId: vehicle.id,
      newValue: vehicle,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(vehicle, 201)
  } catch (error) {
    console.error('Create vehicle error:', error)
    return errorResponse('An error occurred while creating vehicle', 500)
  }
}
