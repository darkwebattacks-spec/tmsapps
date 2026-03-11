import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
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

// GET /api/drivers - List drivers
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      new URL(request.url).searchParams,
      ALLOWED_SORT_FIELDS.driver
    )
    const filters = parseFilterParams(new URL(request.url).searchParams, ['status', 'vendorId'])
    const searchParams = new URL(request.url).searchParams
    const search = searchParams.get('search')

    const where: Record<string, unknown> = withTenantFilter({}, session.tenantId)
    
    if (filters.status) where.status = filters.status
    if (filters.vendorId) where.vendorId = filters.vendorId
    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { phone: { contains: search } },
        { licenseNumber: { contains: search } },
      ]
    }

    const [drivers, total] = await Promise.all([
      db.driver.findMany({
        where,
        include: {
          vendor: {
            select: {
              id: true,
              companyName: true,
            }
          },
          fleet: {
            select: {
              id: true,
              name: true,
            }
          },
          user: {
            select: {
              id: true,
              email: true,
            }
          },
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      db.driver.count({ where })
    ])

    return successResponse({
      data: drivers,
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
    console.error('List drivers error:', error)
    return errorResponse('An error occurred while fetching drivers', 500)
  }
}

// POST /api/drivers - Create driver
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const body = await request.json()
    const {
      firstName,
      lastName,
      phone,
      email,
      address,
      city,
      state,
      country,
      postalCode,
      licenseNumber,
      licenseExpiry,
      licenseClass,
      dateOfBirth,
      emergencyContact,
      vendorId,
      fleetId,
      userId,
      notes,
    } = body

    if (!firstName || !lastName || !phone) {
      return errorResponse('First name, last name, and phone are required', 400)
    }

    const driver = await db.driver.create({
      data: {
        tenantId: session.tenantId,
        firstName,
        lastName,
        phone,
        email,
        address,
        city,
        state,
        country,
        postalCode,
        licenseNumber,
        licenseExpiry: licenseExpiry ? new Date(licenseExpiry) : undefined,
        licenseClass,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        emergencyContact,
        vendorId,
        fleetId,
        userId,
        notes,
        status: 'PENDING',
      },
      include: {
        vendor: {
          select: {
            id: true,
            companyName: true,
          }
        },
        fleet: {
          select: {
            id: true,
            name: true,
          }
        },
        user: {
          select: {
            id: true,
            email: true,
          }
        },
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'CREATE',
      entity: 'Driver',
      entityId: driver.id,
      newValue: driver,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(driver, 201)
  } catch (error) {
    console.error('Create driver error:', error)
    return errorResponse('An error occurred while creating driver', 500)
  }
}
