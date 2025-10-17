'use client';

import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Package, 
  Users, 
  Camera, 
  CheckCircle,
  Clock,
  Star,
  MapPin
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui';
import { useOrderStats, useMasterStats, usePhotoStats, useOrders } from '@/hooks/use-queries';
import { OrderStatus, ServiceType } from '@/types';

export default function AnalyticsPage() {
  const { data: orderStats, isLoading: orderStatsLoading } = useOrderStats();
  const { data: masterStats, isLoading: masterStatsLoading } = useMasterStats();
  const { data: photoStats, isLoading: photoStatsLoading } = usePhotoStats();
  const { data: orders, isLoading: ordersLoading } = useOrders();

  const isLoading = orderStatsLoading || masterStatsLoading || photoStatsLoading || ordersLoading;

  // Calculate completion rate
  const completionRate = orderStats ? 
    ((orderStats.completed / orderStats.total) * 100).toFixed(1) : '0.0';

  // Calculate average orders per master
  const avgOrdersPerMaster = masterStats ? 
    (masterStats.totalOrders / masterStats.total).toFixed(1) : '0.0';

  // Service type distribution
  const serviceTypeDistribution = orders?.reduce((acc, order) => {
    acc[order.serviceType] = (acc[order.serviceType] || 0) + 1;
    return acc;
  }, {} as Record<ServiceType, number>) || {};

  // Priority distribution
  const priorityDistribution = orders?.reduce((acc, order) => {
    const priority = order.priority || 'medium';
    acc[priority] = (acc[priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>) || {};

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Performance metrics and business insights
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Completion Rate
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {completionRate}%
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
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Avg Orders/Master
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {avgOrdersPerMaster}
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
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Avg Master Rating
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {masterStats?.averageRating?.toFixed(1) || '0.0'}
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
                <Camera className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Photo Evidence Rate
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {orderStats ? 
                      ((photoStats?.totalPhotos || 0) / orderStats.completed * 100).toFixed(1) : '0.0'}%
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Distribution */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Order Status Distribution</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {orderStats && Object.entries({
                pending: orderStats.pending,
                assigned: orderStats.assigned,
                completed: orderStats.completed,
                cancelled: orderStats.cancelled,
              }).map(([status, count]) => {
                const percentage = orderStats.total > 0 ? (count / orderStats.total) * 100 : 0;
                return (
                  <div key={status} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                        {status}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {count as number} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          status === 'completed' ? 'bg-green-500' :
                          status === 'pending' ? 'bg-yellow-500' :
                          status === 'assigned' ? 'bg-blue-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Service Type Distribution */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Service Type Distribution</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(serviceTypeDistribution).map(([serviceType, count]) => {
                const total = Object.values(serviceTypeDistribution).reduce((a, b) => (a as number) + (b as number), 0) as number;
                const percentage = total > 0 ? ((count as number) / total) * 100 : 0;
                const icons = {
                  cleaning: '🧹',
                  maintenance: '🔧',
                  repair: '⚙️',
                  installation: '📦',
                  inspection: '🔍',
                };
                return (
                  <div key={serviceType} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="text-lg">{icons[serviceType as ServiceType]}</span>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                          {serviceType}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {count as number} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="h-2 rounded-full bg-blue-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Distribution */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Priority Distribution</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(priorityDistribution).map(([priority, count]) => {
                const total = Object.values(priorityDistribution).reduce((a, b) => (a as number) + (b as number), 0) as number;
                const percentage = total > 0 ? ((count as number) / total) * 100 : 0;
                const colors = {
                  low: 'text-green-600',
                  medium: 'text-yellow-600',
                  high: 'text-red-600',
                };
                return (
                  <div key={priority} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium capitalize ${colors[priority as keyof typeof colors]}`}>
                        {priority}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {count as number} ({percentage.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          priority === 'high' ? 'bg-red-500' :
                          priority === 'medium' ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Photo Statistics */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Photo Evidence Statistics</h2>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Total Photos
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {photoStats?.totalPhotos || 0}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Photos with GPS
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {photoStats?.photosWithGps || 0}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Average File Size
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {photoStats ? (photoStats.averageFileSize / 1024 / 1024).toFixed(2) + ' MB' : '0 MB'}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  GPS Coverage
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {photoStats ? 
                    ((photoStats.photosWithGps / photoStats.totalPhotos) * 100).toFixed(1) : '0.0'}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Master Performance */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">Master Performance Overview</h2>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {masterStats?.total || 0}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Total Masters</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {masterStats?.active || 0}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Active Masters</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {masterStats?.averageRating?.toFixed(1) || '0.0'}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Average Rating</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {masterStats?.completedOrders || 0}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">Completed Orders</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
