"use client"

import * as React from "react"
import {
  ArrowLeft,
  MapPin,
  Clock,
  Truck,
  User,
  Phone,
  Navigation,
  Package,
  Fuel,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Edit,
  MessageSquare,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

interface TripStop {
  id: string
  sequence: number
  type: "pickup" | "delivery"
  locationName: string
  address: string
  city: string
  state: string
  plannedTime: string
  actualTime?: string
  status: "pending" | "in_progress" | "completed" | "skipped"
  shipmentNumber?: string
  weight?: number
  pieces?: number
}

interface TripDetailProps {
  trip: {
    id: string
    tripNumber: string
    status: "planned" | "dispatched" | "in_transit" | "completed" | "exception"
    driver: {
      name: string
      phone: string
      avatar?: string
    }
    vehicle: {
      registrationNo: string
      type: string
      capacity: number
    }
    origin: string
    destination: string
    startTime: string
    endTime?: string
    plannedDistance: number
    actualDistance?: number
    progress: number
    currentLocation?: string
    currentSpeed?: number
    eta?: string
    totalWeight: number
    rate: number
    fuelCost?: number
    tollCost?: number
    notes?: string
  }
  stops: TripStop[]
  onBack?: () => void
  onEdit?: () => void
}

export function TripDetail({
  trip,
  stops,
  onBack,
  onEdit,
}: TripDetailProps) {
  const statusConfig = {
    planned: { label: "Planned", color: "bg-gray-500" },
    dispatched: { label: "Dispatched", color: "bg-blue-500" },
    in_transit: { label: "In Transit", color: "bg-green-500" },
    completed: { label: "Completed", color: "bg-green-600" },
    exception: { label: "Exception", color: "bg-red-500" },
  }

  return (
    <ScrollArea className="h-[calc(100vh-200px)]">
      <div className="space-y-6 p-1">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-bold">{trip.tripNumber}</h2>
                <Badge
                  className={cn(
                    "text-white",
                    statusConfig[trip.status].color
                  )}
                >
                  {statusConfig[trip.status].label}
                </Badge>
              </div>
              <p className="text-muted-foreground flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                {trip.origin} → {trip.destination}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <MessageSquare className="h-4 w-4 mr-2" />
              Message Driver
            </Button>
            <Button variant="outline" size="sm">
              <Navigation className="h-4 w-4 mr-2" />
              Track Live
            </Button>
            <Button size="sm" onClick={onEdit}>
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </div>
        </div>

        {/* Progress & Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Trip Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span>Progress</span>
                  <span className="font-medium">{trip.progress}%</span>
                </div>
                <Progress value={trip.progress} className="h-3" />
                {trip.currentLocation && (
                  <p className="text-sm text-muted-foreground">
                    Current location: {trip.currentLocation}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Navigation className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Distance</p>
                  <p className="font-semibold">
                    {trip.actualDistance || trip.plannedDistance} mi
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">ETA</p>
                  <p className="font-semibold">{trip.eta || "N/A"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stops Timeline */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg">Stops</CardTitle>
              <CardDescription>
                {stops.length} stops on this trip
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative">
                {stops.map((stop, index) => (
                  <div key={stop.id} className="flex gap-4 pb-6 last:pb-0">
                    <div className="flex flex-col items-center">
                      <div
                        className={cn(
                          "h-8 w-8 rounded-full flex items-center justify-center text-white text-sm font-medium",
                          stop.status === "completed"
                            ? "bg-green-500"
                            : stop.status === "in_progress"
                            ? "bg-blue-500"
                            : "bg-gray-300"
                        )}
                      >
                        {stop.sequence}
                      </div>
                      {index < stops.length - 1 && (
                        <div
                          className={cn(
                            "w-0.5 h-full mt-2",
                            stop.status === "completed" ? "bg-green-500" : "bg-gray-200"
                          )}
                        />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={cn(
                              stop.type === "pickup"
                                ? "text-green-600 border-green-600"
                                : "text-red-600 border-red-600"
                            )}
                          >
                            {stop.type === "pickup" ? "Pickup" : "Delivery"}
                          </Badge>
                          <span className="font-medium">{stop.locationName}</span>
                        </div>
                        {stop.status === "completed" ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : stop.status === "in_progress" ? (
                          <div className="h-5 w-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                        ) : null}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {stop.address}, {stop.city}, {stop.state}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-sm">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {stop.actualTime || stop.plannedTime}
                        </div>
                        {stop.shipmentNumber && (
                          <div className="flex items-center gap-1">
                            <Package className="h-3 w-3 text-muted-foreground" />
                            {stop.shipmentNumber}
                          </div>
                        )}
                        {stop.weight && (
                          <span className="text-muted-foreground">
                            {stop.weight} lbs
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Driver Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Driver</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Avatar className="h-14 w-14">
                    <AvatarFallback className="text-lg">
                      {trip.driver.name.split(" ").map((n) => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="font-medium">{trip.driver.name}</p>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Truck className="h-3 w-3" />
                      {trip.vehicle.registrationNo} - {trip.vehicle.type}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <Button variant="outline" className="w-full">
                    <Phone className="h-4 w-4 mr-2" />
                    Call Driver
                  </Button>
                  <Button variant="outline" className="w-full">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Send Message
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Trip Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Trip Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Total Weight</span>
                  <span className="font-medium">{trip.totalWeight.toLocaleString()} lbs</span>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Rate</span>
                  <span className="font-medium">${trip.rate.toLocaleString()}</span>
                </div>
                {trip.fuelCost && (
                  <>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Fuel className="h-3 w-3" /> Fuel Cost
                      </span>
                      <span>${trip.fuelCost.toLocaleString()}</span>
                    </div>
                  </>
                )}
                {trip.tollCost && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Toll Cost</span>
                    <span>${trip.tollCost.toLocaleString()}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Vehicle Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Vehicle</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                    <Truck className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-medium">{trip.vehicle.registrationNo}</p>
                    <p className="text-sm text-muted-foreground">{trip.vehicle.type}</p>
                    <p className="text-sm text-muted-foreground">
                      Capacity: {trip.vehicle.capacity.toLocaleString()} lbs
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </ScrollArea>
  )
}
