'use client';

import { useState } from 'react';
import { 
  Camera, 
  MapPin, 
  Calendar, 
  FileText, 
  Download,
  Trash2,
  Eye,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader, Button, Badge, LoadingSpinner } from '@/components/ui';
import { useOrders, usePhotoStats } from '@/hooks/use-queries';
import { formatDate, formatFileSize } from '@/lib/utils';

export default function PhotosPage() {
  const [selectedOrderId, setSelectedOrderId] = useState<number | undefined>();
  
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: photoStats, isLoading: statsLoading } = usePhotoStats();

  const ordersWithPhotos = orders?.filter(order => order.photos && order.photos.length > 0) || [];
  const filteredOrders = selectedOrderId 
    ? ordersWithPhotos.filter(order => order.id === selectedOrderId)
    : ordersWithPhotos;

  if (ordersLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Photo Evidence</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage and view photo evidence for completed orders
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Camera className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Total Photos
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {statsLoading ? '...' : photoStats?.totalPhotos || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <MapPin className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Photos with GPS
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {statsLoading ? '...' : photoStats?.photosWithGps || 0}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Avg File Size
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {statsLoading ? '...' : formatFileSize(photoStats?.averageFileSize || 0)}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Calendar className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Orders with Photos
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {ordersWithPhotos.length}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Filter by Order</h2>
            <div className="flex items-center space-x-2">
              <Filter className="h-4 w-4 text-gray-400" />
              <select
                value={selectedOrderId || ''}
                onChange={(e) => setSelectedOrderId(e.target.value ? parseInt(e.target.value) : undefined)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
              >
                <option value="">All Orders</option>
                {ordersWithPhotos.map((order) => (
                  <option key={order.id} value={order.id}>
                    Order #{order.id} - {order.client} ({order.photos?.length || 0} photos)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Photos List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              Photo Evidence ({filteredOrders.reduce((total, order) => total + (order.photos?.length || 0), 0)})
            </h2>
          </div>
        </CardHeader>
        <CardContent>
          {filteredOrders.length > 0 ? (
            <div className="space-y-6">
              {filteredOrders.map((order) => (
                <div key={order.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        Order #{order.id} - {order.client}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {order.location} • {order.photos?.length || 0} photos
                      </p>
                    </div>
                    <Badge variant="success">
                      {order.status}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {order.photos?.map((photo) => (
                      <div key={photo.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-lg mb-3 flex items-center justify-center">
                          <Camera className="h-8 w-8 text-gray-400" />
                        </div>
                        
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {photo.originalName}
                          </h4>
                          
                          <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                            <div className="flex items-center space-x-1">
                              <FileText className="h-3 w-3" />
                              <span>{formatFileSize(photo.size)}</span>
                            </div>
                            
                            <div className="flex items-center space-x-1">
                              <Calendar className="h-3 w-3" />
                              <span>{formatDate(photo.createdAt)}</span>
                            </div>
                            
                            {photo.latitude && photo.longitude && (
                              <div className="flex items-center space-x-1">
                                <MapPin className="h-3 w-3" />
                                <span>GPS Location</span>
                              </div>
                            )}
                          </div>
                          
                          {photo.description && (
                            <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                              {photo.description}
                            </p>
                          )}
                        </div>
                        
                        <div className="mt-3 flex space-x-2">
                          <Button variant="ghost" size="sm" className="flex-1">
                            <Eye className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button variant="ghost" size="sm" className="flex-1">
                            <Download className="h-3 w-3 mr-1" />
                            Download
                          </Button>
                          <Button variant="danger" size="sm">
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Camera className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No photos found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {selectedOrderId 
                  ? 'This order has no photo evidence.'
                  : 'No photo evidence has been uploaded yet.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
