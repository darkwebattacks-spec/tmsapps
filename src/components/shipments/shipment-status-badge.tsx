"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type ShipmentStatus =
  | "draft"
  | "pending"
  | "quoted"
  | "confirmed"
  | "dispatched"
  | "in_transit"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "on_hold"
  | "exception"

export type ShipmentPriority = "low" | "normal" | "high" | "urgent"

interface StatusConfig {
  label: string
  variant: "default" | "secondary" | "destructive" | "outline"
  className?: string
}

const statusConfig: Record<ShipmentStatus, StatusConfig> = {
  draft: { label: "Draft", variant: "outline" },
  pending: { label: "Pending", variant: "secondary" },
  quoted: { label: "Quoted", variant: "secondary" },
  confirmed: { label: "Confirmed", variant: "default", className: "bg-blue-500 hover:bg-blue-600" },
  dispatched: { label: "Dispatched", variant: "default", className: "bg-purple-500 hover:bg-purple-600" },
  in_transit: { label: "In Transit", variant: "default", className: "bg-indigo-500 hover:bg-indigo-600" },
  out_for_delivery: { label: "Out for Delivery", variant: "default", className: "bg-cyan-500 hover:bg-cyan-600" },
  delivered: { label: "Delivered", variant: "default", className: "bg-green-500 hover:bg-green-600" },
  cancelled: { label: "Cancelled", variant: "destructive" },
  on_hold: { label: "On Hold", variant: "secondary", className: "bg-yellow-500 text-yellow-950 hover:bg-yellow-600" },
  exception: { label: "Exception", variant: "destructive", className: "bg-red-500" },
}

const priorityConfig: Record<ShipmentPriority, { label: string; className: string }> = {
  low: { label: "Low", className: "text-muted-foreground" },
  normal: { label: "Normal", className: "text-blue-600" },
  high: { label: "High", className: "text-orange-600" },
  urgent: { label: "Urgent", className: "text-red-600 font-semibold" },
}

interface ShipmentStatusBadgeProps {
  status: ShipmentStatus
  className?: string
}

export function ShipmentStatusBadge({ status, className }: ShipmentStatusBadgeProps) {
  const config = statusConfig[status]

  return (
    <Badge
      variant={config.variant}
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  )
}

interface ShipmentPriorityBadgeProps {
  priority: ShipmentPriority
  className?: string
}

export function ShipmentPriorityBadge({ priority, className }: ShipmentPriorityBadgeProps) {
  const config = priorityConfig[priority]

  return (
    <span className={cn("text-xs font-medium", config.className, className)}>
      {config.label}
    </span>
  )
}
