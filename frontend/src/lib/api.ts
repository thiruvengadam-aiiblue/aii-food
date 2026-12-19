import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Types
export interface Category {
  id: string;
  name: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Food {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
  category: Category;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  foodId: string;
  quantity: number;
  price: number;
  food: Food;
  createdAt: string;
}

export interface Order {
  id: string;
  customerName: string;
  phone: string;
  address: string;
  status: 'PENDING' | 'PREPARING' | 'DELIVERED' | 'CANCELLED';
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderData {
  customerName: string;
  phone: string;
  address: string;
  items: { foodId: string; quantity: number }[];
}

export interface CreateFoodData {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: string;
}

export interface UpdateFoodData extends Partial<CreateFoodData> {}

export interface UpdateOrderStatusData {
  status: 'PENDING' | 'PREPARING' | 'DELIVERED' | 'CANCELLED';
}

// Public API
export const getFoods = async (): Promise<Food[]> => {
  const response = await api.get<Food[]>('/foods');
  return response.data;
};

export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get<Category[]>('/categories');
  return response.data;
};

export const createOrder = async (data: CreateOrderData): Promise<Order> => {
  const response = await api.post<Order>('/orders', data);
  return response.data;
};

export const getOrders = async (): Promise<Order[]> => {
  const response = await api.get<Order[]>('/orders');
  return response.data;
};

// Admin API
export const getAdminFoods = async (): Promise<Food[]> => {
  const response = await api.get<Food[]>('/admin/foods');
  return response.data;
};

export const createFood = async (data: CreateFoodData): Promise<Food> => {
  const response = await api.post<Food>('/admin/foods', data);
  return response.data;
};

export const updateFood = async (id: string, data: UpdateFoodData): Promise<Food> => {
  const response = await api.put<Food>(`/admin/foods/${id}`, data);
  return response.data;
};

export const deleteFood = async (id: string): Promise<void> => {
  await api.delete(`/admin/foods/${id}`);
};

export const getAdminOrders = async (): Promise<Order[]> => {
  const response = await api.get<Order[]>('/admin/orders');
  return response.data;
};

export const updateOrderStatus = async (id: string, data: UpdateOrderStatusData): Promise<Order> => {
  const response = await api.put<Order>(`/admin/orders/${id}/status`, data);
  return response.data;
};