'use client';

import { useState } from 'react';
import Link from 'next/link';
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
} from '@tanstack/react-table';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
  Plus,
  Search,
  Eye,
  Edit,
  Trash2,
  Building2,
  Star,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react';
import type { Vendor } from '@/types';

const mockVendors: Vendor[] = [
  {
    id: '1',
    tenantId: 'tenant1',
    companyName: 'Swift Logistics',
    contactName: 'John Smith',
    email: 'john@swiftlogistics.com',
    phone: '+1 555-0101',
    city: 'Los Angeles',
    country: 'US',
    rating: 4.8,
    totalTrips: 245,
    completedTrips: 238,
    onTimeRate: 96.5,
    complianceScore: 98,
    status: 'ACTIVE',
    verifiedAt: new Date('2023-06-15'),
    createdAt: new Date('2023-01-15'),
    updatedAt: new Date('2024-01-10'),
  },
  {
    id: '2',
    tenantId: 'tenant1',
    companyName: 'FastTrack Transport',
    contactName: 'Mike Johnson',
    email: 'mike@fasttrack.com',
    phone: '+1 555-0102',
    city: 'Chicago',
    country: 'US',
    rating: 4.5,
    totalTrips: 189,
    completedTrips: 180,
    onTimeRate: 94.2,
    complianceScore: 95,
    status: 'ACTIVE',
    verifiedAt: new Date('2023-03-20'),
    createdAt: new Date('2023-02-10'),
    updatedAt: new Date('2024-01-08'),
  },
  {
    id: '3',
    tenantId: 'tenant1',
    companyName: 'Road Masters Inc',
    contactName: 'Sarah Wilson',
    email: 'sarah@roadmasters.com',
    phone: '+1 555-0103',
    city: 'Houston',
    country: 'US',
    rating: 4.2,
    totalTrips: 156,
    completedTrips: 148,
    onTimeRate: 91.5,
    complianceScore: 92,
    status: 'PENDING',
    createdAt: new Date('2023-08-05'),
    updatedAt: new Date('2024-01-05'),
  },
  {
    id: '4',
    tenantId: 'tenant1',
    companyName: 'Prime Haulers',
    contactName: 'Tom Brown',
    email: 'tom@primehaulers.com',
    phone: '+1 555-0104',
    city: 'Miami',
    country: 'US',
    rating: 3.8,
    totalTrips: 78,
    completedTrips: 72,
    onTimeRate: 85.3,
    complianceScore: 88,
    status: 'SUSPENDED',
    createdAt: new Date('2023-05-12'),
    updatedAt: new Date('2024-01-03'),
  },
];

const statusColors: Record<string, string> = {
  ACTIVE: 'bg-green-100 text-green-800 border-green-200',
  PENDING: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  SUSPENDED: 'bg-red-100 text-red-800 border-red-200',
  BLACKLISTED: 'bg-gray-100 text-gray-800 border-gray-200',
};

const statusIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  ACTIVE: CheckCircle,
  PENDING: Clock,
  SUSPENDED: XCircle,
  BLACKLISTED: XCircle,
};

export const columns: ColumnDef<Vendor>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={table.getIsAllPageRowsSelected()}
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
    accessorKey: 'companyName',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="h-8 px-2"
      >
        Company
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const vendor = row.original;
      return (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-primary">
              {vendor.companyName.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <Link
              href={`/vendors/${vendor.id}`}
              className="font-medium hover:underline"
            >
              {vendor.companyName}
            </Link>
            <p className="text-xs text-muted-foreground">{vendor.email}</p>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      const StatusIcon = statusIcons[status];
      return (
        <Badge variant="outline" className={statusColors[status]}>
          <StatusIcon className="mr-1 h-3 w-3" />
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'rating',
    header: 'Rating',
    cell: ({ row }) => {
      const rating = row.getValue('rating') as number;
      return (
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
          <span className="font-medium">{rating.toFixed(1)}</span>
        </div>
      );
    },
  },
  {
    accessorKey: 'totalTrips',
    header: 'Total Trips',
    cell: ({ row }) => {
      const vendor = row.original;
      return (
        <div className="flex items-center gap-1">
          <Truck className="h-4 w-4 text-muted-foreground" />
          <span>{vendor.totalTrips}</span>
          <span className="text-xs text-muted-foreground">
            ({vendor.completedTrips} completed)
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'onTimeRate',
    header: 'On-Time Rate',
    cell: ({ row }) => {
      const rate = row.getValue('onTimeRate') as number;
      return (
        <div className="w-24">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm">{rate}%</span>
          </div>
          <Progress
            value={rate}
            className={`h-2 ${rate >= 95 ? '[&>div]:bg-green-500' : rate >= 90 ? '[&>div]:bg-yellow-500' : '[&>div]:bg-red-500'}`}
          />
        </div>
      );
    },
  },
  {
    accessorKey: 'complianceScore',
    header: 'Compliance',
    cell: ({ row }) => {
      const score = row.getValue('complianceScore') as number;
      return (
        <Badge
          variant="outline"
          className={
            score >= 95 ? 'bg-green-100 text-green-800' :
            score >= 90 ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }
        >
          {score}%
        </Badge>
      );
    },
  },
  {
    id: 'actions',
    enableHiding: false,
    cell: ({ row }) => {
      const vendor = row.original;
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
            <DropdownMenuItem asChild>
              <Link href={`/vendors/${vendor.id}`}>
                <Eye className="mr-2 h-4 w-4" />
                View Details
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/vendors/${vendor.id}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Deactivate
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];

export function VendorTable() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data: mockVendors,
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
  });

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Vendors</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild>
              <Link href="/vendors/new">
                <Plus className="mr-2 h-4 w-4" />
                Add Vendor
              </Link>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search vendors..."
              value={(table.getColumn('companyName')?.getFilterValue() as string) ?? ''}
              onChange={(event) =>
                table.getColumn('companyName')?.setFilterValue(event.target.value)
              }
              className="pl-9"
            />
          </div>
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className="cursor-pointer hover:bg-muted/50"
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
                    No vendors found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="flex items-center justify-between space-x-2 py-4">
          <div className="text-sm text-muted-foreground">
            {table.getFilteredSelectedRowModel().rows.length} of{' '}
            {table.getFilteredRowModel().rows.length} row(s) selected.
          </div>
          <div className="flex items-center space-x-2">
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
  );
}
