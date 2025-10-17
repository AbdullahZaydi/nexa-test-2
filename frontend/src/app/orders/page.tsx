'use client';

import { useState } from 'react';
import Link from 'next/link';
import { 
  Plus, 
  Search, 
  Filter,
  Eye,
  UserPlus,
  Camera,
  XCircle,
  Package
} from 'lucide-react';
import { Card, CardContent, CardHeader, Button, Badge } from '@/components/ui';
import { useOrders, useAssignOrder, useCancelOrder } from '@/hooks/use-queries';
import { OrderStatus, ServiceType } from '@/types';
import { formatRelativeTime, getServiceTypeIcon } from '@/lib/utils';

export default function OrdersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | undefined>();
  const [selectedServiceType, setSelectedServiceType] = useState<ServiceType | undefined>();

  const { data: orders, isLoading } = useOrders(selectedStatus);
  const assignOrderMutation = useAssignOrder();
  const cancelOrderMutation = useCancelOrder();

  const filteredOrders = orders?.filter(order => {
    const matchesSearch = order.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesServiceType = !selectedServiceType || order.serviceType === selectedServiceType;
    return matchesSearch && matchesServiceType;
  }) || [];

  const handleAssignOrder = (orderId: number) => {
    assignOrderMutation.mutate({ id: orderId });
  };

  const handleCancelOrder = (orderId: number) => {
    cancelOrderMutation.mutate(orderId);
  };

  const statusOptions = [
    { value: undefined, label: 'All Status' },
    { value: OrderStatus.PENDING, label: 'Pending' },
    { value: OrderStatus.ASSIGNED, label: 'Assigned' },
    { value: OrderStatus.IN_PROGRESS, label: 'In Progress' },
    { value: OrderStatus.COMPLETED, label: 'Completed' },
    { value: OrderStatus.CANCELLED, label: 'Cancelled' },
  ];

  const serviceTypeOptions = [
    { value: undefined, label: 'All Services' },
    { value: ServiceType.CLEANING, label: 'Cleaning' },
    { value: ServiceType.MAINTENANCE, label: 'Maintenance' },
    { value: ServiceType.REPAIR, label: 'Repair' },
    { value: ServiceType.INSTALLATION, label: 'Installation' },
    { value: ServiceType.INSPECTION, label: 'Inspection' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage and track all orders
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link href="/orders/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Order
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* Status Filter */}
            <select
              value={selectedStatus || ''}
              onChange={(e) => setSelectedStatus(e.target.value as OrderStatus || undefined)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
            >
              {statusOptions.map((option) => (
                <option key={option.value || 'all'} value={option.value || ''}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Service Type Filter */}
            <select
              value={selectedServiceType || ''}
              onChange={(e) => setSelectedServiceType(e.target.value as ServiceType || undefined)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-800 dark:text-white"
            >
              {serviceTypeOptions.map((option) => (
                <option key={option.value || 'all'} value={option.value || ''}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Clear Filters */}
            <Button
              variant="secondary"
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus(undefined);
                setSelectedServiceType(undefined);
              }}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Orders List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              Orders ({filteredOrders.length})
            </h2>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : filteredOrders.length > 0 ? (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="text-3xl">{getServiceTypeIcon(order.serviceType)}</div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {order.client}
                          </h3>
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
                        <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                          {order.location}
                        </p>
                        {order.description && (
                          <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">
                            {order.description}
                          </p>
                        )}
                        <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                          <span>Created {formatRelativeTime(order.createdAt)}</span>
                          {order.estimatedDuration && (
                            <span>• {order.estimatedDuration} min</span>
                          )}
                          {order.photos && order.photos.length > 0 && (
                            <span>• {order.photos.length} photos</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {order.assignedMaster && (
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          <div className="font-medium">{order.assignedMaster.name}</div>
                          <div className="text-xs">⭐ {order.assignedMaster.rating}</div>
                        </div>
                      )}
                      
                      <div className="flex space-x-2">
                        <Link href={`/orders/${order.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </Link>
                        
                        {order.status === OrderStatus.PENDING && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleAssignOrder(order.id)}
                            disabled={assignOrderMutation.isPending}
                          >
                            <UserPlus className="h-4 w-4" />
                          </Button>
                        )}
                        
                        {order.status === OrderStatus.ASSIGNED && (
                          <Link href={`/orders/${order.id}`}>
                            <Button variant="secondary" size="sm">
                              <Camera className="h-4 w-4" />
                            </Button>
                          </Link>
                        )}
                        
                        {(order.status === OrderStatus.PENDING || order.status === OrderStatus.ASSIGNED) && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancelOrderMutation.isPending}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No orders found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {searchTerm || selectedStatus || selectedServiceType
                  ? 'Try adjusting your search criteria.'
                  : 'Get started by creating a new order.'}
              </p>
              {!searchTerm && !selectedStatus && !selectedServiceType && (
                <div className="mt-6">
                  <Link href="/orders/new">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      New Order
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
