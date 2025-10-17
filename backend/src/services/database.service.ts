import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface DatabaseData {
  orders: any[];
  masters: any[];
  photos: any[];
}

@Injectable()
export class DatabaseService {
  private dataPath = path.join(process.cwd(), 'database', 'data.json');
  private data: DatabaseData = {
    orders: [],
    masters: [],
    photos: [],
  };

  constructor() {
    this.ensureDataDirectory();
    this.loadData();
  }

  private ensureDataDirectory(): void {
    const dbDir = path.dirname(this.dataPath);
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }
  }

  private loadData(): void {
    try {
      if (fs.existsSync(this.dataPath)) {
        const fileContent = fs.readFileSync(this.dataPath, 'utf8');
        this.data = JSON.parse(fileContent);
      }
    } catch (error) {
      console.warn('Could not load database file, starting with empty data:', error.message);
    }
  }

  private saveData(): void {
    try {
      fs.writeFileSync(this.dataPath, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Could not save database file:', error.message);
    }
  }

  // Orders
  createOrder(order: any): any {
    const newOrder = {
      id: this.getNextId('orders'),
      ...order,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.orders.push(newOrder);
    this.saveData();
    return newOrder;
  }

  getOrders(): any[] {
    return this.data.orders;
  }

  getOrderById(id: number): any {
    return this.data.orders.find(order => order.id === id);
  }

  updateOrder(id: number, updates: any): any {
    const index = this.data.orders.findIndex(order => order.id === id);
    if (index !== -1) {
      this.data.orders[index] = {
        ...this.data.orders[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      this.saveData();
      return this.data.orders[index];
    }
    return null;
  }

  // Masters
  createMaster(master: any): any {
    const newMaster = {
      id: this.getNextId('masters'),
      ...master,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.masters.push(newMaster);
    this.saveData();
    return newMaster;
  }

  getMasters(): any[] {
    return this.data.masters;
  }

  getMasterById(id: number): any {
    return this.data.masters.find(master => master.id === id);
  }

  updateMaster(id: number, updates: any): any {
    const index = this.data.masters.findIndex(master => master.id === id);
    if (index !== -1) {
      this.data.masters[index] = {
        ...this.data.masters[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      this.saveData();
      return this.data.masters[index];
    }
    return null;
  }

  // Photos
  createPhoto(photo: any): any {
    const newPhoto = {
      id: this.getNextId('photos'),
      ...photo,
      createdAt: new Date().toISOString(),
    };
    this.data.photos.push(newPhoto);
    this.saveData();
    return newPhoto;
  }

  getPhotos(): any[] {
    return this.data.photos;
  }

  getPhotosByOrderId(orderId: number): any[] {
    return this.data.photos.filter(photo => photo.orderId === orderId);
  }

  getPhotoById(id: number): any {
    return this.data.photos.find(photo => photo.id === id);
  }

  deletePhoto(id: number): boolean {
    const index = this.data.photos.findIndex(photo => photo.id === id);
    if (index !== -1) {
      this.data.photos.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  private getNextId(table: keyof DatabaseData): number {
    const items = this.data[table];
    return items.length > 0 ? Math.max(...items.map(item => item.id)) + 1 : 1;
  }

  // Seed initial data
  seedInitialData(): any[] {
    if (this.data.masters.length > 0) {
      return this.data.masters;
    }

    const mastersData = [
      {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        phone: '+1234567890',
        location: '456 Oak Ave, New York, NY',
        latitude: 40.7128,
        longitude: -74.0060,
        rating: 4.8,
        totalOrders: 0,
        completedOrders: 0,
        isActive: true,
        skills: ['cleaning', 'maintenance'],
        bio: 'Experienced cleaning specialist with 5+ years',
      },
      {
        name: 'Bob Smith',
        email: 'bob@example.com',
        phone: '+1234567891',
        location: '789 Pine St, Brooklyn, NY',
        latitude: 40.6782,
        longitude: -73.9442,
        rating: 4.5,
        totalOrders: 0,
        completedOrders: 0,
        isActive: true,
        skills: ['repair', 'installation'],
        bio: 'Skilled repair technician specializing in electronics',
      },
      {
        name: 'Carol Davis',
        email: 'carol@example.com',
        phone: '+1234567892',
        location: '321 Elm St, Queens, NY',
        latitude: 40.7282,
        longitude: -73.7949,
        rating: 4.9,
        totalOrders: 0,
        completedOrders: 0,
        isActive: true,
        skills: ['cleaning', 'inspection'],
        bio: 'Professional cleaner with attention to detail',
      },
    ];

    const masters = mastersData.map(data => this.createMaster(data));
    return masters;
  }
}
