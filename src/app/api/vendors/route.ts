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

// GET /api/vendors - List vendors
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      new URL(request.url).searchParams,
      ALLOWED_SORT_FIELDS.vendor
    )
    const filters = parseFilterParams(new URL(request.url).searchParams, ['status'])
    const searchParams = new URL(request.url).searchParams
    const search = searchParams.get('search')

    const where: Record<string, unknown> = withTenantFilter({}, session.tenantId)
    
    if (filters.status) where.status = filters.status
    if (search) {
      where.OR = [
        { companyName: { contains: search } },
        { contactName: { contains: search } },
        { email: { contains: search } },
      ]
    }

    const [vendors, total] = await Promise.all([
      db.vendor.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            }
          },
          _count: {
            select: {
              vehicles: true,
              drivers: true,
              trips: true,
              fleets: true,
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      db.vendor.count({ where })
    ])

    return successResponse({
      data: vendors,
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
    console.error('List vendors error:', error)
    return errorResponse('An error occurred while fetching vendors', 500)
  }
}

// POST /api/vendors - Create vendor
export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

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
      userId,
    } = body

    if (!companyName) {
      return errorResponse('Company name is required', 400)
    }

    const vendor = await db.vendor.create({
      data: {
        tenantId: session.tenantId,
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
        userId,
        status: 'PENDING',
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
      action: 'CREATE',
      entity: 'Vendor',
      entityId: vendor.id,
      newValue: vendor,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(vendor, 201)
  } catch (error) {
    console.error('Create vendor error:', error)
    return errorResponse('An error occurred while creating vendor', 500)
  }
}
