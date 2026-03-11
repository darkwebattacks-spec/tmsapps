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

// GET /api/vendors/[id] - Get vendor by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const vendor = await db.vendor.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          }
        },
        fleets: true,
        _count: {
          select: {
            vehicles: true,
            drivers: true,
            trips: true,
            bids: true,
          }
        }
      }
    })

    if (!vendor) {
      return notFoundResponse('Vendor')
    }

    return successResponse(vendor)
  } catch (error) {
    console.error('Get vendor error:', error)
    return errorResponse('An error occurred while fetching vendor', 500)
  }
}

// PUT /api/vendors/[id] - Update vendor
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const {
      companyName,
      contactName,
      email,
      phone,
      address,
      city,
      state,
      country,
      postalCode,
      taxId,
      bankName,
      bankAccount,
      bankRouting,
      notes,
      status,
      verifiedAt,
      userId,
    } = body

    // Get existing vendor
    const existingVendor = await db.vendor.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!existingVendor) {
      return notFoundResponse('Vendor')
    }

    const vendor = await db.vendor.update({
      where: { id },
      data: {
        companyName,
        contactName,
        email,
        phone,
        address,
        city,
        state,
        country,
        postalCode,
        taxId,
        bankName,
        bankAccount,
        bankRouting,
        notes,
        status,
        verifiedAt: verifiedAt ? new Date(verifiedAt) : undefined,
        userId,
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          }
        }
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'UPDATE',
      entity: 'Vendor',
      entityId: id,
      oldValue: existingVendor,
      newValue: vendor,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(vendor)
  } catch (error) {
    console.error('Update vendor error:', error)
    return errorResponse('An error occurred while updating vendor', 500)
  }
}

// DELETE /api/vendors/[id] - Delete vendor
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const existingVendor = await db.vendor.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        _count: {
          select: {
            trips: true,
          }
        }
      }
    })

    if (!existingVendor) {
      return notFoundResponse('Vendor')
    }

    // Check if vendor has trips
    if (existingVendor._count.trips > 0) {
      // Soft delete by setting status to SUSPENDED
      const vendor = await db.vendor.update({
        where: { id },
        data: { status: 'SUSPENDED' }
      })

      return successResponse({ 
        message: 'Vendor has associated trips. Status set to suspended.',
        vendor 
      })
    }

    await db.vendor.delete({
      where: { id }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'Vendor',
      entityId: id,
      oldValue: existingVendor,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Vendor deleted successfully' })
  } catch (error) {
    console.error('Delete vendor error:', error)
    return errorResponse('An error occurred while deleting vendor', 500)
  }
}
