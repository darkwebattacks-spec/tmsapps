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

// GET /api/tenants/[id]/settings - Get tenant settings
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Users can only access their own tenant's settings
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

      const isAdmin = user?.userRoles.some(ur => 
        ur.role.code === 'ADMIN' || ur.role.code === 'SUPER_ADMIN'
      )
      if (!isAdmin) {
        return forbiddenResponse()
      }
    }

    const tenant = await db.tenant.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        slug: true,
        settings: true,
        features: true,
        currency: true,
        timezone: true,
        locale: true,
        logoUrl: true,
        primaryColor: true,
      }
    })

    if (!tenant) {
      return notFoundResponse('Tenant')
    }

    return successResponse(tenant)
  } catch (error) {
    console.error('Get tenant settings error:', error)
    return errorResponse('An error occurred while fetching tenant settings', 500)
  }
}

// PUT /api/tenants/[id]/settings - Update tenant settings
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Users can only update their own tenant's settings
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

      const isAdmin = user?.userRoles.some(ur => 
        ur.role.code === 'ADMIN' || ur.role.code === 'SUPER_ADMIN'
      )
      if (!isAdmin) {
        return forbiddenResponse()
      }
    }

    const body = await request.json()
    const {
      settings,
      features,
      currency,
      timezone,
      locale,
      logoUrl,
      primaryColor,
    } = body

    // Get existing tenant
    const existingTenant = await db.tenant.findUnique({
      where: { id }
    })

    if (!existingTenant) {
      return notFoundResponse('Tenant')
    }

    const tenant = await db.tenant.update({
      where: { id },
      data: {
        settings,
        features,
        currency,
        timezone,
        locale,
        logoUrl,
        primaryColor,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        settings: true,
        features: true,
        currency: true,
        timezone: true,
        locale: true,
        logoUrl: true,
        primaryColor: true,
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: tenant.id,
      actorId: session.userId,
      action: 'UPDATE_SETTINGS',
      entity: 'Tenant',
      entityId: tenant.id,
      oldValue: existingTenant.settings,
      newValue: tenant.settings,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(tenant)
  } catch (error) {
    console.error('Update tenant settings error:', error)
    return errorResponse('An error occurred while updating tenant settings', 500)
  }
}
