"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  ColumnDef,
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import {
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
  MapPin,
  Eye,
  Edit,
  Truck,
  Navigation,
  Clock,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"

type TripStatus =
  | "planned"
  | "dispatched"
  | "en_route_pickup"
  | "at_pickup"
  | "loading"
  | "in_transit"
  | "at_delivery"
  | "unloading"
  | "completed"
  | "cancelled"
  | "on_hold"
  | "exception"

interface Trip {
  id: string
  tripNumber: string
  driver: string
  vehicle: string
  status: TripStatus
  origin: string
  destination: string
  startTime: string
  endTime?: string
  distance: number
  progress: number
  shipmentCount: number
  totalWeight: number
  rate?: number
}

const statusConfig: Record<TripStatus, { label: string; color: string }> = {
  planned: { label: "Planned", color: "bg-gray-500" },
  dispatched: { label: "Dispatched", color: "bg-blue-500" },
  en_route_pickup: { label: "En Route to Pickup", color: "bg-purple-500" },
  at_pickup: { label: "At Pickup", color: "bg-yellow-500" },
  loading: { label: "Loading", color: "bg-orange-500" },
  in_transit: { label: "In Transit", color: "bg-green-500" },
  at_delivery: { label: "At Delivery", color: "bg-cyan-500" },
  unloading: { label: "Unloading", color: "bg-teal-500" },
  completed: { label: "Completed", color: "bg-green-600" },
  cancelled: { label: "Cancelled", color: "bg-red-500" },
  on_hold: { label: "On Hold", color: "bg-yellow-600" },
  exception: { label: "Exception", color: "bg-red-600" },
}

const mockTrips: Trip[] = [
  {
    id: "1",
    tripNumber: "TRP-2024-089",
    driver: "John Smith",
    vehicle: "TRK-0042",
    status: "in_transit",
    origin: "Los Angeles, CA",
    destination: "Denver, CO",
    startTime: "2024-12-16T08:00:00",
    distance: 1018,
    progress: 45,
    shipmentCount: 3,
    totalWeight: 2500,
    rate: 2500,
  },
  {
    id: "2",
    tripNumber: "TRP-2024-090",
    driver: "Sarah Johnson",
    vehicle: "TRK-0018",
    status: "loading",
    origin: "Chicago, IL",
    destination: "Detroit, MI",
    startTime: "2024-12-16T10:00:00",
    distance: 282,
    progress: 10,
    shipmentCount: 2,
    totalWeight: 1200,
    rate: 850,
  },
  {
    id: "3",
    tripNumber: "TRP-2024-091",
    driver: "Mike Brown",
    vehicle: "TRK-0056",
    status: "exception",
    origin: "New York, NY",
    destination: "Atlanta, GA",
    startTime: "2024-12-15T14:00:00",
    distance: 863,
    progress: 60,
    shipmentCount: 5,
    totalWeight: 3200,
    rate: 3200,
  },
  {
    id: "4",
    tripNumber: "TRP-2024-092",
    driver: "Emma Wilson",
    vehicle: "TRK-0023",
    status: "en_route_pickup",
    origin: "Seattle, WA",
    destination: "San Francisco, CA",
    startTime: "2024-12-17T06:00:00",
    distance: 808,
    progress: 0,
    shipmentCount: 4,
    totalWeight: 1800,
    rate: 1800,
  },
  {
    id: "5",
    tripNumber: "TRP-2024-093",
    driver: "David Lee",
    vehicle: "TRK-0031",
    status: "unloading",
    origin: "Orlando, FL",
    destination: "Miami, FL",
    startTime: "2024-12-16T09:00:00",
    distance: 235,
    progress: 90,
    shipmentCount: 2,
    totalWeight: 800,
    rate: 600,
  },
  {
    id: "6",
    tripNumber: "TRP-2024-094",
    driver: "Lisa Chen",
    vehicle: "TRK-0045",
    status: "completed",
    origin: "Houston, TX",
    destination: "Dallas, TX",
    startTime: "2024-12-15T07:00:00",
    endTime: "2024-12-15T14:00:00",
    distance: 240,
    progress: 100,
    shipmentCount: 1,
    totalWeight: 1500,
    rate: 500,
  },
  {
    id: "7",
    tripNumber: "TRP-2024-095",
    driver: "Robert Taylor",
    vehicle: "TRK-0012",
    status: "planned",
    origin: "Phoenix, AZ",
    destination: "Las Vegas, NV",
    startTime: "2024-12-17T08:00:00",
    distance: 300,
    progress: 0,
    shipmentCount: 2,
    totalWeight: 600,
    rate: 450,
  },
]

export const columns: ColumnDef<Trip>[] = [
  {
    id: "select",
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && "indeterminate")
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Select all"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Select row"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "tripNumber",
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4"
        >
          Trip
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      )
    },
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Navigation className="h-4 w-4 text-muted-foreground" />
        <span className="font-medium">{row.getValue("tripNumber")}</span>
      </div>
    ),
  },
  {
    accessorKey: "driver",
    header: "Driver",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <Truck className="h-4 w-4 text-muted-foreground" />
        <span>{row.getValue("driver")}</span>
      </div>
    ),
  },
  {
    accessorKey: "vehicle",
    header: "Vehicle",
    cell: ({ row }) => <span className="text-muted-foreground">{row.getValue("vehicle")}</span>,
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.getValue("status") as TripStatus
      const config = statusConfig[status]
      return (
        <div className="flex items-center gap-2">
          <div className={cn("h-2 w-2 rounded-full", config.color)} />
          <span className="text-sm">{config.label}</span>
        </div>
      )
    },
    filterFn: (row, id, value) => {
      return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: "origin",
    header: "Route",
    cell: ({ row }) => {
      const destination = row.original.destination
      return (
        <div className="flex items-center gap-1 text-sm max-w-[180px]">
          <MapPin className="h-3 w-3 text-green-500 shrink-0" />
          <span className="truncate">{row.getValue("origin")}</span>
          <span className="text-muted-foreground">→</span>
          <span className="truncate">{destination}</span>
        </div>
      )
    },
  },
  {
    accessorKey: "distance",
    header: "Distance",
    cell: ({ row }) => {
      const distance = row.getValue("distance") as number
      return <span className="text-sm">{distance} mi</span>
    },
  },
  {
    accessorKey: "progress",
    header: "Progress",
    cell: ({ row }) => {
      const progress = row.getValue("progress") as number
      return (
        <div className="w-24">
          <div className="flex items-center justify-between text-xs mb-1">
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>
      )
    },
  },
  {
    accessorKey: "startTime",
    header: "Start Time",
    cell: ({ row }) => {
      const startTime = row.getValue("startTime") as string
      return (
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <Clock className="h-3 w-3" />
          {new Date(startTime).toLocaleString()}
        </div>
      )
    },
  },
  {
    id: "actions",
    enableHiding: false,
    cell: ({ row }) => <TripActionsCell trip={row.original} />,
  },
]

interface TripTableProps {
  trips?: Trip[]
  onTripClick?: (id: string) => void
}

// Actions cell component to properly use hooks
function TripActionsCell({ trip, onRefresh }: { trip: Trip; onRefresh?: () => void }) {
  const router = useRouter()

  const handleViewDetails = () => {
    router.push(`/trips/${trip.id}`)
  }

  const handleEdit = () => {
    router.push(`/trips/${trip.id}?edit=true`)
  }

  const handleTrackLive = () => {
    router.push(`/trips/${trip.id}?track=true`)
  }

  const handleCancel = async () => {
    try {
      const response = await fetch(`/api/trips/${trip.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CANCELLED' }),
      })
      if (response.ok) {
        toast.success('Trip cancelled successfully')
        onRefresh?.()
        router.refresh()
      } else {
        toast.error('Failed to cancel trip')
      }
    } catch {
      toast.error('Failed to cancel trip')
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={handleViewDetails}>
          <Eye className="mr-2 h-4 w-4" />
          View details
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Edit trip
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleTrackLive}>
          <Navigation className="mr-2 h-4 w-4" />
          Track live
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="text-red-600"
          onClick={handleCancel}
        >
          <XCircle className="mr-2 h-4 w-4" />
          Cancel trip
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function TripTable({ trips = mockTrips, onTripClick }: TripTableProps) {
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([])
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({})
  const [rowSelection, setRowSelection] = React.useState({})

  const table = useReactTable({
    data: trips,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  })

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <CardTitle className="text-lg">Trips</CardTitle>
          <div className="flex flex-col md:flex-row gap-2">
            <Input
              placeholder="Search trips..."
              value={(table.getColumn("tripNumber")?.getFilterValue() as string) ?? ""}
              onChange={(event) =>
                table.getColumn("tripNumber")?.setFilterValue(event.target.value)
              }
              className="w-full md:w-64"
            />
            <Select
              value={(table.getColumn("status")?.getFilterValue() as string) ?? "all"}
              onValueChange={(value) =>
                table.getColumn("status")?.setFilterValue(value === "all" ? undefined : [value])
              }
            >
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="planned">Planned</SelectItem>
                <SelectItem value="dispatched">Dispatched</SelectItem>
                <SelectItem value="in_transit">In Transit</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="exception">Exception</SelectItem>
              </SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  Columns <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        className="capitalize"
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    )
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => {
                    return (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    )
                  })}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && "selected"}
                    onClick={() => onTripClick?.(row.original.id)}
                    className="cursor-pointer"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No results.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex items-center justify-end space-x-2 py-4">
          <div className="flex-1 text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{" "}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              Next
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
