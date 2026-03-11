import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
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

// GET /api/drivers/[id] - Get driver by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const driver = await db.driver.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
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
            firstName: true,
            lastName: true,
          }
        },
        documents: true,
        _count: {
          select: {
            trips: true,
          }
        }
      }
    })

    if (!driver) {
      return notFoundResponse('Driver')
    }

    return successResponse(driver)
  } catch (error) {
    console.error('Get driver error:', error)
    return errorResponse('An error occurred while fetching driver', 500)
  }
}

// PUT /api/drivers/[id] - Update driver
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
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
      status,
      verifiedAt,
    } = body

    // Get existing driver
    const existingDriver = await db.driver.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!existingDriver) {
      return notFoundResponse('Driver')
    }

    const driver = await db.driver.update({
      where: { id },
      data: {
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
        status,
        verifiedAt: verifiedAt ? new Date(verifiedAt) : undefined,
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
      action: 'UPDATE',
      entity: 'Driver',
      entityId: id,
      oldValue: existingDriver,
      newValue: driver,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(driver)
  } catch (error) {
    console.error('Update driver error:', error)
    return errorResponse('An error occurred while updating driver', 500)
  }
}

// DELETE /api/drivers/[id] - Delete driver
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    const existingDriver = await db.driver.findFirst({
      where: withTenantFilter({ id }, session.tenantId),
      include: {
        _count: {
          select: {
            trips: true,
          }
        }
      }
    })

    if (!existingDriver) {
      return notFoundResponse('Driver')
    }

    // Check if driver has trips
    if (existingDriver._count.trips > 0) {
      // Soft delete by setting status to INACTIVE
      const driver = await db.driver.update({
        where: { id },
        data: { status: 'INACTIVE' }
      })

      return successResponse({ 
        message: 'Driver has associated trips. Status set to inactive.',
        driver 
      })
    }

    await db.driver.delete({
      where: { id }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE',
      entity: 'Driver',
      entityId: id,
      oldValue: existingDriver,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Driver deleted successfully' })
  } catch (error) {
    console.error('Delete driver error:', error)
    return errorResponse('An error occurred while deleting driver', 500)
  }
}
