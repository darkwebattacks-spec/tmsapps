import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { createToken, createSession } from '@/lib/auth';
import { compare } from 'bcryptjs';

// ============================================
// LOGIN FLOW DOCUMENTATION
// ============================================
// 1. Parse and validate request body
// 2. Normalize email (lowercase + trim)
// 3. Look up user with tenant and roles
// 4. Check user existence and status
// 5. Verify password against bcrypt hash
// 6. Check tenant status
// 7. Create session and JWT token
// 8. Return user data with cookie
// ============================================

// Error code enum for structured responses
enum AuthErrorCode {
  INVALID_REQUEST = 'INVALID_REQUEST',
  MISSING_CREDENTIALS = 'MISSING_CREDENTIALS',
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  INVALID_PASSWORD = 'INVALID_PASSWORD',
  ACCOUNT_INACTIVE = 'ACCOUNT_INACTIVE',
  ACCOUNT_SUSPENDED = 'ACCOUNT_SUSPENDED',
  TENANT_SUSPENDED = 'TENANT_SUSPENDED',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

// Safe error messages for frontend (no sensitive info)
const ERROR_MESSAGES: Record<AuthErrorCode, string> = {
  [AuthErrorCode.INVALID_REQUEST]: 'Invalid request format',
  [AuthErrorCode.MISSING_CREDENTIALS]: 'Email and password are required',
  [AuthErrorCode.USER_NOT_FOUND]: 'Invalid email or password',
  [AuthErrorCode.INVALID_PASSWORD]: 'Invalid email or password',
  [AuthErrorCode.ACCOUNT_INACTIVE]: 'Your account is not yet activated. Please contact support.',
  [AuthErrorCode.ACCOUNT_SUSPENDED]: 'Your account has been suspended. Please contact support.',
  [AuthErrorCode.TENANT_SUSPENDED]: 'Your organization account is suspended. Please contact support.',
  [AuthErrorCode.INTERNAL_ERROR]: 'An unexpected error occurred. Please try again.',
};

// Determine if we're in production (HTTPS)
function isProduction(request: NextRequest): boolean {
  // Check X-Forwarded-Proto header (set by reverse proxy)
  const forwardedProto = request.headers.get('x-forwarded-proto');
  if (forwardedProto === 'https') return true;
  
  // Check the request URL protocol
  const url = request.url;
  if (url.startsWith('https://')) return true;
  
  return false;
}

// Handle OPTIONS for CORS preflight
export async function OPTIONS(request: NextRequest) {
  const origin = request.headers.get('origin') || '*';
  
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Credentials': 'true',
    },
  });
}

export async function POST(request: NextRequest) {
  const requestStartTime = Date.now();
  const requestId = Math.random().toString(36).substring(7);
  
  try {
    // ============================================
    // STEP 1: Parse and validate request body
    // ============================================
    let body;
    try {
      body = await request.json();
    } catch (parseError) {
      console.error(`[${requestId}] Failed to parse request body:`, parseError);
      return createErrorResponse(
        AuthErrorCode.INVALID_REQUEST,
        400,
        requestId
      );
    }
    
    const { email, password } = body;

    // ============================================
    // STEP 2: Validate and normalize inputs
    // ============================================
    if (!email || !password) {
      console.log(`[${requestId}] Missing credentials - email: ${!!email}, password: ${!!password}`);
      return createErrorResponse(
        AuthErrorCode.MISSING_CREDENTIALS,
        400,
        requestId
      );
    }

    // Normalize email - always lowercase and trim
    const normalizedEmail = String(email).toLowerCase().trim();
    const normalizedPassword = String(password).trim();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(normalizedEmail)) {
      console.log(`[${requestId}] Invalid email format: ${normalizedEmail}`);
      return createErrorResponse(
        AuthErrorCode.USER_NOT_FOUND, // Don't reveal it's invalid format
        401,
        requestId
      );
    }

    // Validate password not empty after trim
    if (normalizedPassword.length === 0) {
      console.log(`[${requestId}] Empty password after trim`);
      return createErrorResponse(
        AuthErrorCode.MISSING_CREDENTIALS,
        400,
        requestId
      );
    }

    console.log(`[${requestId}] Login attempt for: ${normalizedEmail}`);

    // ============================================
    // STEP 3: Find user with tenant and roles
    // ============================================
    const user = await db.user.findFirst({
      where: { email: normalizedEmail },
      include: {
        tenant: true,
        userRoles: {
          include: {
            role: {
              include: {
                rolePermissions: {
                  include: {
                    permission: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!user) {
      console.log(`[${requestId}] User not found: ${normalizedEmail}`);
      return createErrorResponse(
        AuthErrorCode.USER_NOT_FOUND,
        401,
        requestId
      );
    }

    // ============================================
    // STEP 4: Check user status
    // ============================================
    if (user.status === 'INACTIVE') {
      console.log(`[${requestId}] Account inactive: ${normalizedEmail}`);
      return createErrorResponse(
        AuthErrorCode.ACCOUNT_INACTIVE,
        403,
        requestId
      );
    }

    if (user.status === 'SUSPENDED') {
      console.log(`[${requestId}] Account suspended: ${normalizedEmail}`);
      return createErrorResponse(
        AuthErrorCode.ACCOUNT_SUSPENDED,
        403,
        requestId
      );
    }

    if (user.status === 'PENDING') {
      console.log(`[${requestId}] Account pending: ${normalizedEmail}`);
      return createErrorResponse(
        AuthErrorCode.ACCOUNT_INACTIVE,
        403,
        requestId
      );
    }

    // ============================================
    // STEP 5: Verify password
    // ============================================
    if (!user.passwordHash) {
      console.error(`[${requestId}] User has no password hash: ${normalizedEmail}`);
      return createErrorResponse(
        AuthErrorCode.INVALID_PASSWORD,
        401,
        requestId
      );
    }

    let isPasswordValid = false;
    try {
      isPasswordValid = await compare(normalizedPassword, user.passwordHash);
    } catch (compareError) {
      console.error(`[${requestId}] Password comparison error:`, compareError);
      return createErrorResponse(
        AuthErrorCode.INTERNAL_ERROR,
        500,
        requestId
      );
    }

    if (!isPasswordValid) {
      console.log(`[${requestId}] Invalid password for: ${normalizedEmail}`);
      return createErrorResponse(
        AuthErrorCode.INVALID_PASSWORD,
        401,
        requestId
      );
    }

    // ============================================
    // STEP 6: Check tenant status
    // ============================================
    if (user.tenant) {
      if (user.tenant.status === 'SUSPENDED' || user.tenant.status === 'CANCELLED') {
        console.log(`[${requestId}] Tenant ${user.tenant.status}: ${normalizedEmail}`);
        return createErrorResponse(
          AuthErrorCode.TENANT_SUSPENDED,
          403,
          requestId
        );
      }
    }

    // ============================================
    // STEP 7: Create session and token
    // ============================================
    const sessionId = await createSession(
      user.id, 
      user.tenantId || 'demo-tenant', 
      user.email
    );

    const token = await createToken({
      userId: user.id,
      tenantId: user.tenantId || 'demo-tenant',
      email: user.email,
    });

    // Extract permissions
    const permissions = user.userRoles?.flatMap((ur) =>
      ur.role.rolePermissions.map((rp) => ({
        module: rp.permission.module,
        action: rp.permission.action,
        resource: rp.permission.resource,
      }))
    ) || [];

    // Extract roles
    const roles = user.userRoles?.map((ur) => ({
      id: ur.role.id,
      name: ur.role.name,
      code: ur.role.code,
    })) || [];

    // ============================================
    // STEP 8: Update last login
    // ============================================
    await db.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    }).catch(err => {
      console.error(`[${requestId}] Failed to update lastLoginAt:`, err);
      // Don't fail the login for this
    });

    // ============================================
    // STEP 9: Build response with proper cookie settings
    // ============================================
    const response = NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          phone: user.phone,
          avatarUrl: user.avatarUrl,
          status: user.status,
          tenantId: user.tenantId,
        },
        tenant: user.tenant ? {
          id: user.tenant.id,
          name: user.tenant.name,
          slug: user.tenant.slug,
          currency: user.tenant.currency,
          timezone: user.tenant.timezone,
          features: user.tenant.features,
        } : null,
        roles,
        permissions,
        token,
      },
    });

    // Determine cookie settings based on environment
    const isProd = isProduction(request);
    const cookieExpiry = new Date();
    cookieExpiry.setDate(cookieExpiry.getDate() + 7);
    
    // Set cookie with environment-aware settings
    response.cookies.set('tms_session', sessionId, {
      httpOnly: true,
      secure: isProd, // Use secure in production (HTTPS)
      sameSite: 'lax',
      expires: cookieExpiry,
      path: '/',
    });

    // Log environment detection for debugging
    console.log(`[${requestId}] Cookie set - secure: ${isProd}, forwarded-proto: ${request.headers.get('x-forwarded-proto')}`);

    const duration = Date.now() - requestStartTime;
    console.log(`[${requestId}] Login SUCCESS for: ${normalizedEmail} | Role: ${roles[0]?.code || 'NONE'} | Duration: ${duration}ms`);

    return response;

  } } catch (error) {
  console.error("LOGIN ERROR:", error);
  return Response.json(
    { error: error instanceof Error ? error.message : "Unknown error" },
    { status: 500 }
  );
}

// Helper function to create consistent error responses
function createErrorResponse(
  code: AuthErrorCode, 
  status: number, 
  requestId: string
): NextResponse {
  return NextResponse.json(
    { 
      success: false, 
      error: ERROR_MESSAGES[code],
      code: code,
      requestId: requestId,
    },
    { status }
  );
}
