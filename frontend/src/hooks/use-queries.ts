import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  ordersApi, 
  mastersApi, 
  photosApi 
} from '@/services/api';
import { 
  Order, 
  Master, 
  Photo, 
  CreateOrderForm, 
  AssignOrderForm, 
  CloseOrderForm,
  OrderStatus 
} from '@/types';
import { useAppStore } from '@/lib/store';

// Query Keys
export const queryKeys = {
  orders: ['orders'] as const,
  order: (id: number) => ['orders', id] as const,
  ordersByStatus: (status: OrderStatus) => ['orders', 'status', status] as const,
  orderStats: ['orders', 'stats'] as const,
  
  masters: ['masters'] as const,
  activeMasters: ['masters', 'active'] as const,
  master: (id: number) => ['masters', id] as const,
  masterStats: ['masters', 'stats'] as const,
  
  photos: ['photos'] as const,
  orderPhotos: (orderId: number) => ['photos', 'order', orderId] as const,
  photo: (id: number) => ['photos', id] as const,
  photoStats: ['photos', 'stats'] as const,
};

// Orders Hooks
export function useOrders(status?: OrderStatus) {
  return useQuery({
    queryKey: status ? queryKeys.ordersByStatus(status) : queryKeys.orders,
    queryFn: () => ordersApi.getAllOrders(status),
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: queryKeys.order(id),
    queryFn: () => ordersApi.getOrderById(id),
    enabled: !!id,
  });
}

export function useOrderStats() {
  return useQuery({
    queryKey: queryKeys.orderStats,
    queryFn: ordersApi.getOrderStats,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  const addNotification = useAppStore((state) => state.addNotification);

  return useMutation({
    mutationFn: (orderData: CreateOrderForm) => ordersApi.createOrder(orderData),
    onSuccess: (newOrder) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      queryClient.invalidateQueries({ queryKey: queryKeys.orderStats });
      addNotification({
        type: 'success',
        title: 'Order Created',
        message: `Order for ${newOrder.client} has been created successfully`,
      });
    },
    onError: (error: Error) => {
      addNotification({
        type: 'error',
        title: 'Failed to Create Order',
        message: (error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong',
      });
    },
  });
}

export function useAssignOrder() {
  const queryClient = useQueryClient();
  const addNotification = useAppStore((state) => state.addNotification);

  return useMutation({
    mutationFn: ({ id, assignData }: { id: number; assignData?: AssignOrderForm }) =>
      ordersApi.assignOrder(id, assignData),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      queryClient.invalidateQueries({ queryKey: queryKeys.order(updatedOrder.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orderStats });
      addNotification({
        type: 'success',
        title: 'Master Assigned',
        message: `Order has been assigned to ${updatedOrder.assignedMaster?.name || 'a master'}`,
      });
    },
    onError: (error: Error) => {
      addNotification({
        type: 'error',
        title: 'Failed to Assign Master',
        message: (error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong',
      });
    },
  });
}

export function useCloseOrder() {
  const queryClient = useQueryClient();
  const addNotification = useAppStore((state) => state.addNotification);

  return useMutation({
    mutationFn: ({ id, closeData }: { id: number; closeData: CloseOrderForm }) =>
      ordersApi.closeOrder(id, closeData),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      queryClient.invalidateQueries({ queryKey: queryKeys.order(updatedOrder.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orderStats });
      queryClient.invalidateQueries({ queryKey: queryKeys.masterStats });
      addNotification({
        type: 'success',
        title: 'Order Completed',
        message: 'Order has been marked as completed',
      });
    },
    onError: (error: Error) => {
      addNotification({
        type: 'error',
        title: 'Failed to Close Order',
        message: (error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong',
      });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  const addNotification = useAppStore((state) => state.addNotification);

  return useMutation({
    mutationFn: (id: number) => ordersApi.cancelOrder(id),
    onSuccess: (updatedOrder) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders });
      queryClient.invalidateQueries({ queryKey: queryKeys.order(updatedOrder.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.orderStats });
      addNotification({
        type: 'success',
        title: 'Order Cancelled',
        message: 'Order has been cancelled successfully',
      });
    },
    onError: (error: Error) => {
      addNotification({
        type: 'error',
        title: 'Failed to Cancel Order',
        message: (error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong',
      });
    },
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  const addNotification = useAppStore((state) => state.addNotification);

  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      ordersApi.uploadPhoto(id, formData),
    onSuccess: (result, variables) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orderPhotos(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.order(variables.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.photoStats });
      addNotification({
        type: 'success',
        title: 'Photo Uploaded',
        message: 'Photo evidence has been uploaded successfully',
      });
    },
    onError: (error: Error) => {
      addNotification({
        type: 'error',
        title: 'Failed to Upload Photo',
        message: (error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong',
      });
    },
  });
}

// Masters Hooks
export function useMasters() {
  return useQuery({
    queryKey: queryKeys.masters,
    queryFn: mastersApi.getAllMasters,
  });
}

export function useActiveMasters() {
  return useQuery({
    queryKey: queryKeys.activeMasters,
    queryFn: mastersApi.getActiveMasters,
  });
}

export function useMaster(id: number) {
  return useQuery({
    queryKey: queryKeys.master(id),
    queryFn: () => mastersApi.getMasterById(id),
    enabled: !!id,
  });
}

export function useMasterStats() {
  return useQuery({
    queryKey: queryKeys.masterStats,
    queryFn: mastersApi.getMasterStats,
  });
}

export function useSeedMasters() {
  const queryClient = useQueryClient();
  const addNotification = useAppStore((state) => state.addNotification);

  return useMutation({
    mutationFn: mastersApi.seedMasters,
    onSuccess: (masters) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.masters });
      queryClient.invalidateQueries({ queryKey: queryKeys.activeMasters });
      queryClient.invalidateQueries({ queryKey: queryKeys.masterStats });
      addNotification({
        type: 'success',
        title: 'Masters Seeded',
        message: `${masters.length} masters have been created successfully`,
      });
    },
    onError: (error: Error) => {
      addNotification({
        type: 'error',
        title: 'Failed to Seed Masters',
        message: (error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong',
      });
    },
  });
}

// Photos Hooks
export function useOrderPhotos(orderId: number) {
  return useQuery({
    queryKey: queryKeys.orderPhotos(orderId),
    queryFn: () => photosApi.getOrderPhotos(orderId),
    enabled: !!orderId,
  });
}

export function usePhoto(id: number) {
  return useQuery({
    queryKey: queryKeys.photo(id),
    queryFn: () => photosApi.getPhotoById(id),
    enabled: !!id,
  });
}

export function usePhotoStats() {
  return useQuery({
    queryKey: queryKeys.photoStats,
    queryFn: photosApi.getPhotoStats,
  });
}

export function useDeletePhoto() {
  const queryClient = useQueryClient();
  const addNotification = useAppStore((state) => state.addNotification);

  return useMutation({
    mutationFn: photosApi.deletePhoto,
    onSuccess: (result, photoId) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.photos });
      queryClient.invalidateQueries({ queryKey: queryKeys.photoStats });
      addNotification({
        type: 'success',
        title: 'Photo Deleted',
        message: 'Photo has been deleted successfully',
      });
    },
    onError: (error: Error) => {
      addNotification({
        type: 'error',
        title: 'Failed to Delete Photo',
        message: (error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message || 'Something went wrong',
      });
    },
  });
}
