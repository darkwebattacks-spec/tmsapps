import { NextRequest } from 'next/server'
import { db } from './db'
import { cookies } from 'next/headers'
import crypto from 'crypto'
import { jwtVerify, SignJWT } from 'jose'

// JWT Secret - Use consistent key across environments
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || 'tms-platform-secret-key-change-in-production'
)

// JWT Token utilities
export async function createToken(payload: { userId: string; tenantId: string; email: string }): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET)
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET)
    return payload as { userId: string; tenantId: string; email: string }
  } catch {
    return null
  }
}

// Session configuration
const SESSION_COOKIE_NAME = 'tms_session'
const SESSION_EXPIRY_DAYS = 7

// Password utilities
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
  return `${salt}:${hash}`
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, hash] = storedHash.split(':')
  if (!salt || !hash) return false
  const verifyHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex')
  return hash === verifyHash
}

// Session utilities
export interface SessionData {
  userId: string
  tenantId: string
  email: string
  expiresAt: Date
}

export async function createSession(userId: string, tenantId: string, email: string): Promise<string> {
  const sessionId = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date()
  expiresAt.setDate(expiresAt.getDate() + SESSION_EXPIRY_DAYS)
  
  // Store session in database
  await db.session.create({
    data: {
      id: sessionId,
      userId,
      tenantId,
      expiresAt,
    }
  })
  
  return sessionId
}

export async function getSession(request?: NextRequest): Promise<SessionData | null> {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value
    
    console.log(`[Auth] getSession - sessionId found: ${!!sessionId}`)
    
    if (!sessionId) return null
    
    const session = await db.session.findUnique({
      where: { id: sessionId },
      include: {
        user: {
          select: {
            id: true,
            tenantId: true,
            email: true,
          }
        }
      }
    })
    
    if (!session) {
      console.log(`[Auth] getSession - Session not found in DB: ${sessionId.substring(0, 8)}...`)
      return null
    }
    
    if (session.expiresAt < new Date()) {
      console.log(`[Auth] getSession - Session expired: ${session.expiresAt}`)
      return null
    }
    
    console.log(`[Auth] getSession - Valid session for: ${session.user.email}`)
    
    return {
      userId: session.user.id,
      tenantId: session.user.tenantId,
      email: session.user.email,
      expiresAt: session.expiresAt,
    }
  } catch (error) {
    console.error(`[Auth] getSession error:`, error)
    return null
  }
}

export async function deleteSession(): Promise<void> {
  try {
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(SESSION_COOKIE_NAME)?.value
    
    if (sessionId) {
      await db.session.deleteMany({
        where: { id: sessionId }
      })
    }
  } catch {
    // Ignore errors when deleting session
  }
}

export function setSessionCookie(sessionId: string): void {
  const expires = new Date()
  expires.setDate(expires.getDate() + SESSION_EXPIRY_DAYS)
}

// Get current user from request
export async function getCurrentUser(request?: NextRequest) {
  const session = await getSession(request)
  if (!session) return null
  
  const user = await db.user.findUnique({
    where: { id: session.userId },
    include: {
      tenant: {
        select: {
          id: true,
          name: true,
          slug: true,
          status: true,
          currency: true,
          timezone: true,
          locale: true,
          logoUrl: true,
          primaryColor: true,
        }
      },
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: true
                }
              }
            }
          }
        }
      }
    }
  })
  
  if (!user) return null
  
  // Extract permissions
  const permissions = user.userRoles.flatMap(ur => 
    ur.role.rolePermissions.map(rp => ({
      module: rp.permission.module,
      action: rp.permission.action,
      resource: rp.permission.resource,
    }))
  )
  
  return {
    ...user,
    permissions,
  }
}

// Generate unique identifiers
export function generateId(): string {
  return crypto.randomBytes(16).toString('hex')
}

export function generateNumber(prefix: string): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}
