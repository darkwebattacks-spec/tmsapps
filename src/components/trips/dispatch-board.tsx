"use client"

import * as React from "react"
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  useSortable,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  Package,
  Truck,
  User,
  MapPin,
  Clock,
  AlertCircle,
  GripVertical,
  CheckCircle,
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

interface DispatchItem {
  id: string
  type: "shipment" | "driver" | "vehicle"
  shipmentNumber?: string
  customer?: string
  origin?: string
  destination?: string
  weight?: number
  priority?: "low" | "normal" | "high" | "urgent"
  driverName?: string
  driverPhone?: string
  vehicleReg?: string
  vehicleType?: string
  status?: string
}

interface DispatchColumn {
  id: string
  title: string
  items: DispatchItem[]
  color: string
}

const initialColumns: DispatchColumn[] = [
  {
    id: "pending",
    title: "Pending Dispatch",
    color: "bg-yellow-100",
    items: [
      {
        id: "s1",
        type: "shipment",
        shipmentNumber: "SHP-2024-1246",
        customer: "Global Logistics",
        origin: "Seattle, WA",
        destination: "Denver, CO",
        weight: 800,
        priority: "normal",
      },
      {
        id: "s2",
        type: "shipment",
        shipmentNumber: "SHP-2024-1248",
        customer: "Acme Corp",
        origin: "Los Angeles, CA",
        destination: "New York, NY",
        weight: 2500,
        priority: "high",
      },
      {
        id: "s3",
        type: "shipment",
        shipmentNumber: "SHP-2024-1250",
        customer: "TechStart Inc",
        origin: "Austin, TX",
        destination: "Nashville, TN",
        weight: 1200,
        priority: "urgent",
      },
    ],
  },
  {
    id: "assigned",
    title: "Assigned",
    color: "bg-blue-100",
    items: [
      {
        id: "s4",
        type: "shipment",
        shipmentNumber: "SHP-2024-1247",
        customer: "TechStart Inc",
        origin: "Chicago, IL",
        destination: "Miami, FL",
        weight: 1200,
        priority: "normal",
        driverName: "Sarah Johnson",
        vehicleReg: "TRK-0018",
      },
    ],
  },
  {
    id: "dispatched",
    title: "Dispatched",
    color: "bg-green-100",
    items: [
      {
        id: "s5",
        type: "shipment",
        shipmentNumber: "SHP-2024-1244",
        customer: "Electronics Plus",
        origin: "Phoenix, AZ",
        destination: "Las Vegas, NV",
        weight: 350,
        priority: "high",
        driverName: "David Lee",
        vehicleReg: "TRK-0023",
      },
    ],
  },
]

const availableDrivers = [
  { id: "d1", name: "John Smith", phone: "+1 (555) 123-4567", status: "available" },
  { id: "d2", name: "Sarah Johnson", phone: "+1 (555) 234-5678", status: "available" },
  { id: "d3", name: "Mike Brown", phone: "+1 (555) 345-6789", status: "on_trip" },
  { id: "d4", name: "Emma Wilson", phone: "+1 (555) 456-7890", status: "available" },
]

const availableVehicles = [
  { id: "v1", registrationNo: "TRK-0042", type: "Semi Truck", capacity: 45000 },
  { id: "v2", registrationNo: "TRK-0018", type: "Box Truck", capacity: 26000 },
  { id: "v3", registrationNo: "TRK-0056", type: "Semi Truck", capacity: 48000 },
  { id: "v4", registrationNo: "TRK-0023", type: "Flatbed", capacity: 50000 },
]

interface SortableItemProps {
  item: DispatchItem
}

function SortableItem({ item }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const priorityColors = {
    low: "text-muted-foreground",
    normal: "text-blue-600",
    high: "text-orange-600",
    urgent: "text-red-600",
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "bg-card rounded-lg border p-3 shadow-sm transition-shadow",
        isDragging && "shadow-lg opacity-50"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-1 cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="font-medium text-sm">{item.shipmentNumber}</span>
            {item.priority && (
              <span className={cn("text-xs font-medium", priorityColors[item.priority])}>
                {item.priority.toUpperCase()}
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mb-2">{item.customer}</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1">
            <MapPin className="h-3 w-3 text-green-500" />
            <span className="truncate">{item.origin}</span>
            <span>→</span>
            <span className="truncate">{item.destination}</span>
          </div>
          {item.weight && (
            <p className="text-xs text-muted-foreground">{item.weight.toLocaleString()} lbs</p>
          )}
          {item.driverName && (
            <div className="mt-2 pt-2 border-t">
              <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="text-xs">
                    {item.driverName.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-xs font-medium">{item.driverName}</p>
                  <p className="text-xs text-muted-foreground">{item.vehicleReg}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function DispatchBoard() {
  const [columns, setColumns] = React.useState(initialColumns)
  const [activeId, setActiveId] = React.useState<string | null>(null)
  const [selectedDriver, setSelectedDriver] = React.useState<string>()
  const [selectedVehicle, setSelectedVehicle] = React.useState<string>()

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeColumn = columns.find((col) =>
      col.items.some((item) => item.id === active.id)
    )
    const overColumn = columns.find((col) => col.id === over.id)

    if (!activeColumn || !overColumn) return

    if (activeColumn.id !== overColumn.id) {
      const activeItem = activeColumn.items.find((item) => item.id === active.id)
      if (activeItem) {
        setColumns((prev) =>
          prev.map((col) => {
            if (col.id === activeColumn.id) {
              return {
                ...col,
                items: col.items.filter((item) => item.id !== active.id),
              }
            }
            if (col.id === overColumn.id) {
              return {
                ...col,
                items: [...col.items, activeItem],
              }
            }
            return col
          })
        )
      }
    }
  }

  const activeItem = activeId
    ? columns.flatMap((col) => col.items).find((item) => item.id === activeId)
    : null

  return (
    <div className="space-y-4">
      {/* Resource Selection */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Select Driver</label>
          <Select value={selectedDriver} onValueChange={setSelectedDriver}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a driver..." />
            </SelectTrigger>
            <SelectContent>
              {availableDrivers.map((driver) => (
                <SelectItem key={driver.id} value={driver.id} disabled={driver.status === "on_trip"}>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {driver.name.split(" ").map((n) => n[0]).join("")}
                      </AvatarFallback>
                    </Avatar>
                    <span>{driver.name}</span>
                    {driver.status === "on_trip" && (
                      <Badge variant="secondary" className="text-xs">On Trip</Badge>
                    )}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1">
          <label className="text-sm font-medium mb-2 block">Select Vehicle</label>
          <Select value={selectedVehicle} onValueChange={setSelectedVehicle}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a vehicle..." />
            </SelectTrigger>
            <SelectContent>
              {availableVehicles.map((vehicle) => (
                <SelectItem key={vehicle.id} value={vehicle.id}>
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    <span>{vehicle.registrationNo}</span>
                    <span className="text-muted-foreground">({vehicle.type})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Kanban Board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((column) => (
            <Card key={column.id} className="min-h-[400px]">
              <CardHeader className={cn("pb-3", column.color)}>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{column.title}</CardTitle>
                  <Badge variant="secondary">{column.items.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-3">
                <ScrollArea className="h-[350px]">
                  <div
                    className="space-y-2 min-h-[300px]"
                    data-column-id={column.id}
                  >
                    {column.items.map((item) => (
                      <SortableItem key={item.id} item={item} />
                    ))}
                    {column.items.length === 0 && (
                      <div className="h-[100px] border-2 border-dashed rounded-lg flex items-center justify-center text-muted-foreground text-sm">
                        Drop items here
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          ))}
        </div>

        <DragOverlay>
          {activeItem ? <SortableItem item={activeItem} /> : null}
        </DragOverlay>
      </DndContext>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm">
            <CheckCircle className="h-4 w-4 mr-2" />
            Auto-Assign
          </Button>
          <Button variant="outline" size="sm">
            <AlertCircle className="h-4 w-4 mr-2" />
            View Conflicts
          </Button>
          <Button variant="outline" size="sm">
            <Clock className="h-4 w-4 mr-2" />
            Schedule Dispatch
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
