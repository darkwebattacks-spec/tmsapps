import { NextRequest } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { successResponse, unauthorizedResponse } from '@/lib/api-utils'

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request)

    if (!user) {
      return unauthorizedResponse()
    }

    // Format permissions
    const permissions = user.permissions.map(p => 
      `${p.module}:${p.action}:${p.resource}`
    )

    // Format roles with code for frontend compatibility
    const roles = user.userRoles.map(ur => ({
      id: ur.role.id,
      name: ur.role.name,
      code: ur.role.code,
    }))

    return successResponse({
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        status: user.status,
        emailVerified: user.emailVerified,
        lastLoginAt: user.lastLoginAt,
        preferences: user.preferences,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        tenant: user.tenant,
        roles,
        permissions,
      }
    })
  } catch (error) {
    console.error('Get current user error:', error)
    return unauthorizedResponse()
  }
}
