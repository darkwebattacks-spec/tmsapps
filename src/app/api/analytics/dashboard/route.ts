import { NextRequest } from 'next/server';
import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { getUserEntityIds } from '@/lib/auth-guards';
import { successResponse, errorResponse, unauthorizedResponse } from '@/lib/api-utils';

// GET /api/analytics/dashboard - Dashboard statistics
export async function GET(request: NextRequest) {
  try {
    const session = await getSession(request);
    
    if (!session) {
      return unauthorizedResponse();
    }

    // Get user role for role-based filtering
    const userRole = await db.userRole.findFirst({
      where: { userId: session.userId },
      include: { role: { select: { code: true } } }
    });
    
    const roleCode = userRole?.role?.code || null;
    const entityIds = await getUserEntityIds(session.userId);

    const tenantId = session.tenantId;

    // Build where clause based on role
    const shipmentWhere: Record<string, unknown> = { tenantId };
    const tripWhere: Record<string, unknown> = { tenantId };
    const vehicleWhere: Record<string, unknown> = { tenantId };

    // Role-based data filtering
    if (roleCode === 'SHIPPER' && entityIds.shipperId) {
      shipmentWhere.shipperId = entityIds.shipperId;
      // Shipper can see trips for their shipments
      const shipperShipments = await db.shipment.findMany({
        where: { shipperId: entityIds.shipperId },
        select: { id: true }
      });
      const shipmentIds = shipperShipments.map(s => s.id);
      tripWhere.shipmentId = { in: shipmentIds.length > 0 ? shipmentIds : ['no-results'] };
    } else if (roleCode === 'VENDOR' && entityIds.vendorId) {
      tripWhere.vendorId = entityIds.vendorId;
      vehicleWhere.vendorId = entityIds.vendorId;
    } else if (roleCode === 'DRIVER' && entityIds.driverId) {
      tripWhere.driverId = entityIds.driverId;
    }
    // ADMIN, SUPER_ADMIN, DISPATCHER, OPERATIONS, FINANCE can see all in tenant

    // Get counts
    const [
      totalShipments,
      activeTrips,
      activeVehicles,
      pendingBids,
      openAlerts,
    ] = await Promise.all([
      db.shipment.count({ where: shipmentWhere }),
      db.trip.count({ 
        where: { 
          ...tripWhere,
          status: { in: ['IN_TRANSIT', 'EN_ROUTE_TO_PICKUP', 'AT_PICKUP', 'LOADING', 'AT_DELIVERY', 'UNLOADING'] }
        } 
      }),
      db.vehicle.count({ where: { ...vehicleWhere, status: 'ACTIVE' } }),
      db.bid.count({ where: { tenantId, status: 'PENDING' } }),
      db.alert.count({ where: { tenantId, isRead: false } }),
    ]);

    // Calculate revenue
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const invoices = await db.invoice.findMany({
      where: {
        tenantId,
        type: 'CUSTOMER_INVOICE',
        status: { in: ['PAID', 'PARTIALLY_PAID'] },
        createdAt: {
          gte: new Date(currentYear, currentMonth, 1),
          lt: new Date(currentYear, currentMonth + 1, 1),
        },
      },
      select: { totalAmount: true },
    });

    const totalRevenue = invoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

    // Get last month data for comparison
    const lastMonthShipments = await db.shipment.count({
      where: {
        ...shipmentWhere,
        createdAt: {
          gte: new Date(currentYear, currentMonth - 1, 1),
          lt: new Date(currentYear, currentMonth, 1),
        },
      },
    });

    const lastMonthInvoices = await db.invoice.findMany({
      where: {
        tenantId,
        type: 'CUSTOMER_INVOICE',
        status: { in: ['PAID', 'PARTIALLY_PAID'] },
        createdAt: {
          gte: new Date(currentYear, currentMonth - 1, 1),
          lt: new Date(currentYear, currentMonth, 1),
        },
      },
      select: { totalAmount: true },
    });

    const lastMonthRevenue = lastMonthInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);

    // Calculate growth percentages
    const shipmentsGrowth = lastMonthShipments > 0 
      ? ((totalShipments - lastMonthShipments) / lastMonthShipments) * 100 
      : 0;

    const revenueGrowth = lastMonthRevenue > 0 
      ? ((totalRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
      : 0;

    // Get shipment status distribution
    const shipmentsByStatus = await db.shipment.groupBy({
      by: ['status'],
      where: shipmentWhere,
      _count: true,
    });

    // Get trips by vehicle type
    const tripsByStatus = await db.trip.groupBy({
      by: ['status'],
      where: tripWhere,
      _count: true,
    });

    // Get recent activity
    const recentShipments = await db.shipment.findMany({
      where: shipmentWhere,
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        shipmentNumber: true,
        status: true,
        priority: true,
        createdAt: true,
        stops: {
          take: 2,
          orderBy: { sequence: 'asc' },
          select: { city: true },
        },
      },
    });

    const recentAlerts = await db.alert.findMany({
      where: { tenantId, isRead: false },
      take: 5,
      orderBy: { createdAt: 'desc' },
    });

    return successResponse({
      stats: {
        totalShipments,
        activeTrips,
        totalRevenue,
        activeVehicles,
        pendingBids,
        openAlerts,
        shipmentsGrowth: parseFloat(shipmentsGrowth.toFixed(1)),
        revenueGrowth: parseFloat(revenueGrowth.toFixed(1)),
      },
      shipmentsByStatus: shipmentsByStatus.map(s => ({
        status: s.status,
        count: s._count,
      })),
      tripsByStatus: tripsByStatus.map(t => ({
        status: t.status,
        count: t._count,
      })),
      recentShipments,
      recentAlerts,
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    return errorResponse('Failed to fetch dashboard data', 500);
  }
}
