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

// GET /api/shippers - List shippers
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { page, limit, sortBy, sortOrder } = parsePaginationParams(
      new URL(request.url).searchParams,
      ALLOWED_SORT_FIELDS.shipper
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

    const [shippers, total] = await Promise.all([
      db.shipper.findMany({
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
              shipments: true,
              contracts: true,
            }
          }
        },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
      }),
      db.shipper.count({ where })
    ])

    return successResponse({
      data: shippers,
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
    console.error('List shippers error:', error)
    return errorResponse('An error occurred while fetching shippers', 500)
  }
}

// POST /api/shippers - Create shipper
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
      creditLimit,
      paymentTerms,
      notes,
      userId,
    } = body

    if (!companyName) {
      return errorResponse('Company name is required', 400)
    }

    const shipper = await db.shipper.create({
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
        creditLimit: creditLimit || 0,
        paymentTerms: paymentTerms || 30,
        notes,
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
      action: 'CREATE',
      entity: 'Shipper',
      entityId: shipper.id,
      newValue: shipper,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(shipper, 201)
  } catch (error) {
    console.error('Create shipper error:', error)
    return errorResponse('An error occurred while creating shipper', 500)
  }
}
