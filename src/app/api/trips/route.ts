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
  parseDateRange,
  withTenantFilter,
  generateSequentialNumber,
  ALLOWED_SORT_FIELDS,
} from '@/lib/api-utils'
import { getUserEntityIds } from '@/lib/auth-guards'

// GET /api/trips - List trips with role-based access and filtering
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    // Get user role for role-based filtering
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    })
    
    const roleCode = userRole?.role?.code || null
    
    // Get user's entity IDs (vendor, driver)
    const entityIds = await getUserEntityIds(session.userId)

    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      new URL(request.url).searchParams,
      ALLOWED_SORT_FIELDS.trip
    )
    const filters = parseFilterParams(new URL(request.url).searchParams, ['status', 'driverId', 'vehicleId', 'vendorId', 'shipmentId'])
    const searchParams = new URL(request.url).searchParams
    const search = searchParams.get('search')
    const { startDate, endDate } = parseDateRange(searchParams)

    // Build where clause with role-based filtering
    const where: Record<string, unknown> = withTenantFilter({}, session.tenantId)
    
    // Role-based data access
    if (roleCode === 'DRIVER') {
      // Drivers can only see their assigned trips
      if (entityIds.driverId) {
        where.driverId = entityIds.driverId
      } else {
        // If no driver record, return empty
        return successResponse({
          data: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
            hasNext: false,
            hasPrev: false,
          }
        })
      }
    } else if (roleCode === 'VENDOR') {
      // Vendors can see their company's trips
      if (entityIds.vendorId) {
        where.vendorId = entityIds.vendorId
      } else {
        return successResponse({
          data: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
            hasNext: false,
            hasPrev: false,
          }
        })
      }
    }
    // ADMIN, SUPER_ADMIN, DISPATCHER, OPERATIONS can see all trips in their tenant
    
    // Apply filters
    if (filters.status) {
      // Support multiple statuses (comma-separated)
      const statuses = filters.status.split(',')
      if (statuses.length > 1) {
        where.status = { in: statuses }
      } else {
        where.status = filters.status
      }
    }
    if (filters.driverId && roleCode !== 'DRIVER') {
      where.driverId = filters.driverId
    }
    if (filters.vehicleId) {
      where.vehicleId = filters.vehicleId
    }
    if (filters.vendorId && roleCode !== 'VENDOR') {
      where.vendorId = filters.vendorId
    }
    if (filters.shipmentId) {
      where.shipmentId = filters.shipmentId
    }
    
    // Date range filter (on planned start time)
    if (startDate || endDate) {
      where.plannedStartTime = {}
      if (startDate) where.plannedStartTime.gte = startDate
      if (endDate) where.plannedStartTime.lte = endDate
    }
    
    // Search functionality
    if (search) {
      where.OR = [
        { tripNumber: { contains: search, mode: 'insensitive' } },
        { originLocation: { contains: search, mode: 'insensitive' } },
        { destinationLocation: { contains: search, mode: 'insensitive' } },
        { driver: { firstName: { contains: search, mode: 'insensitive' } } },
        { driver: { lastName: { contains: search, mode: 'insensitive' } } },
        { vehicle: { registrationNo: { contains: search, mode: 'insensitive' } } },
        { vendor: { companyName: { contains: search, mode: 'insensitive' } } },
        { shipment: { shipmentNumber: { contains: search, mode: 'insensitive' } } },
      ]
    }

    // Get trips with related data
    const [trips, total] = await Promise.all([
      db.trip.findMany({
        where,
        include: {
          driver: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
              status: true,
              rating: true,
              vendor: {
                select: {
                  id: true,
                  companyName: true,
                }
              }
            }
          },
          vehicle: {
            select: {
              id: true,
              registrationNo: true,
              make: true,
              model: true,
              year: true,
              status: true,
              vehicleType: {
                select: { id: true, name: true, code: true }
              }
            }
          },
          vendor: {
            select: {
              id: true,
              companyName: true,
              status: true,
              rating: true,
            }
          },
          shipment: {
            select: {
              id: true,
              shipmentNumber: true,
              status: true,
              priority: true,
              totalWeight: true,
              totalPieces: true,
              shipper: {
                select: {
                  id: true,
                  companyName: true,
                }
              }
            }
          },
          loadOffer: {
            select: {
              id: true,
              title: true,
              status: true,
              baseRate: true,
            }
          },
          stops: {
            select: {
              id: true,
              sequence: true,
              type: true,
              address: true,
              city: true,
              status: true,
              plannedDate: true,
            },
            orderBy: { sequence: 'asc' },
            take: 5, // Only first few stops for list view
          },
          _count: {
            select: {
              stops: true,
              events: true,
              alerts: { where: { isRead: false } },
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      db.trip.count({ where })
    ])

    // Transform data for frontend
    const tripsWithSummary = trips.map(trip => ({
      ...trip,
      firstStop: trip.stops[0] || null,
      lastStop: trip.stops[trip.stops.length - 1] || null,
      hasAlerts: trip._count.alerts > 0,
      totalStops: trip._count.stops,
      totalEvents: trip._count.events,
      _count: undefined,
    }))

    return successResponse({
      data: tripsWithSummary,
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
    console.error('List trips error:', error)
    return errorResponse('An error occurred while fetching trips', 500)
  }
}

// POST /api/trips - Create new trip
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    // Get user role
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    })
    
    const roleCode = userRole?.role?.code || null
    const entityIds = await getUserEntityIds(session.userId)

    // Only ADMIN, SUPER_ADMIN, DISPATCHER, OPERATIONS can create trips
    if (!['ADMIN', 'SUPER_ADMIN', 'DISPATCHER', 'OPERATIONS'].includes(roleCode || '')) {
      return errorResponse('You do not have permission to create trips', 403)
    }

    const body = await request.json()
    const {
      shipmentId,
      loadOfferId,
      driverId,
      vehicleId,
      vendorId,
      plannedStartTime,
      plannedEndTime,
      plannedDistance,
      originLocation,
      originLat,
      originLng,
      destinationLocation,
      destinationLat,
      destinationLng,
      totalWeight,
      totalVolume,
      rate,
      currency,
      notes,
      stops, // Array of stops to create
    } = body

    // Validation
    if (!driverId) {
      return errorResponse('Driver is required', 400)
    }
    if (!vehicleId) {
      return errorResponse('Vehicle is required', 400)
    }
    if (!vendorId) {
      return errorResponse('Vendor is required', 400)
    }

    // Validate driver
    const driver = await db.driver.findFirst({
      where: {
        id: driverId,
        tenantId: session.tenantId,
        status: 'ACTIVE',
      }
    })

    if (!driver) {
      return errorResponse('Driver not found or not available', 400)
    }

    // Check if driver is already on an active trip
    const driverActiveTrips = await db.trip.count({
      where: {
        driverId,
        status: { in: ['PLANNED', 'DISPATCHED', 'EN_ROUTE_TO_PICKUP', 'AT_PICKUP', 'LOADING', 'IN_TRANSIT', 'AT_DELIVERY', 'UNLOADING'] }
      }
    })

    if (driverActiveTrips > 0) {
      return errorResponse('Driver is already assigned to another active trip', 400)
    }

    // Validate vehicle
    const vehicle = await db.vehicle.findFirst({
      where: {
        id: vehicleId,
        tenantId: session.tenantId,
        status: 'ACTIVE',
      }
    })

    if (!vehicle) {
      return errorResponse('Vehicle not found or not available', 400)
    }

    // Check if vehicle is already on an active trip
    const vehicleActiveTrips = await db.trip.count({
      where: {
        vehicleId,
        status: { in: ['PLANNED', 'DISPATCHED', 'EN_ROUTE_TO_PICKUP', 'AT_PICKUP', 'LOADING', 'IN_TRANSIT', 'AT_DELIVERY', 'UNLOADING'] }
      }
    })

    if (vehicleActiveTrips > 0) {
      return errorResponse('Vehicle is already assigned to another active trip', 400)
    }

    // Validate vendor
    const vendor = await db.vendor.findFirst({
      where: {
        id: vendorId,
        tenantId: session.tenantId,
        status: 'ACTIVE',
      }
    })

    if (!vendor) {
      return errorResponse('Vendor not found or not active', 400)
    }

    // Validate shipment if provided
    if (shipmentId) {
      const shipment = await db.shipment.findFirst({
        where: {
          id: shipmentId,
          tenantId: session.tenantId,
        }
      })

      if (!shipment) {
        return errorResponse('Shipment not found', 400)
      }

      // Check if shipment already has an active trip
      const shipmentActiveTrips = await db.trip.count({
        where: {
          shipmentId,
          status: { in: ['PLANNED', 'DISPATCHED', 'EN_ROUTE_TO_PICKUP', 'AT_PICKUP', 'LOADING', 'IN_TRANSIT', 'AT_DELIVERY', 'UNLOADING'] }
        }
      })

      if (shipmentActiveTrips > 0) {
        return errorResponse('Shipment already has an active trip', 400)
      }
    }

    // Generate trip number
    const tripNumber = await generateSequentialNumber('TRP', session.tenantId, 'trip')

    // Create trip with stops in a transaction
    const trip = await db.$transaction(async (tx) => {
      const newTrip = await tx.trip.create({
        data: {
          id: crypto.randomUUID(),
          tenantId: session.tenantId,
          shipmentId,
          loadOfferId,
          driverId,
          vehicleId,
          vendorId,
          tripNumber,
          status: 'PLANNED',
          plannedStartTime: plannedStartTime ? new Date(plannedStartTime) : null,
          plannedEndTime: plannedEndTime ? new Date(plannedEndTime) : null,
          plannedDistance,
          originLocation,
          originLat,
          originLng,
          destinationLocation,
          destinationLat,
          destinationLng,
          totalWeight,
          totalVolume,
          rate,
          currency: currency || 'USD',
          notes,
        },
        include: {
          driver: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              phone: true,
            }
          },
          vehicle: {
            select: {
              id: true,
              registrationNo: true,
              make: true,
              model: true,
            }
          },
          vendor: {
            select: {
              id: true,
              companyName: true,
            }
          },
        }
      })

      // Create stops if provided
      if (stops && Array.isArray(stops) && stops.length > 0) {
        await tx.tripStop.createMany({
          data: stops.map((stop: Record<string, unknown>, index: number) => ({
            id: crypto.randomUUID(),
            tripId: newTrip.id,
            sequence: index + 1,
            type: stop.type as string || 'STOP',
            locationName: stop.locationName as string,
            address: stop.address as string,
            city: stop.city as string,
            state: stop.state as string,
            country: stop.country as string || 'USA',
            postalCode: stop.postalCode as string,
            lat: stop.lat as number,
            lng: stop.lng as number,
            contactName: stop.contactName as string,
            contactPhone: stop.contactPhone as string,
            instructions: stop.instructions as string,
            plannedDate: stop.plannedDate ? new Date(stop.plannedDate as string) : null,
            plannedTimeFrom: stop.plannedTimeFrom as string,
            plannedTimeTo: stop.plannedTimeTo as string,
            status: 'PENDING',
          }))
        })
      }

      // Create trip event for creation
      await tx.tripEvent.create({
        data: {
          id: crypto.randomUUID(),
          tripId: newTrip.id,
          type: 'DISPATCHED',
          description: 'Trip created',
          createdById: session.userId,
        }
      })

      return newTrip
    })

    // Update driver stats
    await db.driver.update({
      where: { id: driverId },
      data: {
        totalTrips: { increment: 1 },
      }
    })

    // Update vendor stats
    await db.vendor.update({
      where: { id: vendorId },
      data: {
        totalTrips: { increment: 1 },
      }
    })

    // Update shipment status if linked
    if (shipmentId) {
      await db.shipment.update({
        where: { id: shipmentId },
        data: { status: 'DISPATCHED' }
      })
    }

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'CREATE',
      entity: 'Trip',
      entityId: trip.id,
      newValue: trip,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(trip, 201)
  } catch (error) {
    console.error('Create trip error:', error)
    return errorResponse('An error occurred while creating trip', 500)
  }
}
