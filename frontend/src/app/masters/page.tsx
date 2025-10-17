'use client';

import { useState } from 'react';
import { 
  Users, 
  Star, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle, 
  XCircle,
  RefreshCw,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardHeader, Button, Badge, LoadingSpinner } from '@/components/ui';
import { useMasters, useMasterStats, useSeedMasters } from '@/hooks/use-queries';
import { formatDate, formatRelativeTime } from '@/lib/utils';

export default function MastersPage() {
  const [showInactive, setShowInactive] = useState(false);
  
  const { data: masters, isLoading } = useMasters();
  const { data: masterStats, isLoading: statsLoading } = useMasterStats();
  const seedMastersMutation = useSeedMasters();

  const filteredMasters = masters?.filter(master => 
    showInactive ? true : master.isActive
  ) || [];

  const handleSeedMasters = () => {
    seedMastersMutation.mutate();
  };

  if (isLoading) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Masters</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage service masters and their performance
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <Button
            onClick={handleSeedMasters}
            disabled={seedMastersMutation.isPending}
            variant="secondary"
          >
            {seedMastersMutation.isPending ? (
              <LoadingSpinner size="sm" className="mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Seed Masters
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Master
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Total Masters
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {statsLoading ? '...' : masterStats?.total || 0}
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
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Active Masters
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {statsLoading ? '...' : masterStats?.active || 0}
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
                    Average Rating
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {statsLoading ? '...' : masterStats?.averageRating?.toFixed(1) || '0.0'}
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
                <CheckCircle className="h-8 w-8 text-purple-600" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                    Completed Orders
                  </dt>
                  <dd className="text-lg font-medium text-gray-900 dark:text-white">
                    {statsLoading ? '...' : masterStats?.completedOrders || 0}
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
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">Master Status</h2>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">Show inactive</span>
              <button
                onClick={() => setShowInactive(!showInactive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  showInactive ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    showInactive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Masters List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900 dark:text-white">
              Masters ({filteredMasters.length})
            </h2>
          </div>
        </CardHeader>
        <CardContent>
          {filteredMasters.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMasters.map((master) => (
                <div key={master.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full flex items-center justify-center">
                        <Users className="h-6 w-6 text-gray-500" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {master.name}
                          </h3>
                          <Badge variant={master.isActive ? 'success' : 'danger'}>
                            {master.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        
                        <div className="mt-2 space-y-1">
                          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                            <Star className="h-4 w-4" />
                            <span>{master.rating} rating</span>
                          </div>
                          
                          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                            <Phone className="h-4 w-4" />
                            <span>{master.phone}</span>
                          </div>
                          
                          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                            <Mail className="h-4 w-4" />
                            <span className="truncate">{master.email}</span>
                          </div>
                          
                          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                            <MapPin className="h-4 w-4" />
                            <span className="truncate">{master.location}</span>
                          </div>
                        </div>
                        
                        <div className="mt-3 flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                          <span>{master.totalOrders} total orders</span>
                          <span>{master.completedOrders} completed</span>
                        </div>
                        
                        {master.skills && master.skills.length > 0 && (
                          <div className="mt-3">
                            <div className="flex flex-wrap gap-1">
                              {master.skills.slice(0, 3).map((skill, index) => (
                                <Badge key={index} variant="info" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                              {master.skills.length > 3 && (
                                <Badge variant="info" className="text-xs">
                                  +{master.skills.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-600">
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                      <span>Joined {formatRelativeTime(master.createdAt)}</span>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          View Details
                        </Button>
                        {master.isActive ? (
                          <Button variant="danger" size="sm">
                            <XCircle className="h-3 w-3 mr-1" />
                            Deactivate
                          </Button>
                        ) : (
                          <Button variant="secondary" size="sm">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Activate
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
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No masters found</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {showInactive 
                  ? 'No inactive masters found.'
                  : 'No active masters found. Try seeding some masters or add a new one.'}
              </p>
              <div className="mt-6">
                <Button onClick={handleSeedMasters}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Seed Masters
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
