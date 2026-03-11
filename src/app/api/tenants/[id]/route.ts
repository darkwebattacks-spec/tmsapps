import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { 
  successResponse, 
  errorResponse, 
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse,
  getClientInfo, 
  createAuditLog,
} from '@/lib/api-utils'

type RouteParams = { params: Promise<{ id: string }> }

// GET /api/tenants/[id] - Get tenant by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Users can only access their own tenant unless they're platform admin
    if (id !== session.tenantId) {
      const user = await db.user.findUnique({
        where: { id: session.userId },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      })

      const isPlatformAdmin = user?.userRoles.some(ur => ur.role.code === 'SUPER_ADMIN')
      if (!isPlatformAdmin) {
        return forbiddenResponse()
      }
    }

    const tenant = await db.tenant.findUnique({
      where: { id },
      include: {
        plan: true,
        _count: {
          select: {
            users: true,
            shipments: true,
            vendors: true,
            vehicles: true,
            drivers: true,
            shippers: true,
            customers: true,
            trips: true,
            invoices: true,
          }
        }
      }
    })

    if (!tenant) {
      return notFoundResponse('Tenant')
    }

    return successResponse(tenant)
  } catch (error) {
    console.error('Get tenant error:', error)
    return errorResponse('An error occurred while fetching tenant', 500)
  }
}

// PUT /api/tenants/[id] - Update tenant
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Users can only update their own tenant unless they're platform admin
    if (id !== session.tenantId) {
      const user = await db.user.findUnique({
        where: { id: session.userId },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      })

      const isPlatformAdmin = user?.userRoles.some(ur => ur.role.code === 'SUPER_ADMIN')
      if (!isPlatformAdmin) {
        return forbiddenResponse()
      }
    }

    const body = await request.json()
    const {
      name,
      customDomain,
      billingEmail,
      taxId,
      currency,
      timezone,
      locale,
      logoUrl,
      primaryColor,
      status,
      planId,
    } = body

    // Get existing tenant
    const existingTenant = await db.tenant.findUnique({
      where: { id }
    })

    if (!existingTenant) {
      return notFoundResponse('Tenant')
    }

    // Check for domain conflicts
    if (customDomain && customDomain !== existingTenant.customDomain) {
      const domainConflict = await db.tenant.findFirst({
        where: {
          customDomain,
          NOT: { id }
        }
      })
      if (domainConflict) {
        return errorResponse('Domain is already in use', 400)
      }
    }

    const tenant = await db.tenant.update({
      where: { id },
      data: {
        name,
        customDomain,
        billingEmail,
        taxId,
        currency,
        timezone,
        locale,
        logoUrl,
        primaryColor,
        ...(status && { status }),
        ...(planId && { planId }),
      },
      include: {
        plan: true,
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: tenant.id,
      actorId: session.userId,
      action: 'UPDATE',
      entity: 'Tenant',
      entityId: tenant.id,
      oldValue: existingTenant,
      newValue: tenant,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(tenant)
  } catch (error) {
    console.error('Update tenant error:', error)
    return errorResponse('An error occurred while updating tenant', 500)
  }
}

// DELETE /api/tenants/[id] - Delete tenant (soft delete by setting status)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Only platform admins can delete tenants
    const user = await db.user.findUnique({
      where: { id: session.userId },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      }
    })

    const isPlatformAdmin = user?.userRoles.some(ur => ur.role.code === 'SUPER_ADMIN')
    if (!isPlatformAdmin) {
      return forbiddenResponse()
    }

    const existingTenant = await db.tenant.findUnique({
      where: { id }
    })

    if (!existingTenant) {
      return notFoundResponse('Tenant')
    }

    // Soft delete by setting status to CANCELLED
    const tenant = await db.tenant.update({
      where: { id },
      data: {
        status: 'CANCELLED',
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: tenant.id,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'Tenant',
      entityId: tenant.id,
      oldValue: existingTenant,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Tenant deleted successfully' })
  } catch (error) {
    console.error('Delete tenant error:', error)
    return errorResponse('An error occurred while deleting tenant', 500)
  }
}
