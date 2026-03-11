import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createToken, createSession } from '@/lib/auth';
import { hash } from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, firstName, lastName, phone, companyName, role } = body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName || !phone || !role) {
      return NextResponse.json(
        { success: false, error: 'All required fields must be provided' },
        { status: 400 }
      );
    }

    // Check if role is valid
    const validRoles = ['SUPER_ADMIN', 'ADMIN', 'DISPATCHER', 'VENDOR', 'DRIVER', 'SHIPPER', 'FINANCE', 'OPERATIONS'];
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role specified' },
        { status: 400 }
      );
    }

    // Get the demo tenant
    const tenant = await db.tenant.findFirst({
      where: { slug: 'demo' },
    });

    if (!tenant) {
      return NextResponse.json(
        { success: false, error: 'Tenant not found. Please contact support.' },
        { status: 500 }
      );
    }

    // Check if user already exists
    const existingUser = await db.user.findFirst({
      where: { 
        email: email.toLowerCase(),
        tenantId: tenant.id,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 400 }
      );
    }

    // Hash the password
    const passwordHash = await hash(password, 10);

    // Create the user
    const user = await db.user.create({
      data: {
        tenantId: tenant.id,
        email: email.toLowerCase(),
        passwordHash,
        firstName,
        lastName,
        phone,
        status: role === 'VENDOR' || role === 'DRIVER' ? 'PENDING' : 'ACTIVE',
        emailVerified: new Date(),
      },
    });

    // Get the role
    const roleRecord = await db.role.findFirst({
      where: { code: role },
    });

    if (!roleRecord) {
      return NextResponse.json(
        { success: false, error: 'Role not found. Please contact support.' },
        { status: 500 }
      );
    }

    // Assign role to user
    await db.userRole.create({
      data: {
        userId: user.id,
        roleId: roleRecord.id,
      },
    });

    // Create related entity based on role
    if (role === 'VENDOR' && companyName) {
      await db.vendor.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          companyName,
          contactName: `${firstName} ${lastName}`,
          email: email.toLowerCase(),
          phone,
          status: 'PENDING',
        },
      });
    } else if (role === 'SHIPPER' && companyName) {
      await db.shipper.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          companyName,
          contactName: `${firstName} ${lastName}`,
          email: email.toLowerCase(),
          phone,
          status: 'ACTIVE',
        },
      });
    } else if (role === 'DRIVER') {
      await db.driver.create({
        data: {
          tenantId: tenant.id,
          userId: user.id,
          firstName,
          lastName,
          email: email.toLowerCase(),
          phone,
          status: 'PENDING',
        },
      });
    }

    // Create session
    const sessionId = await createSession(user.id, tenant.id, user.email);

    // Generate JWT token
    const token = await createToken({
      userId: user.id,
      tenantId: tenant.id,
      email: user.email,
    });

    // Get user with roles for response
    const userWithRoles = await db.user.findUnique({
      where: { id: user.id },
      include: {
        tenant: true,
        userRoles: {
          include: {
            role: true,
          },
        },
      },
    });

    // Extract roles
    const roles = userWithRoles?.userRoles?.map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
      code: ur.role.code,
    })) || [];

    // Set session cookie
    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          status: user.status,
        },
        tenant: {
          id: tenant.id,
          name: tenant.name,
          slug: tenant.slug,
        },
        roles,
        token,
      },
    });

    // Set cookie with session ID
    const expires = new Date();
    expires.setDate(expires.getDate() + 7);
    
    response.cookies.set('tms_session', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
