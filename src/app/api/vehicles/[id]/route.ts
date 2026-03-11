import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { 
  successResponse, 
  errorResponse, 
  notFoundResponse,
  unauthorizedResponse,
  getClientInfo, 
  createAuditLog,
  withTenantFilter,
} from '@/lib/api-utils'

type RouteParams = { params: Promise<{ id: string }> }

// GET /api/vehicles/[id] - Get vehicle by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const vehicle = await db.vehicle.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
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
        documents: true,
        _count: {
          select: {
            trips: true,
          }
        }
      }
    })

    if (!vehicle) {
      return notFoundResponse('Vehicle')
    }

    return successResponse(vehicle)
  } catch (error) {
    console.error('Get vehicle error:', error)
    return errorResponse('An error occurred while fetching vehicle', 500)
  }
}

// PUT /api/vehicles/[id] - Update vehicle
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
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
      status,
      lastLocationLat,
      lastLocationLng,
    } = body

    // Get existing vehicle
    const existingVehicle = await db.vehicle.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!existingVehicle) {
      return notFoundResponse('Vehicle')
    }

    // Check registration number uniqueness if changing
    if (registrationNo && registrationNo.toUpperCase() !== existingVehicle.registrationNo) {
      const regExists = await db.vehicle.findFirst({
        where: {
          registrationNo: registrationNo.toUpperCase(),
          tenantId: session.tenantId,
          NOT: { id }
        }
      })
      if (regExists) {
        return errorResponse('Vehicle with this registration number already exists', 400)
      }
    }

    const vehicle = await db.vehicle.update({
      where: { id },
      data: {
        registrationNo: registrationNo?.toUpperCase(),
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
        status,
        lastLocationLat,
        lastLocationLng,
        lastLocationAt: (lastLocationLat || lastLocationLng) ? new Date() : undefined,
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
      action: 'UPDATE',
      entity: 'Vehicle',
      entityId: id,
      oldValue: existingVehicle,
      newValue: vehicle,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(vehicle)
  } catch (error) {
    console.error('Update vehicle error:', error)
    return errorResponse('An error occurred while updating vehicle', 500)
  }
}

// DELETE /api/vehicles/[id] - Delete vehicle
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const existingVehicle = await db.vehicle.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        _count: {
          select: {
            trips: true,
          }
        }
      }
    })

    if (!existingVehicle) {
      return notFoundResponse('Vehicle')
    }

    // Check if vehicle has trips
    if (existingVehicle._count.trips > 0) {
      // Soft delete by setting status to OUT_OF_SERVICE
      const vehicle = await db.vehicle.update({
        where: { id },
        data: { status: 'OUT_OF_SERVICE' }
      })

      return successResponse({ 
        message: 'Vehicle has associated trips. Status set to out of service.',
        vehicle 
      })
    }

    await db.vehicle.delete({
      where: { id }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'Vehicle',
      entityId: id,
      oldValue: existingVehicle,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Vehicle deleted successfully' })
  } catch (error) {
    console.error('Delete vehicle error:', error)
    return errorResponse('An error occurred while deleting vehicle', 500)
  }
}
