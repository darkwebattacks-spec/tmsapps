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

// GET /api/vendors/[id]/fleets - List vendor fleets
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Verify vendor exists and belongs to tenant
    const vendor = await db.vendor.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!vendor) {
      return notFoundResponse('Vendor')
    }

    const fleets = await db.vendorFleet.findMany({
      where: {
        vendorId: id,
        tenantId: session.tenantId,
      },
      include: {
        _count: {
          select: {
            vehicles: true,
            drivers: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    })

    return successResponse({ data: fleets })
  } catch (error) {
    console.error('List vendor fleets error:', error)
    return errorResponse('An error occurred while fetching vendor fleets', 500)
  }
}

// POST /api/vendors/[id]/fleets - Create vendor fleet
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const {
      name,
      description,
      baseLocation,
      baseLat,
      baseLng,
    } = body

    if (!name) {
      return errorResponse('Fleet name is required', 400)
    }

    // Verify vendor exists and belongs to tenant
    const vendor = await db.vendor.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!vendor) {
      return notFoundResponse('Vendor')
    }

    const fleet = await db.vendorFleet.create({
      data: {
        tenantId: session.tenantId,
        vendorId: id,
        name,
        description,
        baseLocation,
        baseLat,
        baseLng,
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'CREATE',
      entity: 'VendorFleet',
      entityId: fleet.id,
      newValue: fleet,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(fleet, 201)
  } catch (error) {
    console.error('Create vendor fleet error:', error)
    return errorResponse('An error occurred while creating vendor fleet', 500)
  }
}

// PUT /api/vendors/[id]/fleets - Update vendor fleet
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const { fleetId, name, description, baseLocation, baseLat, baseLng, status } = body

    if (!fleetId) {
      return errorResponse('Fleet ID is required', 400)
    }

    // Verify fleet exists and belongs to vendor
    const existingFleet = await db.vendorFleet.findFirst({
      where: {
        id: fleetId,
        vendorId: id,
        tenantId: session.tenantId,
      }
    })

    if (!existingFleet) {
      return notFoundResponse('Fleet')
    }

    const fleet = await db.vendorFleet.update({
      where: { id: fleetId },
      data: {
        name,
        description,
        baseLocation,
        baseLat,
        baseLng,
        status,
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'UPDATE',
      entity: 'VendorFleet',
      entityId: fleet.id,
      oldValue: existingFleet,
      newValue: fleet,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(fleet)
  } catch (error) {
    console.error('Update vendor fleet error:', error)
    return errorResponse('An error occurred while updating vendor fleet', 500)
  }
}

// DELETE /api/vendors/[id]/fleets - Delete vendor fleet
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const fleetId = searchParams.get('fleetId')

    if (!fleetId) {
      return errorResponse('Fleet ID is required', 400)
    }

    // Verify fleet exists and belongs to vendor
    const existingFleet = await db.vendorFleet.findFirst({
      where: {
        id: fleetId,
        vendorId: id,
        tenantId: session.tenantId,
      },
      include: {
        _count: {
          select: {
            vehicles: true,
            drivers: true,
          }
        }
      }
    })

    if (!existingFleet) {
      return notFoundResponse('Fleet')
    }

    // Check if fleet has vehicles or drivers
    if (existingFleet._count.vehicles > 0 || existingFleet._count.drivers > 0) {
      // Soft delete
      const fleet = await db.vendorFleet.update({
        where: { id: fleetId },
        data: { status: 'INACTIVE' }
      })

      return successResponse({ 
        message: 'Fleet has associated vehicles or drivers. Status set to inactive.',
        fleet 
      })
    }

    await db.vendorFleet.delete({
      where: { id: fleetId }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'VendorFleet',
      entityId: fleetId,
      oldValue: existingFleet,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Fleet deleted successfully' })
  } catch (error) {
    console.error('Delete vendor fleet error:', error)
    return errorResponse('An error occurred while deleting vendor fleet', 500)
  }
}
