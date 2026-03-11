'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getShipmentStatusConfig, formatDate } from '@/lib/helpers';
import {
  ArrowUpDown,
  ChevronDown,
  MoreHorizontal,
  Search,
  Filter,
  Download,
  Copy,
  MapPin,
  Package,
  Eye,
  Edit,
  Trash2,
  Plus,
} from 'lucide-react';
import { toast } from 'sonner';

interface Shipment {
  id: string;
  tenantId: string;
  shipmentNumber: string;
  status: string;
  priority: string;
  description?: string;
  totalWeight?: number;
  originCity?: string;
  destinationCity?: string;
  pickupDate?: string;
  deliveryDate?: string;
  createdAt: string;
  updatedAt: string;
  currency: string;
  hazardous: boolean;
  insuranceRequired: boolean;
}

const priorityColors: Record<string, string> = {
  LOW: 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300',
  NORMAL: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  HIGH: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
  URGENT: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
};

// Actions cell component to properly use hooks
function ShipmentActionsCell({ 
  shipment, 
  onDelete 
}: { 
  shipment: Shipment; 
  onDelete?: (id: string) => void;
}) {
  const router = useRouter();

  const handleCopyId = () => {
    navigator.clipboard.writeText(shipment.id);
    toast.success('Shipment ID copied to clipboard');
  };

  const handleCreateTrip = () => {
    // Navigate to trips page with shipment ID pre-selected
    router.push(`/trips?create=true&shipmentId=${shipment.id}`);
  };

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
        <DropdownMenuItem onClick={handleCopyId}>
          <Copy className="mr-2 h-4 w-4" />
          Copy ID
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={`/shipments/${shipment.id}`}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href={`/shipments/${shipment.id}/edit`}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleCreateTrip}>
          <Plus className="mr-2 h-4 w-4" />
          Create Trip
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          className="text-destructive"
          onClick={() => onDelete?.(shipment.id)}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const columns: ColumnDef<Shipment>[] = [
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
    accessorKey: 'shipmentNumber',
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        className="h-8 px-2"
      >
        Shipment #
        <ArrowUpDown className="ml-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => (
      <Link
        href={`/shipments/${row.original.id}`}
        className="font-medium text-primary hover:underline"
      >
        {row.getValue('shipmentNumber')}
      </Link>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as string;
      const config = getShipmentStatusConfig(status);
      return (
        <Badge
          variant="outline"
          className={
            config.color === 'success' ? 'bg-green-100 text-green-800 border-green-200' :
            config.color === 'primary' ? 'bg-blue-100 text-blue-800 border-blue-200' :
            config.color === 'warning' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' :
            config.color === 'destructive' ? 'bg-red-100 text-red-800 border-red-200' :
            'bg-gray-100 text-gray-800 border-gray-200'
          }
        >
          {config.label}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'priority',
    header: 'Priority',
    cell: ({ row }) => (
      <Badge variant="outline" className={priorityColors[row.getValue('priority')]}>
        {row.getValue('priority')}
      </Badge>
    ),
  },
  {
    id: 'route',
    header: 'Route',
    cell: ({ row }) => {
      const shipment = row.original;
      return (
        <div className="flex items-center gap-1 text-sm">
          <MapPin className="h-3 w-3 text-muted-foreground" />
          <span className="truncate max-w-24">{shipment.originCity || 'Origin'}</span>
          <span className="text-muted-foreground">→</span>
          <span className="truncate max-w-24">{shipment.destinationCity || 'Destination'}</span>
        </div>
      );
    },
  },
  {
    accessorKey: 'pickupDate',
    header: 'Pickup Date',
    cell: ({ row }) => {
      const date = row.getValue('pickupDate') as string;
      return date ? formatDate(new Date(date), 'MMM dd') : '-';
    },
  },
  {
    accessorKey: 'deliveryDate',
    header: 'Delivery Date',
    cell: ({ row }) => {
      const date = row.getValue('deliveryDate') as string;
      return date ? formatDate(new Date(date), 'MMM dd') : '-';
    },
  },
  {
    accessorKey: 'totalWeight',
    header: 'Weight',
    cell: ({ row }) => {
      const weight = row.getValue('totalWeight') as number;
      return weight ? `${weight} kg` : '-';
    },
  },
  {
    id: 'actions',
    enableHiding: false,
    cell: ({ row, table }) => (
      <ShipmentActionsCell 
        shipment={row.original} 
        // @ts-expect-error - custom table meta
        onDelete={table.options.meta?.onDelete}
      />
    ),
  },
];

export function ShipmentTable() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [data, setData] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShipments = async () => {
      try {
        const response = await fetch('/api/shipments', {
          credentials: 'include', // Important: Include cookies in the request
        });
        if (response.ok) {
          const result = await response.json();
          // Handle both { data: [...] } and { data: { data: [...], pagination: {...} } } formats
          const shipmentData = result.data?.data || result.data || [];
          setData(Array.isArray(shipmentData) ? shipmentData : []);
        }
      } catch (error) {
        console.error('Failed to fetch shipments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchShipments();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/shipments/${id}`, {
        method: 'DELETE',
        credentials: 'include', // Important: Include cookies in the request
      });

      if (response.ok) {
        setData(prev => prev.filter(s => s.id !== id));
        toast.success('Shipment deleted');
      } else {
        throw new Error('Failed to delete');
      }
    } catch {
      toast.error('Failed to delete shipment');
    }
  };

  // Filter data by status
  const filteredData = statusFilter === 'all' 
    ? data 
    : data.filter(s => s.status === statusFilter);

  const table = useReactTable({
    data: filteredData,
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
    meta: {
      onDelete: handleDelete,
    },
  });

  if (loading) {
    return (
      <Card>
        <CardContent className="h-64 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Shipments ({data.length})</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex flex-col gap-4 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-2">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search shipments..."
                value={(table.getColumn('shipmentNumber')?.getFilterValue() as string) ?? ''}
                onChange={(event) =>
                  table.getColumn('shipmentNumber')?.setFilterValue(event.target.value)
                }
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                <SelectItem value="IN_TRANSIT">In Transit</SelectItem>
                <SelectItem value="DELIVERED">Delivered</SelectItem>
                <SelectItem value="EXCEPTION">Exception</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => {
              const selectedRows = table.getFilteredSelectedRowModel().rows;
              if (selectedRows.length > 0) {
                const csv = [
                  ['Shipment #', 'Status', 'Priority'].join(','),
                  ...selectedRows.map(row => [
                    row.original.shipmentNumber,
                    row.original.status,
                    row.original.priority
                  ].join(','))
                ].join('\n');
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'selected-shipments.csv';
                a.click();
                URL.revokeObjectURL(url);
              }
            }}>
              <Download className="mr-2 h-4 w-4" />
              Export Selected
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {table
                  .getAllColumns()
                  .filter((column) => column.getCanHide())
                  .map((column) => {
                    return (
                      <DropdownMenuItem
                        key={column.id}
                        className="capitalize"
                        onClick={() => column.toggleVisibility(!column.getIsVisible())}
                      >
                        <Checkbox
                          checked={column.getIsVisible()}
                          className="mr-2 h-4 w-4"
                        />
                        {column.id}
                      </DropdownMenuItem>
                    );
                  })}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Table */}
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
                    No shipments found. Create your first shipment to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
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
