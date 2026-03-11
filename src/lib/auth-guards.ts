// Auth guard utilities for TMS Platform
// Provides role-based access control helpers

import { db } from './db'

// Get entity IDs associated with a user (vendor, driver, shipper)
export async function getUserEntityIds(userId: string): Promise<{
  vendorId: string | null
  driverId: string | null
  shipperId: string | null
}> {
  const [vendor, driver, shipper] = await Promise.all([
    db.vendor.findFirst({
      where: { userId },
      select: { id: true }
    }),
    db.driver.findFirst({
      where: { userId },
      select: { id: true }
    }),
    db.shipper.findFirst({
      where: { userId },
      select: { id: true }
    })
  ])

  return {
    vendorId: vendor?.id || null,
    driverId: driver?.id || null,
    shipperId: shipper?.id || null
  }
}

// Check if user has a specific role
export async function getUserRole(userId: string): Promise<string | null> {
  const userRole = await db.userRole.findFirst({
    where: { userId },
    include: {
      Role: {
        select: { code: true }
      }
    }
  })
  
  return userRole?.Role?.code || null
}

// Check if user belongs to tenant
export async function validateTenantAccess(userId: string, tenantId: string): Promise<boolean> {
  const user = await db.user.findFirst({
    where: {
      id: userId,
      tenantId
    },
    select: { id: true }
  })
  
  return !!user
}

// Get user's company ID based on role
export async function getUserCompanyId(userId: string, roleCode: string): Promise<string | null> {
  const entityIds = await getUserEntityIds(userId)
  
  switch (roleCode) {
    case 'VENDOR':
      return entityIds.vendorId
    case 'DRIVER':
      return entityIds.driverId
    case 'SHIPPER':
      return entityIds.shipperId
    default:
      return null
  }
}

// Validate user can access a specific entity
export async function canAccessEntity(
  userId: string, 
  entityType: 'vendor' | 'driver' | 'shipper' | 'vehicle' | 'shipment' | 'trip',
  entityId: string
): Promise<boolean> {
  const userRole = await getUserRole(userId)
  const entityIds = await getUserEntityIds(userId)
  
  if (!userRole) return false
  
  // Super admin and admin can access everything
  if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') return true
  
  // Role-specific access
  switch (entityType) {
    case 'vendor':
      if (userRole === 'VENDOR') return entityIds.vendorId === entityId
      return ['DISPATCHER', 'OPERATIONS', 'FINANCE'].includes(userRole)
      
    case 'driver':
      if (userRole === 'DRIVER') return entityIds.driverId === entityId
      if (userRole === 'VENDOR') {
        // Check if driver belongs to vendor
        const driver = await db.driver.findFirst({
          where: { id: entityId, vendorId: entityIds.vendorId },
          select: { id: true }
        })
        return !!driver
      }
      return ['DISPATCHER', 'OPERATIONS'].includes(userRole)
      
    case 'vehicle':
      if (userRole === 'VENDOR') {
        const vehicle = await db.vehicle.findFirst({
          where: { id: entityId, vendorId: entityIds.vendorId },
          select: { id: true }
        })
        return !!vehicle
      }
      return ['DISPATCHER', 'OPERATIONS', 'ADMIN'].includes(userRole)
      
    case 'shipment':
      if (userRole === 'SHIPPER') {
        const shipment = await db.shipment.findFirst({
          where: { id: entityId, shipperId: entityIds.shipperId },
          select: { id: true }
        })
        return !!shipment
      }
      return ['DISPATCHER', 'OPERATIONS', 'FINANCE'].includes(userRole)
      
    case 'trip':
      if (userRole === 'DRIVER') {
        const trip = await db.trip.findFirst({
          where: { id: entityId, driverId: entityIds.driverId },
          select: { id: true }
        })
        return !!trip
      }
      if (userRole === 'VENDOR') {
        const trip = await db.trip.findFirst({
          where: { id: entityId, vendorId: entityIds.vendorId },
          select: { id: true }
        })
        return !!trip
      }
      return ['DISPATCHER', 'OPERATIONS', 'FINANCE'].includes(userRole)
      
    default:
      return false
  }
}
