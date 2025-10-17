// Order types
export interface Order {
  id: number;
  client: string;
  location: string;
  serviceType: ServiceType;
  status: OrderStatus;
  description?: string;
  priority?: string;
  estimatedDuration?: number;
  assignedMasterId?: number;
  assignedMaster?: Master;
  photos?: Photo[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export enum OrderStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum ServiceType {
  CLEANING = 'cleaning',
  MAINTENANCE = 'maintenance',
  REPAIR = 'repair',
  INSTALLATION = 'installation',
  INSPECTION = 'inspection'
}

// Master types
export interface Master {
  id: number;
  name: string;
  email: string;
  phone: string;
  location: string;
  latitude: number;
  longitude: number;
  rating: number;
  totalOrders: number;
  completedOrders: number;
  isActive: boolean;
  skills: string[];
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

// Photo types
export interface Photo {
  id: number;
  filename: string;
  originalName: string;
  mimetype: string;
  size: number;
  path: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  orderId: number;
  createdAt: string;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
  error?: string;
}

export interface OrderStats {
  total: number;
  pending: number;
  assigned: number;
  completed: number;
  cancelled: number;
}

export interface MasterStats {
  total: number;
  active: number;
  averageRating: number;
  totalOrders: number;
  completedOrders: number;
}

export interface PhotoStats {
  totalPhotos: number;
  photosWithGps: number;
  averageFileSize: number;
  photosByOrder: { orderId: number; count: number }[];
}

// Form types
export interface CreateOrderForm {
  client: string;
  location: string;
  serviceType: ServiceType;
  description?: string;
  priority?: string;
  estimatedDuration?: number;
}

export interface AssignOrderForm {
  masterId?: number;
}

export interface CloseOrderForm {
  completionNotes?: string;
}

export interface PhotoUploadForm {
  photo: File;
  latitude?: number;
  longitude?: number;
  description?: string;
}

// Route Engine types
export interface AssignmentResult {
  master: Master;
  score: number;
  distance: number;
  reason: string;
}
