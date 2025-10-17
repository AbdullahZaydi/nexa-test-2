'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ArrowLeft,
  UserPlus,
  Camera,
  CheckCircle,
  XCircle,
  MapPin,
  Clock,
  User,
  Star,
  Phone,
  Mail,
  Calendar,
  FileText,
  Upload,
  X
} from 'lucide-react';
import { Card, CardContent, CardHeader, Button, Badge, Alert, LoadingSpinner } from '@/components/ui';
import { useOrder, useAssignOrder, useCloseOrder, useCancelOrder, useUploadPhoto, useOrderPhotos } from '@/hooks/use-queries';
import { OrderStatus, ServiceType, CloseOrderForm } from '@/types';
import { formatDate, formatRelativeTime, getStatusColor, getServiceTypeIcon, formatFileSize } from '@/lib/utils';

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = parseInt(params.id as string);
  
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [completionNotes, setCompletionNotes] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoDescription, setPhotoDescription] = useState('');
  const [photoLocation, setPhotoLocation] = useState({ latitude: '', longitude: '' });

  const { data: order, isLoading: orderLoading } = useOrder(orderId);
  const { data: photos, isLoading: photosLoading } = useOrderPhotos(orderId);
  const assignOrderMutation = useAssignOrder();
  const closeOrderMutation = useCloseOrder();
  const cancelOrderMutation = useCancelOrder();
  const uploadPhotoMutation = useUploadPhoto();

  const handleAssignOrder = () => {
    assignOrderMutation.mutate({ id: orderId });
    setShowAssignModal(false);
  };

  const handleCloseOrder = () => {
    const closeData: CloseOrderForm = {
      completionNotes: completionNotes || undefined,
    };
    closeOrderMutation.mutate({ id: orderId, closeData });
    setShowCloseModal(false);
    setCompletionNotes('');
  };

  const handleCancelOrder = () => {
    cancelOrderMutation.mutate(orderId);
  };

  const handlePhotoUpload = () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('photo', selectedFile);
    if (photoDescription) formData.append('description', photoDescription);
    if (photoLocation.latitude) formData.append('latitude', photoLocation.latitude);
    if (photoLocation.longitude) formData.append('longitude', photoLocation.longitude);

    uploadPhotoMutation.mutate({ id: orderId, formData });
    setShowPhotoUpload(false);
    setSelectedFile(null);
    setPhotoDescription('');
    setPhotoLocation({ latitude: '', longitude: '' });
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setPhotoLocation({
            latitude: position.coords.latitude.toString(),
            longitude: position.coords.longitude.toString(),
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  if (orderLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <XCircle className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">Order not found</h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              The order you&apos;re looking for doesn&apos;t exist.
            </p>
        <div className="mt-6">
          <Link href="/orders">
            <Button>Back to Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/orders">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Order #{order.id}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Created {formatDate(order.createdAt)}
            </p>
          </div>
        </div>
        
        <div className="flex space-x-2">
          {order.status === OrderStatus.PENDING && (
            <Button onClick={() => setShowAssignModal(true)}>
              <UserPlus className="h-4 w-4 mr-2" />
              Assign Master
            </Button>
          )}
          
          {order.status === OrderStatus.ASSIGNED && (
            <>
              <Button onClick={() => setShowPhotoUpload(true)}>
                <Camera className="h-4 w-4 mr-2" />
                Upload Photo
              </Button>
              <Button onClick={() => setShowCloseModal(true)}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Complete Order
              </Button>
            </>
          )}
          
          {(order.status === OrderStatus.PENDING || order.status === OrderStatus.ASSIGNED) && (
            <Button variant="danger" onClick={handleCancelOrder}>
              <XCircle className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Details */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <div className="text-3xl">{getServiceTypeIcon(order.serviceType)}</div>
                <div>
                  <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                    {order.client}
                  </h2>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant={order.status === OrderStatus.COMPLETED ? 'success' : 
                                   order.status === OrderStatus.CANCELLED ? 'danger' :
                                   order.status === OrderStatus.PENDING ? 'warning' : 'info'}>
                      {order.status}
                    </Badge>
                    {order.priority && (
                      <Badge variant={order.priority === 'high' ? 'danger' : 'warning'}>
                        {order.priority}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3">
                  <MapPin className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Location</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{order.location}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Duration</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {order.estimatedDuration ? `${order.estimatedDuration} minutes` : 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>
              
              {order.description && (
                <div className="flex items-start space-x-3">
                  <FileText className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Description</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{order.description}</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Assigned Master */}
          {order.assignedMaster && (
            <Card>
              <CardHeader>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Assigned Master</h3>
              </CardHeader>
              <CardContent>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-gray-500" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                      {order.assignedMaster.name}
                    </h4>
                    <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4" />
                        <span>{order.assignedMaster.rating}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Phone className="h-4 w-4" />
                        <span>{order.assignedMaster.phone}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Mail className="h-4 w-4" />
                        <span>{order.assignedMaster.email}</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {order.assignedMaster.completedOrders} completed orders
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Photo Evidence */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">Photo Evidence</h3>
                {order.status === OrderStatus.ASSIGNED && (
                  <Button size="sm" onClick={() => setShowPhotoUpload(true)}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Photo
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {photosLoading ? (
                <LoadingSpinner />
              ) : photos && photos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {photos.map((photo) => (
                    <div key={photo.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg mb-3 flex items-center justify-center">
                        <Camera className="h-8 w-8 text-gray-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {photo.originalName}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {formatFileSize(photo.size)}
                        </p>
                        {photo.description && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {photo.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          {formatDate(photo.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Camera className="mx-auto h-12 w-12 text-gray-400" />
                  <h4 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No photos uploaded</h4>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Upload photos to provide evidence of completed work.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Order Timeline */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">Order Timeline</h3>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Order Created</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>
                
                {order.assignedMaster && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Master Assigned</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {order.assignedMaster.name}
                      </p>
                    </div>
                  </div>
                )}
                
                {order.status === OrderStatus.COMPLETED && order.completedAt && (
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Order Completed</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(order.completedAt)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modals */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Assign Master
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              This will automatically assign the best available master based on location, rating, and workload.
            </p>
            <div className="flex space-x-3">
              <Button onClick={handleAssignOrder} disabled={assignOrderMutation.isPending}>
                {assignOrderMutation.isPending ? <LoadingSpinner size="sm" /> : 'Assign Master'}
              </Button>
              <Button variant="secondary" onClick={() => setShowAssignModal(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {showCloseModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Complete Order
            </h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Completion Notes (Optional)
              </label>
              <textarea
                value={completionNotes}
                onChange={(e) => setCompletionNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                placeholder="Add any notes about the completed work..."
              />
            </div>
            <div className="flex space-x-3">
              <Button onClick={handleCloseOrder} disabled={closeOrderMutation.isPending}>
                {closeOrderMutation.isPending ? <LoadingSpinner size="sm" /> : 'Complete Order'}
              </Button>
              <Button variant="secondary" onClick={() => setShowCloseModal(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {showPhotoUpload && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Upload Photo Evidence
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Select Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={photoDescription}
                  onChange={(e) => setPhotoDescription(e.target.value)}
                  placeholder="Describe the photo..."
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Location (Optional)
                </label>
                <div className="flex space-x-2">
                  <input
                    type="number"
                    step="any"
                    value={photoLocation.latitude}
                    onChange={(e) => setPhotoLocation(prev => ({ ...prev, latitude: e.target.value }))}
                    placeholder="Latitude"
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <input
                    type="number"
                    step="any"
                    value={photoLocation.longitude}
                    onChange={(e) => setPhotoLocation(prev => ({ ...prev, longitude: e.target.value }))}
                    placeholder="Longitude"
                    className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                  <Button variant="secondary" onClick={getCurrentLocation}>
                    📍
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <Button onClick={handlePhotoUpload} disabled={!selectedFile || uploadPhotoMutation.isPending}>
                {uploadPhotoMutation.isPending ? <LoadingSpinner size="sm" /> : 'Upload Photo'}
              </Button>
              <Button variant="secondary" onClick={() => setShowPhotoUpload(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
