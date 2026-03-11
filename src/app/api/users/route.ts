import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { hashPassword } from '@/lib/auth'
import { 
  successResponse, 
  errorResponse, 
  unauthorizedResponse,
  getClientInfo, 
  createAuditLog,
  parsePaginationParams,
  parseFilterParams,
  withTenantFilter,
  ALLOWED_SORT_FIELDS,
} from '@/lib/api-utils'

// GET /api/users - List users
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      new URL(request.url).searchParams,
      ALLOWED_SORT_FIELDS.user
    )
    const filters = parseFilterParams(new URL(request.url).searchParams, ['status', 'role'])
    const searchParams = new URL(request.url).searchParams
    const search = searchParams.get('search')

    const where: Record<string, unknown> = withTenantFilter({}, session.tenantId)
    
    if (filters.status) where.status = filters.status
    if (search) {
      where.OR = [
        { email: { contains: search } },
        { firstName: { contains: search } },
        { lastName: { contains: search } },
      ]
    }

    // Filter by role if provided
    if (filters.role) {
      where.userRoles = {
        some: {
          role: {
            code: filters.role
          }
        }
      }
    }

    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      db.user.count({ where })
    ])

    return successResponse({
      data: users.map(user => ({
        ...user,
        passwordHash: undefined,
        roles: user.userRoles.map(ur => ur.role),
      })),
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
    console.error('List users error:', error)
    return errorResponse('An error occurred while fetching users', 500)
  }
}

// POST /api/users - Create user
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const body = await request.json()
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      avatarUrl,
      status,
      roleIds,
    } = body

    if (!email) {
      return errorResponse('Email is required', 400)
    }

    // Check if email already exists in tenant
    const existingUser = await db.user.findFirst({
      where: {
        email: email.toLowerCase(),
        tenantId: session.tenantId,
      }
    })

    if (existingUser) {
      return errorResponse('Email already exists in this tenant', 400)
    }

    // Hash password if provided
    const passwordHash = password ? await hashPassword(password) : null

    const user = await db.$transaction(async (tx) => {
      // Create user
      const newUser = await tx.user.create({
        data: {
          tenantId: session.tenantId,
          email: email.toLowerCase(),
          passwordHash,
          firstName,
          lastName,
          phone,
          avatarUrl,
          status: status || 'PENDING',
        },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      })

      // Assign roles if provided
      if (roleIds && roleIds.length > 0) {
        await tx.userRole.createMany({
          data: roleIds.map((roleId: string) => ({
            userId: newUser.id,
            roleId,
            assignedBy: session.userId,
          }))
        })
      }

      return newUser
    })

    // Fetch the complete user with roles
    const completeUser = await db.user.findUnique({
      where: { id: user.id },
      include: {
        userRoles: {
          include: {
            role: true
          }
        }
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'CREATE',
      entity: 'User',
      entityId: user.id,
      newValue: { ...completeUser, passwordHash: undefined },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({
      ...completeUser,
      passwordHash: undefined,
      roles: completeUser?.userRoles.map(ur => ur.role),
    }, 201)
  } catch (error) {
    console.error('Create user error:', error)
    return errorResponse('An error occurred while creating user', 500)
  }
}
