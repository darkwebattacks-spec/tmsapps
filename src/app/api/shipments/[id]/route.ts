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

// GET /api/shipments/[id] - Get shipment by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const shipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        shipper: {
          select: {
            id: true,
            companyName: true,
            contactName: true,
            phone: true,
            email: true,
          }
        },
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          }
        },
        stops: {
          orderBy: { sequence: 'asc' }
        },
        items: true,
        statusEvents: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        trips: {
          include: {
            vendor: {
              select: {
                id: true,
                companyName: true,
              }
            },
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
          }
        },
        pod: true,
      }
    })

    if (!shipment) {
      return notFoundResponse('Shipment')
    }

    return successResponse(shipment)
  } catch (error) {
    console.error('Get shipment error:', error)
    return errorResponse('An error occurred while fetching shipment', 500)
  }
}

// PUT /api/shipments/[id] - Update shipment
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const {
      shipperId,
      customerId,
      contractId,
      priority,
      serviceType,
      description,
      specialInstructions,
      hazardous,
      hazardousDetails,
      temperature,
      temperatureUnit,
      value,
      currency,
      insuranceRequired,
      totalWeight,
      totalVolume,
      totalPieces,
      estimatedDistance,
      estimatedDuration,
      actualDistance,
      actualDuration,
      pickupDate,
      deliveryDate,
      actualPickupDate,
      actualDeliveryDate,
      notes,
      tags,
      status,
    } = body

    // Get existing shipment
    const existingShipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!existingShipment) {
      return notFoundResponse('Shipment')
    }

    const shipment = await db.shipment.update({
      where: { id },
      data: {
        shipperId,
        customerId,
        contractId,
        priority,
        serviceType,
        description,
        specialInstructions,
        hazardous,
        hazardousDetails,
        temperature,
        temperatureUnit,
        value,
        currency,
        insuranceRequired,
        totalWeight,
        totalVolume,
        totalPieces,
        estimatedDistance,
        estimatedDuration,
        actualDistance,
        actualDuration,
        pickupDate: pickupDate ? new Date(pickupDate) : undefined,
        deliveryDate: deliveryDate ? new Date(deliveryDate) : undefined,
        actualPickupDate: actualPickupDate ? new Date(actualPickupDate) : undefined,
        actualDeliveryDate: actualDeliveryDate ? new Date(actualDeliveryDate) : undefined,
        notes,
        tags,
        status,
      },
      include: {
        shipper: {
          select: {
            id: true,
            companyName: true,
          }
        },
        stops: {
          orderBy: { sequence: 'asc' }
        },
        items: true,
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'UPDATE',
      entity: 'Shipment',
      entityId: id,
      oldValue: existingShipment,
      newValue: shipment,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(shipment)
  } catch (error) {
    console.error('Update shipment error:', error)
    return errorResponse('An error occurred while updating shipment', 500)
  }
}

// DELETE /api/shipments/[id] - Delete shipment
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const existingShipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        _count: {
          select: {
            trips: true,
          }
        }
      }
    })

    if (!existingShipment) {
      return notFoundResponse('Shipment')
    }

    // Check if shipment has trips
    if (existingShipment._count.trips > 0) {
      return errorResponse('Cannot delete shipment with associated trips', 400)
    }

    // Only allow deletion of draft or cancelled shipments
    if (!['DRAFT', 'CANCELLED'].includes(existingShipment.status)) {
      return errorResponse('Can only delete draft or cancelled shipments', 400)
    }

    await db.shipment.delete({
      where: { id }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'Shipment',
      entityId: id,
      oldValue: existingShipment,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Shipment deleted successfully' })
  } catch (error) {
    console.error('Delete shipment error:', error)
    return errorResponse('An error occurred while deleting shipment', 500)
  }
}
