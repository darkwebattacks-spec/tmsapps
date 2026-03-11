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

// GET /api/shipments/[id]/stops - List shipment stops
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Verify shipment exists
    const shipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!shipment) {
      return notFoundResponse('Shipment')
    }

    const stops = await db.shipmentStop.findMany({
      where: { shipmentId: id },
      orderBy: { sequence: 'asc' }
    })

    return successResponse({ data: stops })
  } catch (error) {
    console.error('List shipment stops error:', error)
    return errorResponse('An error occurred while fetching shipment stops', 500)
  }
}

// POST /api/shipments/[id]/stops - Create shipment stop
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const {
      type,
      locationName,
      address,
      city,
      state,
      country,
      postalCode,
      lat,
      lng,
      contactName,
      contactPhone,
      contactEmail,
      instructions,
      plannedDate,
      plannedTimeFrom,
      plannedTimeTo,
      notes,
    } = body

    if (!type || !address || !city || !state || !country) {
      return errorResponse('Missing required fields', 400)
    }

    // Verify shipment exists
    const shipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!shipment) {
      return notFoundResponse('Shipment')
    }

    // Get next sequence
    const lastStop = await db.shipmentStop.findFirst({
      where: { shipmentId: id },
      orderBy: { sequence: 'desc' }
    })

    const sequence = (lastStop?.sequence || 0) + 1

    const stop = await db.shipmentStop.create({
      data: {
        shipmentId: id,
        sequence,
        type,
        locationName,
        address,
        city,
        state,
        country,
        postalCode,
        lat,
        lng,
        contactName,
        contactPhone,
        contactEmail,
        instructions,
        plannedDate: plannedDate ? new Date(plannedDate) : undefined,
        plannedTimeFrom,
        plannedTimeTo,
        notes,
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'CREATE_STOP',
      entity: 'Shipment',
      entityId: id,
      newValue: stop,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(stop, 201)
  } catch (error) {
    console.error('Create shipment stop error:', error)
    return errorResponse('An error occurred while creating shipment stop', 500)
  }
}

// PUT /api/shipments/[id]/stops - Update shipment stops (bulk update)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const { stops } = body

    if (!Array.isArray(stops)) {
      return errorResponse('Stops must be an array', 400)
    }

    // Verify shipment exists
    const shipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!shipment) {
      return notFoundResponse('Shipment')
    }

    // Delete existing stops and create new ones
    await db.$transaction(async (tx) => {
      await tx.shipmentStop.deleteMany({
        where: { shipmentId: id }
      })

      if (stops.length > 0) {
        await tx.shipmentStop.createMany({
          data: stops.map((stop: Record<string, unknown>, index: number) => ({
            shipmentId: id,
            sequence: index + 1,
            type: stop.type,
            locationName: stop.locationName as string,
            address: stop.address as string,
            city: stop.city as string,
            state: stop.state as string,
            country: stop.country as string,
            postalCode: stop.postalCode as string,
            lat: stop.lat as number,
            lng: stop.lng as number,
            contactName: stop.contactName as string,
            contactPhone: stop.contactPhone as string,
            contactEmail: stop.contactEmail as string,
            instructions: stop.instructions as string,
            plannedDate: stop.plannedDate ? new Date(stop.plannedDate as string) : undefined,
            plannedTimeFrom: stop.plannedTimeFrom as string,
            plannedTimeTo: stop.plannedTimeTo as string,
            notes: stop.notes as string,
          }))
        })
      }
    })

    const updatedStops = await db.shipmentStop.findMany({
      where: { shipmentId: id },
      orderBy: { sequence: 'asc' }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'UPDATE_STOPS',
      entity: 'Shipment',
      entityId: id,
      newValue: updatedStops,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ data: updatedStops })
  } catch (error) {
    console.error('Update shipment stops error:', error)
    return errorResponse('An error occurred while updating shipment stops', 500)
  }
}

// DELETE /api/shipments/[id]/stops - Delete a shipment stop
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const stopId = searchParams.get('stopId')

    if (!stopId) {
      return errorResponse('Stop ID is required', 400)
    }

    // Verify stop exists and belongs to shipment
    const stop = await db.shipmentStop.findFirst({
      where: {
        id: stopId,
        shipmentId: id,
      },
      include: {
        shipment: {
          select: {
            tenantId: true,
          }
        }
      }
    })

    if (!stop || stop.shipment.tenantId !== session.tenantId) {
      return notFoundResponse('Stop')
    }

    await db.shipmentStop.delete({
      where: { id: stopId }
    })

    // Reorder remaining stops
    const remainingStops = await db.shipmentStop.findMany({
      where: { shipmentId: id },
      orderBy: { sequence: 'asc' }
    })

    await db.$transaction(
      remainingStops.map((s, index) =>
        db.shipmentStop.update({
          where: { id: s.id },
          data: { sequence: index + 1 }
        })
      )
    )

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE_STOP',
      entity: 'Shipment',
      entityId: id,
      oldValue: stop,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Stop deleted successfully' })
  } catch (error) {
    console.error('Delete shipment stop error:', error)
    return errorResponse('An error occurred while deleting shipment stop', 500)
  }
}
