import { db } from './db'
import { NextRequest } from 'next/server'

// Allowed sort fields for each model to prevent Prisma validation errors
export const ALLOWED_SORT_FIELDS: Record<string, string[]> = {
  shipment: ['createdAt', 'updatedAt', 'shipmentNumber', 'status', 'priority', 'pickupDate', 'deliveryDate', 'totalWeight', 'value'],
  trip: ['createdAt', 'updatedAt', 'tripNumber', 'status', 'plannedStartTime', 'actualStartTime', 'plannedDistance', 'rate'],
  driver: ['createdAt', 'updatedAt', 'firstName', 'lastName', 'phone', 'status', 'rating', 'totalTrips'],
  vendor: ['createdAt', 'updatedAt', 'companyName', 'status', 'rating', 'totalTrips'],
  user: ['createdAt', 'updatedAt', 'email', 'firstName', 'lastName', 'status', 'lastLoginAt'],
  vehicle: ['createdAt', 'updatedAt', 'registrationNo', 'status', 'make', 'model', 'year'],
  shipper: ['createdAt', 'updatedAt', 'companyName', 'status', 'rating', 'totalShipments'],
  loadOffer: ['createdAt', 'updatedAt', 'title', 'status', 'pickupDate', 'deliveryDate', 'baseRate'],
  invoice: ['createdAt', 'updatedAt', 'invoiceNumber', 'status', 'issueDate', 'dueDate', 'totalAmount'],
  payment: ['createdAt', 'updatedAt', 'amount', 'status', 'paidAt'],
  payout: ['createdAt', 'updatedAt', 'payoutNumber', 'status', 'amount'],
  settlement: ['createdAt', 'updatedAt', 'status', 'totalAmount', 'netAmount'],
  tenant: ['createdAt', 'updatedAt', 'name', 'slug', 'status'],
  alert: ['createdAt', 'updatedAt', 'type', 'severity', 'isRead'],
}

interface AuditLogData {
  tenantId: string
  actorId?: string
  action: string
  entity: string
  entityId?: string
  oldValue?: Record<string, unknown>
  newValue?: Record<string, unknown>
  ipAddress?: string
  userAgent?: string
}

export async function createAuditLog(data: AuditLogData) {
  try {
    await db.auditLog.create({
      data: {
        tenantId: data.tenantId,
        actorId: data.actorId,
        action: data.action,
        entity: data.entity,
        entityId: data.entityId,
        oldValue: data.oldValue || null,
        newValue: data.newValue || null,
        ipAddress: data.ipAddress,
        userAgent: data.userAgent,
      }
    })
  } catch (error) {
    console.error('Failed to create audit log:', error)
  }
}

export function getClientInfo(request: NextRequest) {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || 'unknown'
  const userAgent = request.headers.get('user-agent') || 'unknown'
  
  return {
    ipAddress: ip,
    userAgent,
  }
}

export function successResponse(data: unknown, status = 200) {
  return Response.json({ success: true, data }, { status })
}

export function errorResponse(message: string, status = 400, details?: unknown) {
  return Response.json({ 
    success: false, 
    error: message,
    details 
  }, { status })
}

// Centralized error handler for API routes
export function handleApiError(error: unknown, context: string): Response {
  // Log the error for debugging
  console.error(`${context} error:`, error)
  
  // Handle Prisma errors
  if (error instanceof Error) {
    // Prisma validation error
    if (error.name === 'PrismaClientValidationError') {
      return errorResponse('Invalid request data provided', 400)
    }
    
    // Prisma known request error (e.g., unique constraint violation)
    if (error.name === 'PrismaClientKnownRequestError') {
      return errorResponse('Database constraint violation', 400)
    }
    
    // Prisma connection error
    if (error.name === 'PrismaClientInitializationError') {
      return errorResponse('Database connection error', 503)
    }
    
    // JWT errors
    if (error.message.includes('JWT') || error.message.includes('token')) {
      return errorResponse('Authentication error', 401)
    }
    
    // JSON parsing error
    if (error.message.includes('JSON') || error.message.includes('parse')) {
      return errorResponse('Invalid JSON in request body', 400)
    }
  }
  
  // Default to 500 for unexpected errors
  return errorResponse('An unexpected error occurred', 500)
}

// Async handler wrapper to catch errors in API routes
export function withErrorHandler<T>(
  handler: () => Promise<T>,
  context: string
): Promise<T | Response> {
  return handler().catch((error) => handleApiError(error, context))
}

export function notFoundResponse(entity: string) {
  return errorResponse(`${entity} not found`, 404)
}

export function unauthorizedResponse() {
  return errorResponse('Unauthorized', 401)
}

export function forbiddenResponse() {
  return errorResponse('Forbidden', 403)
}

export function validationErrorResponse(errors: Record<string, string>) {
  return errorResponse('Validation failed', 422, errors)
}

// Pagination helper
export interface PaginationParams {
  page?: number
  limit?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResult<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export function parsePaginationParams(
  searchParams: URLSearchParams, 
  allowedSortFields?: string[]
): PaginationParams {
  const sortBy = searchParams.get('sortBy') || 'createdAt'
  const sortOrder = (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc'
  
  // Validate sortBy field if allowedSortFields is provided
  const validatedSortBy = allowedSortFields 
    ? (allowedSortFields.includes(sortBy) ? sortBy : 'createdAt')
    : sortBy
  
  // Validate sortOrder
  const validatedSortOrder = ['asc', 'desc'].includes(sortOrder) ? sortOrder : 'desc'
  
  return {
    page: Math.max(1, parseInt(searchParams.get('page') || '1', 10)),
    limit: Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20', 10))),
    sortBy: validatedSortBy,
    sortOrder: validatedSortOrder,
  }
}

export function parseFilterParams(searchParams: URLSearchParams, allowedFilters: string[]): Record<string, string> {
  const filters: Record<string, string> = {}
  for (const filter of allowedFilters) {
    const value = searchParams.get(filter)
    if (value) {
      filters[filter] = value
    }
  }
  return filters
}

// Date range helper
export function parseDateRange(searchParams: URLSearchParams): { startDate?: Date; endDate?: Date } {
  const startDateStr = searchParams.get('startDate')
  const endDateStr = searchParams.get('endDate')
  
  return {
    startDate: startDateStr ? new Date(startDateStr) : undefined,
    endDate: endDateStr ? new Date(endDateStr) : undefined,
  }
}

// Tenant isolation helper
export function withTenantFilter(where: Record<string, unknown>, tenantId: string) {
  return { ...where, tenantId }
}

// Generate sequential number
export async function generateSequentialNumber(prefix: string, tenantId: string, model: 'shipment' | 'invoice' | 'trip' | 'loadOffer') {
  const counters: Record<string, () => Promise<number>> = {
    shipment: async () => {
      const count = await db.shipment.count({ where: { tenantId } })
      return count + 1
    },
    invoice: async () => {
      const count = await db.invoice.count({ where: { tenantId } })
      return count + 1
    },
    trip: async () => {
      const count = await db.trip.count({ where: { tenantId } })
      return count + 1
    },
    loadOffer: async () => {
      const count = await db.loadOffer.count({ where: { tenantId } })
      return count + 1
    },
  }
  
  const num = await counters[model]()
  const year = new Date().getFullYear()
  const paddedNum = num.toString().padStart(6, '0')
  
  return `${prefix}-${year}-${paddedNum}`
}
