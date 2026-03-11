import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { hashPassword } from '@/lib/auth'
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

// GET /api/users/[id] - Get user by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const user = await db.user.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        userRoles: {
          include: {
            role: true
          }
        },
        driver: true,
        shipper: true,
        vendor: true,
      }
    })

    if (!user) {
      return notFoundResponse('User')
    }

    return successResponse({
      ...user,
      passwordHash: undefined,
      roles: user.userRoles.map(ur => ur.role),
    })
  } catch (error) {
    console.error('Get user error:', error)
    return errorResponse('An error occurred while fetching user', 500)
  }
}

// PUT /api/users/[id] - Update user
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      avatarUrl,
      status,
      preferences,
      roleIds,
    } = body

    // Get existing user
    const existingUser = await db.user.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        userRoles: true,
      }
    })

    if (!existingUser) {
      return notFoundResponse('User')
    }

    // Check email uniqueness if changing
    if (email && email !== existingUser.email) {
      const emailExists = await db.user.findFirst({
        where: {
          email: email.toLowerCase(),
          tenantId: session.tenantId,
          NOT: { id }
        }
      })
      if (emailExists) {
        return errorResponse('Email already exists', 400)
      }
    }

    // Hash password if provided
    const passwordHash = password ? await hashPassword(password) : undefined

    const user = await db.$transaction(async (tx) => {
      // Update user
      const updatedUser = await tx.user.update({
        where: { id },
        data: {
          email: email?.toLowerCase(),
          passwordHash,
          firstName,
          lastName,
          phone,
          avatarUrl,
          status,
          preferences,
        },
        include: {
          userRoles: {
            include: {
              role: true
            }
          }
        }
      })

      // Update roles if provided
      if (roleIds !== undefined) {
        // Remove existing roles
        await tx.userRole.deleteMany({
          where: { userId: id }
        })

        // Add new roles
        if (roleIds.length > 0) {
          await tx.userRole.createMany({
            data: roleIds.map((roleId: string) => ({
              userId: id,
              roleId,
              assignedBy: session.userId,
            }))
          })
        }
      }

      return updatedUser
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'UPDATE',
      entity: 'User',
      entityId: id,
      oldValue: { ...existingUser, passwordHash: undefined },
      newValue: { ...user, passwordHash: undefined },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({
      ...user,
      passwordHash: undefined,
      roles: user.userRoles.map(ur => ur.role),
    })
  } catch (error) {
    console.error('Update user error:', error)
    return errorResponse('An error occurred while updating user', 500)
  }
}

// DELETE /api/users/[id] - Delete user
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Prevent deleting yourself
    if (id === session.userId) {
      return errorResponse('Cannot delete your own account', 400)
    }

    const existingUser = await db.user.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!existingUser) {
      return notFoundResponse('User')
    }

    await db.user.delete({
      where: { id }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'User',
      entityId: id,
      oldValue: { ...existingUser, passwordHash: undefined },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'User deleted successfully' })
  } catch (error) {
    console.error('Delete user error:', error)
    return errorResponse('An error occurred while deleting user', 500)
  }
}
