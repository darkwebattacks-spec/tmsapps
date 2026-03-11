import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { 
  successResponse, 
  errorResponse, 
  unauthorizedResponse,
  forbiddenResponse,
  getClientInfo, 
  createAuditLog,
  parsePaginationParams,
  withTenantFilter,
  ALLOWED_SORT_FIELDS,
} from '@/lib/api-utils'

// GET /api/tenants - List tenants (platform admin only)
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    // Check if user is platform admin (has access to all tenants)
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
      // Return only user's tenant
      const tenant = await db.tenant.findUnique({
        where: { id: session.tenantId },
        include: {
          plan: true,
          _count: {
            select: {
              users: true,
              shipments: true,
              vendors: true,
              vehicles: true,
              drivers: true,
            }
          }
        }
      })

      return successResponse({
        data: [tenant],
        pagination: {
          page: 1,
          limit: 1,
          total: 1,
          totalPages: 1,
          hasNext: false,
          hasPrev: false,
        }
      })
    }

    // Platform admin - list all tenants
    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      new URL(request.url).searchParams,
      ALLOWED_SORT_FIELDS.tenant
    )
    const searchParams = new URL(request.url).searchParams
    const status = searchParams.get('status')
    const search = searchParams.get('search')

    const where: Record<string, unknown> = {}
    if (status) where.status = status
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
      ]
    }

    const [tenants, total] = await Promise.all([
      db.tenant.findMany({
        where,
        include: {
          plan: true,
          _count: {
            select: {
              users: true,
              shipments: true,
              vendors: true,
              vehicles: true,
              drivers: true,
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      db.tenant.count({ where })
    ])

    return successResponse({
      data: tenants,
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
    console.error('List tenants error:', error)
    return errorResponse('An error occurred while fetching tenants', 500)
  }
}

// POST /api/tenants - Create tenant (platform admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    // Check if user is platform admin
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

    const body = await request.json()
    const {
      name,
      slug,
      customDomain,
      planId,
      billingEmail,
      taxId,
      currency,
      timezone,
      locale,
      logoUrl,
      primaryColor,
      features,
      settings,
    } = body

    if (!name || !slug || !planId) {
      return errorResponse('Missing required fields: name, slug, planId', 400)
    }

    // Check if slug is already taken
    const existingTenant = await db.tenant.findFirst({
      where: {
        OR: [
          { slug: slug.toLowerCase() },
          ...(customDomain ? [{ customDomain }] : [])
        ]
      }
    })

    if (existingTenant) {
      return errorResponse('Tenant with this slug or domain already exists', 400)
    }

    // Verify plan exists
    const plan = await db.subscriptionPlan.findUnique({
      where: { id: planId }
    })

    if (!plan) {
      return errorResponse('Invalid plan ID', 400)
    }

    const tenant = await db.tenant.create({
      data: {
        name,
        slug: slug.toLowerCase(),
        customDomain,
        planId,
        status: 'TRIAL',
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        billingEmail,
        taxId,
        currency: currency || 'USD',
        timezone: timezone || 'UTC',
        locale: locale || 'en',
        logoUrl,
        primaryColor,
        features,
        settings,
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
      action: 'CREATE',
      entity: 'Tenant',
      entityId: tenant.id,
      newValue: tenant,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(tenant, 201)
  } catch (error) {
    console.error('Create tenant error:', error)
    return errorResponse('An error occurred while creating tenant', 500)
  }
}
