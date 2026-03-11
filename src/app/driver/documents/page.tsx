'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MainLayout } from '@/components/layout/main-layout';
import { useAppStore } from '@/lib/store';
import { useRoleAccess } from '@/hooks/use-role-access';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  FileText,
  Upload,
  Download,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  FileCheck,
  FileX,
  Plus,
  Trash2,
  RefreshCcw,
} from 'lucide-react';
import type { DocStatus } from '@/types';

// Loading screen component
function LoadingScreen() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="space-y-4 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground">Loading documents...</p>
      </div>
    </div>
  );
}

// Document type definitions
interface Document {
  id: string;
  name: string;
  type: string;
  status: DocStatus;
  expiryDate?: string;
  uploadedAt: string;
  fileSize: string;
  fileUrl?: string;
  rejectionReason?: string;
}

// Mock documents data
const mockDocuments: Document[] = [
  {
    id: 'DOC-001',
    name: "Driver's License",
    type: 'license',
    status: 'VERIFIED',
    expiryDate: '2026-05-15',
    uploadedAt: '2023-05-15',
    fileSize: '2.4 MB',
  },
  {
    id: 'DOC-002',
    name: 'Medical Certificate',
    type: 'medical',
    status: 'VERIFIED',
    expiryDate: '2024-12-20',
    uploadedAt: '2024-01-10',
    fileSize: '1.8 MB',
  },
  {
    id: 'DOC-003',
    name: 'CDL Certificate',
    type: 'cdl',
    status: 'PENDING',
    uploadedAt: '2024-03-05',
    fileSize: '3.2 MB',
  },
  {
    id: 'DOC-004',
    name: 'Hazardous Materials Endorsement',
    type: 'hazmat',
    status: 'REJECTED',
    uploadedAt: '2024-02-28',
    fileSize: '1.5 MB',
    rejectionReason: 'Document is blurry and cannot be read. Please upload a clearer image.',
  },
  {
    id: 'DOC-005',
    name: 'Insurance Card',
    type: 'insurance',
    status: 'EXPIRED',
    expiryDate: '2024-02-01',
    uploadedAt: '2023-02-01',
    fileSize: '0.8 MB',
  },
  {
    id: 'DOC-006',
    name: 'TWIC Card',
    type: 'twic',
    status: 'VERIFIED',
    expiryDate: '2025-08-30',
    uploadedAt: '2023-08-30',
    fileSize: '1.2 MB',
  },
];

const statusConfig: Record<DocStatus, { label: string; color: string; bgColor: string; icon: React.ReactNode }> = {
  PENDING: { 
    label: 'Pending Review', 
    color: 'text-yellow-600', 
    bgColor: 'bg-yellow-100',
    icon: <Clock className="h-4 w-4" />
  },
  VERIFIED: { 
    label: 'Verified', 
    color: 'text-green-600', 
    bgColor: 'bg-green-100',
    icon: <CheckCircle className="h-4 w-4" />
  },
  REJECTED: { 
    label: 'Rejected', 
    color: 'text-red-600', 
    bgColor: 'bg-red-100',
    icon: <FileX className="h-4 w-4" />
  },
  EXPIRED: { 
    label: 'Expired', 
    color: 'text-red-700', 
    bgColor: 'bg-red-200',
    icon: <AlertTriangle className="h-4 w-4" />
  },
};

const documentTypes = [
  { id: 'license', name: "Driver's License", required: true },
  { id: 'medical', name: 'Medical Certificate', required: true },
  { id: 'cdl', name: 'CDL Certificate', required: true },
  { id: 'hazmat', name: 'Hazmat Endorsement', required: false },
  { id: 'insurance', name: 'Insurance Card', required: true },
  { id: 'twic', name: 'TWIC Card', required: false },
];

export default function DriverDocumentsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAppStore();
  const { userRole, isLoading, isHydrated } = useRoleAccess();
  const [documents, setDocuments] = useState<Document[]>(mockDocuments);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploadType, setUploadType] = useState<string>('');

  useEffect(() => {
    if (!isHydrated || isLoading) return;
    if (!isAuthenticated) {
      router.push('/login/driver');
      return;
    }
    if (userRole && userRole !== 'DRIVER') {
      router.push('/unauthorized');
      return;
    }
  }, [isHydrated, isLoading, isAuthenticated, userRole, router]);

  if (!isHydrated || isLoading) {
    return <LoadingScreen />;
  }

  if (!isAuthenticated || (userRole && userRole !== 'DRIVER')) {
    return null;
  }

  // Calculate stats
  const verifiedCount = documents.filter(d => d.status === 'VERIFIED').length;
  const pendingCount = documents.filter(d => d.status === 'PENDING').length;
  const rejectedCount = documents.filter(d => d.status === 'REJECTED').length;
  const expiredCount = documents.filter(d => d.status === 'EXPIRED').length;
  const expiringCount = documents.filter(d => {
    if (!d.expiryDate || d.status !== 'VERIFIED') return false;
    const expiry = new Date(d.expiryDate);
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    return expiry <= thirtyDaysFromNow;
  }).length;

  const handleUpload = (type: string) => {
    setUploadType(type);
    setShowUploadDialog(true);
  };

  const handleView = (doc: Document) => {
    setSelectedDocument(doc);
  };

  const handleDelete = (docId: string) => {
    setDocuments(prev => prev.filter(d => d.id !== docId));
  };

  // Check which document types are missing
  const uploadedTypes = documents.map(d => d.type);
  const missingDocuments = documentTypes.filter(dt => !uploadedTypes.includes(dt.id) || 
    documents.find(d => d.type === dt.id && (d.status === 'EXPIRED' || d.status === 'REJECTED')));

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">My Documents</h1>
            <p className="text-muted-foreground">
              Manage your driver documents and certifications
            </p>
          </div>
          <Button onClick={() => handleUpload('')}>
            <Upload className="mr-2 h-4 w-4" />
            Upload Document
          </Button>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-full">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Verified</p>
                  <p className="text-xl font-bold text-green-600">{verifiedCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-500/10 rounded-full">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-xl font-bold text-yellow-600">{pendingCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-full">
                  <FileX className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Rejected</p>
                  <p className="text-xl font-bold text-red-600">{rejectedCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-full">
                  <AlertTriangle className="h-5 w-5 text-red-700" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Expired</p>
                  <p className="text-xl font-bold text-red-700">{expiredCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-500/10 rounded-full">
                  <Calendar className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Expiring Soon</p>
                  <p className="text-xl font-bold text-orange-600">{expiringCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Required Documents Alert */}
        {missingDocuments.length > 0 && (
          <Card className="border-yellow-500/50 bg-yellow-500/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-yellow-600">Missing Required Documents</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    The following documents are required but missing or need attention:
                  </p>
                  <ul className="mt-2 space-y-1">
                    {missingDocuments.map(doc => (
                      <li key={doc.id} className="text-sm flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-yellow-500"></span>
                        {doc.name} {doc.required && <span className="text-red-500">(Required)</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Documents Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <Card key={doc.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${statusConfig[doc.status].bgColor}`}>
                      <FileText className={`h-6 w-6 ${statusConfig[doc.status].color}`} />
                    </div>
                    <div>
                      <h3 className="font-semibold">{doc.name}</h3>
                      <p className="text-sm text-muted-foreground">{doc.fileSize}</p>
                    </div>
                  </div>
                  <Badge className={`${statusConfig[doc.status].bgColor} ${statusConfig[doc.status].color}`}>
                    {statusConfig[doc.status].icon}
                    <span className="ml-1">{statusConfig[doc.status].label}</span>
                  </Badge>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Uploaded: {new Date(doc.uploadedAt).toLocaleDateString()}</span>
                  </div>
                  {doc.expiryDate && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      <span className={doc.status === 'EXPIRED' ? 'text-red-600 font-medium' : ''}>
                        Expires: {new Date(doc.expiryDate).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>

                {doc.status === 'REJECTED' && doc.rejectionReason && (
                  <div className="mt-3 p-2 bg-red-500/10 rounded-md">
                    <p className="text-sm text-red-600">
                      <strong>Reason:</strong> {doc.rejectionReason}
                    </p>
                  </div>
                )}

                <div className="mt-4 flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                    onClick={() => handleView(doc)}
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="flex-1"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download
                  </Button>
                </div>

                {(doc.status === 'EXPIRED' || doc.status === 'REJECTED') && (
                  <Button 
                    variant="default" 
                    size="sm" 
                    className="w-full mt-2"
                    onClick={() => handleUpload(doc.type)}
                  >
                    <RefreshCcw className="mr-2 h-4 w-4" />
                    Renew Document
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}

          {/* Add Document Card */}
          <Card className="border-dashed border-2 border-muted-foreground/25 hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => setShowUploadDialog(true)}
          >
            <CardContent className="p-6 flex flex-col items-center justify-center min-h-[200px]">
              <div className="p-3 bg-muted rounded-full mb-3">
                <Plus className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="font-medium">Add New Document</h3>
              <p className="text-sm text-muted-foreground mt-1">
                Upload a new document
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Upload Dialog */}
        <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Document</DialogTitle>
              <DialogDescription>
                Upload a new document or renew an existing one. Make sure the document is clear and readable.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer">
                <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
                <p className="text-sm text-muted-foreground mb-2">
                  Drag and drop your file here, or click to browse
                </p>
                <p className="text-xs text-muted-foreground">
                  Supports PDF, JPG, PNG (Max 10MB)
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowUploadDialog(false)}>
                Cancel
              </Button>
              <Button onClick={() => setShowUploadDialog(false)}>
                Upload Document
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* View Document Dialog */}
        <Dialog open={!!selectedDocument} onOpenChange={() => setSelectedDocument(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedDocument?.name}</DialogTitle>
              <DialogDescription>
                Document details and preview
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="bg-muted rounded-lg p-20 text-center">
                <FileText className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                <p className="text-muted-foreground">Document preview would appear here</p>
              </div>
              {selectedDocument && (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Badge className={`${statusConfig[selectedDocument.status].bgColor} ${statusConfig[selectedDocument.status].color} mt-1`}>
                      {statusConfig[selectedDocument.status].label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">File Size</p>
                    <p className="font-medium">{selectedDocument.fileSize}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Uploaded</p>
                    <p className="font-medium">{new Date(selectedDocument.uploadedAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Expires</p>
                    <p className="font-medium">
                      {selectedDocument.expiryDate 
                        ? new Date(selectedDocument.expiryDate).toLocaleDateString()
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" className="w-full sm:w-auto" onClick={() => setSelectedDocument(null)}>
                Close
              </Button>
              <Button variant="outline" className="w-full sm:w-auto">
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button variant="destructive" className="w-full sm:w-auto" onClick={() => {
                if (selectedDocument) handleDelete(selectedDocument.id);
                setSelectedDocument(null);
              }}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
