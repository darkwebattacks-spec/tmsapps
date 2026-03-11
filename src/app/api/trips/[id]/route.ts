import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { 
  successResponse, 
  errorResponse, 
  unauthorizedResponse,
  notFoundResponse,
  getClientInfo, 
  createAuditLog,
} from '@/lib/api-utils'
import { getUserEntityIds } from '@/lib/auth-guards'

// GET /api/trips/[id] - Get trip by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Get user role for role-based filtering
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    })
    
    const roleCode = userRole?.role?.code || null
    const entityIds = await getUserEntityIds(session.userId)

    // Build where clause with role-based filtering
    const where: Record<string, unknown> = {
      id,
      tenantId: session.tenantId,
    }
    
    // Role-based data access
    if (roleCode === 'DRIVER' && entityIds.driverId) {
      where.driverId = entityIds.driverId
    } else if (roleCode === 'VENDOR' && entityIds.vendorId) {
      where.vendorId = entityIds.vendorId
    }

    const trip = await db.trip.findFirst({
      where,
      include: {
        driver: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            email: true,
            status: true,
            rating: true,
            licenseNumber: true,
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
            color: true,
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
            phone: true,
            email: true,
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
            description: true,
            shipper: {
              select: {
                id: true,
                companyName: true,
                contactName: true,
                phone: true,
              }
            }
          }
        },
        stops: {
          select: {
            id: true,
            sequence: true,
            type: true,
            locationName: true,
            address: true,
            city: true,
            state: true,
            country: true,
            postalCode: true,
            lat: true,
            lng: true,
            contactName: true,
            contactPhone: true,
            instructions: true,
            plannedDate: true,
            plannedTimeFrom: true,
            plannedTimeTo: true,
            actualArrivalTime: true,
            actualDepartureTime: true,
            status: true,
          },
          orderBy: { sequence: 'asc' }
        },
        events: {
          select: {
            id: true,
            type: true,
            description: true,
            createdAt: true,
            createdById: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        alerts: {
          where: { isRead: false },
          select: {
            id: true,
            type: true,
            severity: true,
            title: true,
            message: true,
            createdAt: true,
          }
        },
      }
    })

    if (!trip) {
      return notFoundResponse('Trip')
    }

    // Format response
    const response = {
      ...trip,
      firstStop: trip.stops[0] || null,
      lastStop: trip.stops[trip.stops.length - 1] || null,
      totalStops: trip.stops.length,
      hasAlerts: trip.alerts.length > 0,
    }

    return successResponse(response)
  } catch (error) {
    console.error('Get trip error:', error)
    return errorResponse('An error occurred while fetching trip', 500)
  }
}

// PUT /api/trips/[id] - Update trip
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()

    // Get user role
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    })
    
    const roleCode = userRole?.role?.code || null
    const entityIds = await getUserEntityIds(session.userId)

    // Check if trip exists and user has access
    const existingTrip = await db.trip.findFirst({
      where: {
        id,
        tenantId: session.tenantId,
      }
    })

    if (!existingTrip) {
      return notFoundResponse('Trip')
    }

    // Role-based access check
    if (roleCode === 'DRIVER') {
      if (entityIds.driverId !== existingTrip.driverId) {
        return errorResponse('You do not have permission to update this trip', 403)
      }
    } else if (roleCode === 'VENDOR') {
      if (entityIds.vendorId !== existingTrip.vendorId) {
        return errorResponse('You do not have permission to update this trip', 403)
      }
    } else if (!['ADMIN', 'SUPER_ADMIN', 'DISPATCHER', 'OPERATIONS'].includes(roleCode || '')) {
      return errorResponse('You do not have permission to update this trip', 403)
    }

    // Extract updatable fields
    const {
      status,
      plannedStartTime,
      plannedEndTime,
      actualStartTime,
      actualEndTime,
      plannedDistance,
      actualDistance,
      notes,
    } = body

    // Validate status transitions
    const validTransitions: Record<string, string[]> = {
      'PLANNED': ['DISPATCHED', 'CANCELLED'],
      'DISPATCHED': ['EN_ROUTE_TO_PICKUP', 'CANCELLED'],
      'EN_ROUTE_TO_PICKUP': ['AT_PICKUP', 'CANCELLED', 'EXCEPTION'],
      'AT_PICKUP': ['LOADING', 'CANCELLED', 'EXCEPTION'],
      'LOADING': ['IN_TRANSIT', 'CANCELLED', 'EXCEPTION'],
      'IN_TRANSIT': ['AT_DELIVERY', 'ON_HOLD', 'EXCEPTION'],
      'AT_DELIVERY': ['UNLOADING', 'EXCEPTION'],
      'UNLOADING': ['COMPLETED', 'EXCEPTION'],
      'ON_HOLD': ['IN_TRANSIT', 'CANCELLED'],
      'EXCEPTION': ['IN_TRANSIT', 'CANCELLED'],
      'COMPLETED': [],
      'CANCELLED': [],
    }

    if (status && status !== existingTrip.status) {
      const allowedNextStatuses = validTransitions[existingTrip.status] || []
      if (!allowedNextStatuses.includes(status)) {
        return errorResponse(
          `Cannot transition from ${existingTrip.status} to ${status}. Allowed: ${allowedNextStatuses.join(', ')}`,
          400
        )
      }
    }

    // Update trip
    const updatedTrip = await db.trip.update({
      where: { id },
      data: {
        status,
        plannedStartTime: plannedStartTime ? new Date(plannedStartTime) : undefined,
        plannedEndTime: plannedEndTime ? new Date(plannedEndTime) : undefined,
        actualStartTime: actualStartTime ? new Date(actualStartTime) : undefined,
        actualEndTime: actualEndTime ? new Date(actualEndTime) : undefined,
        plannedDistance,
        actualDistance,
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

    // Create trip event for status change
    if (status && status !== existingTrip.status) {
      await db.tripEvent.create({
        data: {
          id: crypto.randomUUID(),
          tripId: id,
          type: status as string,
          description: `Status changed from ${existingTrip.status} to ${status}`,
          createdById: session.userId,
        }
      })

      // Update shipment status if linked
      if (existingTrip.shipmentId) {
        if (status === 'COMPLETED') {
          await db.shipment.update({
            where: { id: existingTrip.shipmentId },
            data: { status: 'DELIVERED' }
          })
        } else if (status === 'CANCELLED') {
          await db.shipment.update({
            where: { id: existingTrip.shipmentId },
            data: { status: 'DISPATCHED' } // Revert to dispatched
          })
        }
      }
    }

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'UPDATE',
      entity: 'Trip',
      entityId: id,
      oldValue: existingTrip,
      newValue: updatedTrip,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(updatedTrip)
  } catch (error) {
    console.error('Update trip error:', error)
    return errorResponse('An error occurred while updating trip', 500)
  }
}

// DELETE /api/trips/[id] - Delete trip
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Get user role
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    })
    
    const roleCode = userRole?.role?.code || null

    // Only ADMIN, SUPER_ADMIN, DISPATCHER can delete trips
    if (!['ADMIN', 'SUPER_ADMIN', 'DISPATCHER'].includes(roleCode || '')) {
      return errorResponse('You do not have permission to delete trips', 403)
    }

    // Check if trip exists
    const existingTrip = await db.trip.findFirst({
      where: {
        id,
        tenantId: session.tenantId,
      }
    })

    if (!existingTrip) {
      return notFoundResponse('Trip')
    }

    // Only allow deletion of planned/cancelled trips
    if (!['PLANNED', 'CANCELLED'].includes(existingTrip.status)) {
      return errorResponse('Cannot delete active or completed trips', 400)
    }

    // Delete trip (cascade will handle related records)
    await db.trip.delete({
      where: { id }
    })

    // Update driver stats
    if (existingTrip.driverId) {
      await db.driver.update({
        where: { id: existingTrip.driverId },
        data: {
          totalTrips: { decrement: 1 },
        }
      })
    }

    // Update vendor stats
    if (existingTrip.vendorId) {
      await db.vendor.update({
        where: { id: existingTrip.vendorId },
        data: {
          totalTrips: { decrement: 1 },
        }
      })
    }

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'Trip',
      entityId: id,
      oldValue: existingTrip,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Trip deleted successfully' })
  } catch (error) {
    console.error('Delete trip error:', error)
    return errorResponse('An error occurred while deleting trip', 500)
  }
}
