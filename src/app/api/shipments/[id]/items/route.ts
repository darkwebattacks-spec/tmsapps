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

// GET /api/shipments/[id]/items - List shipment items
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params

    // Verify shipment exists
    const shipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!shipment) {
      return notFoundResponse('Shipment')
    }

    const items = await db.shipmentItem.findMany({
      where: { shipmentId: id },
      orderBy: { createdAt: 'asc' }
    })

    return successResponse({ data: items })
  } catch (error) {
    console.error('List shipment items error:', error)
    return errorResponse('An error occurred while fetching shipment items', 500)
  }
}

// POST /api/shipments/[id]/items - Create shipment item
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const {
      description,
      quantity,
      weight,
      length,
      width,
      height,
      volume,
      isStackable,
      isFragile,
      isHazardous,
      temperatureMin,
      temperatureMax,
      value,
      barcode,
      reference,
      notes,
    } = body

    if (!description || !quantity) {
      return errorResponse('Description and quantity are required', 400)
    }

    // Verify shipment exists
    const shipment = await db.shipment.findFirst({
      where: withTenantFilter({ id }, session.tenantId)
    })

    if (!shipment) {
      return notFoundResponse('Shipment')
    }

    const item = await db.shipmentItem.create({
      data: {
        shipmentId: id,
        description,
        quantity,
        weight,
        length,
        width,
        height,
        volume,
        isStackable: isStackable ?? true,
        isFragile: isFragile ?? false,
        isHazardous: isHazardous ?? false,
        temperatureMin,
        temperatureMax,
        value,
        barcode,
        reference,
        notes,
      }
    })

    // Update shipment totals
    const items = await db.shipmentItem.findMany({
      where: { shipmentId: id }
    })

    await db.shipment.update({
      where: { id },
      data: {
        totalWeight: items.reduce((sum, i) => sum + (i.weight ? i.weight * i.quantity : 0), 0) || null,
        totalVolume: items.reduce((sum, i) => sum + (i.volume || 0), 0) || null,
        totalPieces: items.reduce((sum, i) => sum + i.quantity, 0),
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'CREATE_ITEM',
      entity: 'Shipment',
      entityId: id,
      newValue: item,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(item, 201)
  } catch (error) {
    console.error('Create shipment item error:', error)
    return errorResponse('An error occurred while creating shipment item', 500)
  }
}

// PUT /api/shipments/[id]/items - Update shipment item
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const body = await request.json()
    const { itemId, ...updateData } = body

    if (!itemId) {
      return errorResponse('Item ID is required', 400)
    }

    // Verify item exists and belongs to shipment
    const existingItem = await db.shipmentItem.findFirst({
      where: {
        id: itemId,
        shipmentId: id,
      },
      include: {
        shipment: {
          select: {
            tenantId: true,
          }
        }
      }
    })

    if (!existingItem || existingItem.shipment.tenantId !== session.tenantId) {
      return notFoundResponse('Item')
    }

    const item = await db.shipmentItem.update({
      where: { id: itemId },
      data: {
        description: updateData.description,
        quantity: updateData.quantity,
        weight: updateData.weight,
        length: updateData.length,
        width: updateData.width,
        height: updateData.height,
        volume: updateData.volume,
        isStackable: updateData.isStackable,
        isFragile: updateData.isFragile,
        isHazardous: updateData.isHazardous,
        temperatureMin: updateData.temperatureMin,
        temperatureMax: updateData.temperatureMax,
        value: updateData.value,
        barcode: updateData.barcode,
        reference: updateData.reference,
        notes: updateData.notes,
      }
    })

    // Update shipment totals
    const items = await db.shipmentItem.findMany({
      where: { shipmentId: id }
    })

    await db.shipment.update({
      where: { id },
      data: {
        totalWeight: items.reduce((sum, i) => sum + (i.weight ? i.weight * i.quantity : 0), 0) || null,
        totalVolume: items.reduce((sum, i) => sum + (i.volume || 0), 0) || null,
        totalPieces: items.reduce((sum, i) => sum + i.quantity, 0),
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'UPDATE_ITEM',
      entity: 'Shipment',
      entityId: id,
      oldValue: existingItem,
      newValue: item,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse(item)
  } catch (error) {
    console.error('Update shipment item error:', error)
    return errorResponse('An error occurred while updating shipment item', 500)
  }
}

// DELETE /api/shipments/[id]/items - Delete shipment item
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getSession(request)
    
    if (!session) {
      return unauthorizedResponse()
    }

    const { id } = await params
    const { searchParams } = new URL(request.url)
    const itemId = searchParams.get('itemId')

    if (!itemId) {
      return errorResponse('Item ID is required', 400)
    }

    // Verify item exists and belongs to shipment
    const item = await db.shipmentItem.findFirst({
      where: {
        id: itemId,
        shipmentId: id,
      },
      include: {
        shipment: {
          select: {
            tenantId: true,
          }
        }
      }
    })

    if (!item || item.shipment.tenantId !== session.tenantId) {
      return notFoundResponse('Item')
    }

    await db.shipmentItem.delete({
      where: { id: itemId }
    })

    // Update shipment totals
    const items = await db.shipmentItem.findMany({
      where: { shipmentId: id }
    })

    await db.shipment.update({
      where: { id },
      data: {
        totalWeight: items.length > 0 ? items.reduce((sum, i) => sum + (i.weight ? i.weight * i.quantity : 0), 0) || null : null,
        totalVolume: items.length > 0 ? items.reduce((sum, i) => sum + (i.volume || 0), 0) || null : null,
        totalPieces: items.length > 0 ? items.reduce((sum, i) => sum + i.quantity, 0) : null,
      }
    })

    // Audit log
    const clientInfo = getClientInfo(request)
    await createAuditLog({
      tenantId: session.tenantId,
      actorId: session.userId,
      action: 'DELETE_ITEM',
      entity: 'Shipment',
      entityId: id,
      oldValue: item,
      ipAddress: clientInfo.ipAddress,
      userAgent: clientInfo.userAgent,
    })

    return successResponse({ message: 'Item deleted successfully' })
  } catch (error) {
    console.error('Delete shipment item error:', error)
    return errorResponse('An error occurred while deleting shipment item', 500)
  }
}
