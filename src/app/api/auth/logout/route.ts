import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { getSession } from '@/lib/auth'
import { successResponse, errorResponse, getClientInfo, createAuditLog } from '@/lib/api-utils'

const SESSION_COOKIE_NAME = 'tms_session'

export async function POST(request: NextRequest) {
  try {
    const session = await getSession(request)

    if (session) {
      // Delete session from database
      await db.session.deleteMany({
        where: { userId: session.userId }
      })

      // Audit log
      const clientInfo = getClientInfo(request)
      await createAuditLog({
        tenantId: session.tenantId,
        actorId: session.userId,
        action: 'LOGOUT',
        entity: 'User',
        entityId: session.userId,
        ipAddress: clientInfo.ipAddress,
        userAgent: clientInfo.userAgent,
      })
    }

    // Return success with cookie clear header
    const response = NextResponse.json({ success: true, data: { message: 'Logged out successfully' } })
    response.cookies.set(SESSION_COOKIE_NAME, '', {
      expires: new Date(0),
      path: '/',
    })

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return errorResponse('An error occurred during logout', 500)
  }
}
