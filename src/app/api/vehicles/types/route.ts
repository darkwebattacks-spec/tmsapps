import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { successResponse, errorResponse } from '@/lib/api-utils'

// GET /api/vehicles/types - List all vehicle types
export async function GET(request: NextRequest) {
  try {
    const vehicleTypes = await db.vehicleType.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    })

    return successResponse(vehicleTypes)
  } catch (error) {
    console.error('List vehicle types error:', error)
    return errorResponse('An error occurred while fetching vehicle types', 500)
  }
}
