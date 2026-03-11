import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword } from '@/lib/auth'
import { successResponse, errorResponse, getClientInfo, createAuditLog } from '@/lib/api-utils'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      email, 
      password, 
      firstName, 
      lastName, 
      phone,
      tenantName,
      tenantSlug,
    } = body

    // Validate required fields
    if (!email || !password || !tenantName || !tenantSlug) {
      return errorResponse('Missing required fields', 400)
    }

    // Check if slug is already taken
    const existingTenant = await db.tenant.findUnique({
      where: { slug: tenantSlug.toLowerCase() }
    })

    if (existingTenant) {
      return errorResponse('Tenant slug is already taken', 400)
    }

    // Check if email is already registered
    const existingUser = await db.user.findFirst({
      where: { email: email.toLowerCase() }
    })

    if (existingUser) {
      return errorResponse('Email is already registered', 400)
    }

    // Get or create default plan
    let plan = await db.subscriptionPlan.findFirst({
      where: { code: 'TRIAL' }
    })

    if (!plan) {
      plan = await db.subscriptionPlan.create({
        data: {
          name: 'Trial Plan',
          code: 'TRIAL',
          description: 'Default trial plan for new tenants',
          priceMonthly: 0,
          priceYearly: 0,
          maxUsers: 5,
          maxShipments: 100,
          maxVehicles: 10,
          maxDrivers: 10,
        }
      })
    }

    // Create tenant and user in transaction
    const result = await db.$transaction(async (tx) => {
      // Create tenant
      const tenant = await tx.tenant.create({
        data: {
          name: tenantName,
          slug: tenantSlug.toLowerCase(),
          planId: plan!.id,
          status: 'TRIAL',
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days trial
        }
      })

      // Create user
      const passwordHash = await hashPassword(password)
      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          email: email.toLowerCase(),
          passwordHash,
          firstName: firstName || null,
          lastName: lastName || null,
          phone: phone || null,
          status: 'ACTIVE',
          emailVerified: new Date(),
        }
      })

      // Get or create admin role
      let adminRole = await tx.role.findFirst({
        where: { code: 'ADMIN' }
      })

      if (!adminRole) {
        adminRole = await tx.role.create({
          data: {
            name: 'Administrator',
            code: 'ADMIN',
            description: 'Full system access',
            isSystem: true,
          }
        })
      }

      // Assign admin role to user
      await tx.userRole.create({
        data: {
          userId: user.id,
          roleId: adminRole.id,
          assignedBy: user.id,
        }
      })

      return { tenant, user }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: result.tenant.id,
      actorId: result.user.id,
      action: 'REGISTER',
      entity: 'User',
      entityId: result.user.id,
      newValue: {
        email: result.user.email,
        tenantName: result.tenant.name,
        tenantSlug: result.tenant.slug,
      },
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({
      user: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
      },
      tenant: {
        id: result.tenant.id,
        name: result.tenant.name,
        slug: result.tenant.slug,
      }
    }, 201)
  } catch (error) {
    console.error('Registration error:', error)
    return errorResponse('An error occurred during registration', 500)
  }
}
