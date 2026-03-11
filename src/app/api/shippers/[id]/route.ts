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

// GET /api/shippers/[id] - Get shipper by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const shipper = await db.shipper.findFirst({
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
        contracts: {
          include: {
            customer: true,
            rateCards: true,
          }
        },
        _count: {
          select: {
            shipments: true,
          }
        }
      }
    })

    if (!shipper) {
      return notFoundResponse('Shipper')
    }

    return successResponse(shipper)
  } catch (error) {
    console.error('Get shipper error:', error)
    return errorResponse('An error occurred while fetching shipper', 500)
  }
}

// PUT /api/shippers/[id] - Update shipper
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
      creditLimit,
      creditUsed,
      paymentTerms,
      notes,
      status,
      userId,
    } = body

    // Get existing shipper
    const existingShipper = await db.shipper.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!existingShipper) {
      return notFoundResponse('Shipper')
    }

    const shipper = await db.shipper.update({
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
        creditLimit,
        creditUsed,
        paymentTerms,
        notes,
        status,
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
      entity: 'Shipper',
      entityId: id,
      oldValue: existingShipper,
      newValue: shipper,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(shipper)
  } catch (error) {
    console.error('Update shipper error:', error)
    return errorResponse('An error occurred while updating shipper', 500)
  }
}

// DELETE /api/shippers/[id] - Delete shipper
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const existingShipper = await db.shipper.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        _count: {
          select: {
            shipments: true,
          }
        }
      }
    })

    if (!existingShipper) {
      return notFoundResponse('Shipper')
    }

    // Check if shipper has shipments
    if (existingShipper._count.shipments > 0) {
      // Soft delete by setting status to INACTIVE
      const shipper = await db.shipper.update({
        where: { id },
        data: { status: 'INACTIVE' }
      })

      return successResponse({ 
        message: 'Shipper has associated shipments. Status set to inactive.',
        shipper 
      })
    }

    await db.shipper.delete({
      where: { id }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'Shipper',
      entityId: id,
      oldValue: existingShipper,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Shipper deleted successfully' })
  } catch (error) {
    console.error('Delete shipper error:', error)
    return errorResponse('An error occurred while deleting shipper', 500)
  }
}
