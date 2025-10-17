import axios from 'axios';
import { 
  Order, 
  Master, 
  Photo, 
  OrderStats, 
  MasterStats, 
  PhotoStats, 
  CreateOrderForm, 
  AssignOrderForm, 
  CloseOrderForm,
  OrderStatus 
} from '@/types';

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('API Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Orders API
export const ordersApi = {
  // Get all orders
  getAllOrders: async (status?: OrderStatus): Promise<Order[]> => {
    const params = status ? { status } : {};
    const response = await api.get('/orders', { params });
    return response.data;
  },

  // Get order by ID
  getOrderById: async (id: number): Promise<Order> => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  // Create new order
  createOrder: async (orderData: CreateOrderForm): Promise<Order> => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  // Assign master to order
  assignOrder: async (id: number, assignData?: AssignOrderForm): Promise<Order> => {
    const response = await api.post(`/orders/${id}/assign`, assignData);
    return response.data;
  },

  // Close order
  closeOrder: async (id: number, closeData: CloseOrderForm): Promise<Order> => {
    const response = await api.post(`/orders/${id}/close`, closeData);
    return response.data;
  },

  // Cancel order
  cancelOrder: async (id: number): Promise<Order> => {
    const response = await api.post(`/orders/${id}/cancel`);
    return response.data;
  },

  // Upload photo evidence
  uploadPhoto: async (id: number, formData: FormData): Promise<{ message: string; photo: Photo }> => {
    const response = await api.post(`/orders/${id}/photos`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get order statistics
  getOrderStats: async (): Promise<OrderStats> => {
    const response = await api.get('/orders/stats');
    return response.data;
  },
};

// Masters API
export const mastersApi = {
  // Get all masters
  getAllMasters: async (): Promise<Master[]> => {
    const response = await api.get('/masters');
    return response.data;
  },

  // Get active masters only
  getActiveMasters: async (): Promise<Master[]> => {
    const response = await api.get('/masters/active');
    return response.data;
  },

  // Get master by ID
  getMasterById: async (id: number): Promise<Master> => {
    const response = await api.get(`/masters/${id}`);
    return response.data;
  },

  // Create new master
  createMaster: async (masterData: Partial<Master>): Promise<Master> => {
    const response = await api.post('/masters', masterData);
    return response.data;
  },

  // Update master
  updateMaster: async (id: number, updateData: Partial<Master>): Promise<Master> => {
    const response = await api.patch(`/masters/${id}`, updateData);
    return response.data;
  },

  // Deactivate master
  deactivateMaster: async (id: number): Promise<Master> => {
    const response = await api.patch(`/masters/${id}/deactivate`);
    return response.data;
  },

  // Activate master
  activateMaster: async (id: number): Promise<Master> => {
    const response = await api.patch(`/masters/${id}/activate`);
    return response.data;
  },

  // Get master statistics
  getMasterStats: async (): Promise<MasterStats> => {
    const response = await api.get('/masters/stats');
    return response.data;
  },

  // Seed initial masters
  seedMasters: async (): Promise<Master[]> => {
    const response = await api.get('/masters/seed');
    return response.data;
  },
};

// Photos API
export const photosApi = {
  // Get photos for order
  getOrderPhotos: async (orderId: number): Promise<Photo[]> => {
    const response = await api.get(`/photos/order/${orderId}`);
    return response.data;
  },

  // Get photo by ID
  getPhotoById: async (id: number): Promise<Photo> => {
    const response = await api.get(`/photos/${id}`);
    return response.data;
  },

  // Delete photo
  deletePhoto: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete(`/photos/${id}`);
    return response.data;
  },

  // Get photo statistics
  getPhotoStats: async (): Promise<PhotoStats> => {
    const response = await api.get('/photos/stats');
    return response.data;
  },
};

export default api;
