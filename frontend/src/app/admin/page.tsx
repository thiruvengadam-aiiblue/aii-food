'use client';

import { useState, useEffect } from 'react';
import { getAdminFoods, getAdminOrders, createFood, updateFood, deleteFood, updateOrderStatus, Food, Order, Category } from '@/lib/api';
import { getCategories } from '@/lib/api';
import Image from 'next/image';

type Tab = 'foods' | 'orders';

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  PREPARING: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<Tab>('foods');
  const [foods, setFoods] = useState<Food[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Food form state
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [editingFood, setEditingFood] = useState<Food | null>(null);
  const [foodForm, setFoodForm] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    categoryId: '',
  });
  const [foodFormErrors, setFoodFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchData() {
      try {
        const [foodsData, ordersData, categoriesData] = await Promise.all([
          getAdminFoods(),
          getAdminOrders(),
          getCategories(),
        ]);
        setFoods(foodsData);
        setOrders(ordersData);
        setCategories(categoriesData);
      } catch (error) {
        console.error('Failed to fetch admin data:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const resetFoodForm = () => {
    setFoodForm({ name: '', description: '', price: '', imageUrl: '', categoryId: '' });
    setFoodFormErrors({});
    setEditingFood(null);
    setShowFoodForm(false);
  };

  const handleFoodFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFoodForm(prev => ({ ...prev, [name]: value }));
    if (foodFormErrors[name]) {
      setFoodFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateFoodForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!foodForm.name.trim()) errors.name = 'Name is required';
    if (!foodForm.description.trim()) errors.description = 'Description is required';
    if (!foodForm.price || parseFloat(foodForm.price) <= 0) errors.price = 'Valid price is required';
    if (!foodForm.imageUrl.trim()) errors.imageUrl = 'Image URL is required';
    else if (!/^https?:\/\/.+/.test(foodForm.imageUrl)) errors.imageUrl = 'Must be a valid URL';
    if (!foodForm.categoryId) errors.categoryId = 'Category is required';
    setFoodFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFoodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateFoodForm()) return;

    setSaving(true);
    try {
      const data = {
        name: foodForm.name.trim(),
        description: foodForm.description.trim(),
        price: parseFloat(foodForm.price),
        imageUrl: foodForm.imageUrl.trim(),
        categoryId: foodForm.categoryId,
      };

      if (editingFood) {
        await updateFood(editingFood.id, data);
        setFoods(prev => prev.map(f => f.id === editingFood.id ? { ...f, ...data, category: categories.find(c => c.id === data.categoryId)! } : f));
      } else {
        const newFood = await createFood(data);
        setFoods(prev => [newFood, ...prev]);
      }
      resetFoodForm();
    } catch (error) {
      console.error('Failed to save food:', error);
      alert('Failed to save food item. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleEditFood = (food: Food) => {
    setEditingFood(food);
    setFoodForm({
      name: food.name,
      description: food.description,
      price: food.price.toString(),
      imageUrl: food.imageUrl,
      categoryId: food.categoryId,
    });
    setShowFoodForm(true);
  };

  const handleDeleteFood = async (id: string) => {
    if (!confirm('Are you sure you want to delete this food item?')) return;
    try {
      await deleteFood(id);
      setFoods(prev => prev.filter(f => f.id !== id));
    } catch (error) {
      console.error('Failed to delete food:', error);
      alert('Failed to delete food item.');
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: Order['status']) => {
    try {
      await updateOrderStatus(orderId, { status });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    } catch (error) {
      console.error('Failed to update order status:', error);
      alert('Failed to update order status.');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="section-container py-16">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4" />
          <div className="h-48 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="section-container py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <Link href="/" className="btn-secondary">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Site
        </Link>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-xl border border-gray-100 mb-6 overflow-hidden">
        <nav className="flex" aria-label="Admin tabs">
          <button
            onClick={() => setActiveTab('foods')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors ${
              activeTab === 'foods'
                ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            Menu Items ({foods.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-4 px-6 text-center font-medium transition-colors border-l border-gray-100 ${
              activeTab === 'orders'
                ? 'bg-primary-50 text-primary-700 border-b-2 border-primary-600'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            Orders ({orders.length})
          </button>
        </nav>
      </div>

      {/* Foods Tab */}
      {activeTab === 'foods' && (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Menu Items</h2>
            <button
              onClick={() => { resetFoodForm(); setShowFoodForm(true); }}
              className="btn-primary"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Food Item
            </button>
          </div>

          {/* Food Form Modal */}
          {showFoodForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" role="dialog" aria-modal="true" aria-labelledby="food-form-title">
              <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                  <h2 id="food-form-title" className="text-xl font-semibold text-gray-900">
                    {editingFood ? 'Edit Food Item' : 'Add Food Item'}
                  </h2>
                  <button
                    onClick={resetFoodForm}
                    className="text-gray-400 hover:text-gray-600 p-1"
                    aria-label="Close form"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <form onSubmit={handleFoodSubmit} className="p-6 space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={foodForm.name}
                      onChange={handleFoodFormChange}
                      className={`input-field ${foodFormErrors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                      aria-invalid={foodFormErrors.name ? 'true' : 'false'}
                      required
                    />
                    {foodFormErrors.name && <p className="mt-1 text-sm text-red-600">{foodFormErrors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={foodForm.description}
                      onChange={handleFoodFormChange}
                      rows={3}
                      className={`input-field resize-none ${foodFormErrors.description ? 'border-red-500 focus:ring-red-500' : ''}`}
                      aria-invalid={foodFormErrors.description ? 'true' : 'false'}
                      required
                    />
                    {foodFormErrors.description && <p className="mt-1 text-sm text-red-600">{foodFormErrors.description}</p>}
                  </div>

                  <div>
                    <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
                      Price ($) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      id="price"
                      name="price"
                      value={foodForm.price}
                      onChange={handleFoodFormChange}
                      step="0.01"
                      min="0.01"
                      className={`input-field ${foodFormErrors.price ? 'border-red-500 focus:ring-red-500' : ''}`}
                      aria-invalid={foodFormErrors.price ? 'true' : 'false'}
                      required
                    />
                    {foodFormErrors.price && <p className="mt-1 text-sm text-red-600">{foodFormErrors.price}</p>}
                  </div>

                  <div>
                    <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-1">
                      Image URL <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="url"
                      id="imageUrl"
                      name="imageUrl"
                      value={foodForm.imageUrl}
                      onChange={handleFoodFormChange}
                      className={`input-field ${foodFormErrors.imageUrl ? 'border-red-500 focus:ring-red-500' : ''}`}
                      aria-invalid={foodFormErrors.imageUrl ? 'true' : 'false'}
                      placeholder="https://images.unsplash.com/..."
                      required
                    />
                    {foodFormErrors.imageUrl && <p className="mt-1 text-sm text-red-600">{foodFormErrors.imageUrl}</p>}
                  </div>

                  <div>
                    <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="categoryId"
                      name="categoryId"
                      value={foodForm.categoryId}
                      onChange={handleFoodFormChange}
                      className={`input-field ${foodFormErrors.categoryId ? 'border-red-500 focus:ring-red-500' : ''}`}
                      aria-invalid={foodFormErrors.categoryId ? 'true' : 'false'}
                      required
                    >
                      <option value="">Select a category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                    {foodFormErrors.categoryId && <p className="mt-1 text-sm text-red-600">{foodFormErrors.categoryId}</p>}
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={resetFoodForm}
                      className="btn-secondary flex-1"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn-primary flex-1"
                    >
                      {saving ? 'Saving...' : (editingFood ? 'Update' : 'Create')}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Foods Table */}
          <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
            {foods.length === 0 ? (
              <div className="p-12 text-center">
                <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items yet</h3>
                <p className="text-gray-500 mb-4">Add your first food item to get started.</p>
                <button
                  onClick={() => { resetFoodForm(); setShowFoodForm(true); }}
                  className="btn-primary"
                >
                  Add Food Item
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full" role="table">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Image</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {foods.map(food => (
                      <tr key={food.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <img
                            src={food.imageUrl}
                            alt={food.name}
                            className="w-16 h-16 object-cover rounded-lg"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-medium text-gray-900">{food.name}</p>
                          <p className="text-sm text-gray-500 truncate max-w-xs">{food.description}</p>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                            {food.category.name}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-gray-900">${food.price.toFixed(2)}</p>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleEditFood(food)}
                              className="text-primary-600 hover:text-primary-700 font-medium text-sm"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteFood(food.id)}
                              className="text-red-600 hover:text-red-700 font-medium text-sm"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Customer Orders</h2>

          {orders.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-500">Customer orders will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <article key={order.id} className="card overflow-hidden">
                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="text-lg font-bold text-gray-900">Order #{order.id.slice(0, 8).toUpperCase()}</span>
                          <select
                            value={order.status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value as Order['status'])}
                            className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-medium ${statusColors[order.status]} border-0 focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 cursor-pointer`}
                          >
                            <option value="PENDING">Pending</option>
                            <option value="PREPARING">Preparing</option>
                            <option value="DELIVERED">Delivered</option>
                            <option value="CANCELLED">Cancelled</option>
                          </select>
                        </div>
                        <p className="text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
                      </div>
                      <div className="text-right sm:text-left">
                        <p className="text-2xl font-bold text-gray-900">${order.total.toFixed(2)}</p>
                        <p className="text-sm text-gray-500">{order.items.length} items</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                      {order.items.map((item: any) => (
                        <div key={item.id} className="flex gap-3 p-3 bg-gray-50 rounded-lg">
                          <img
                            src={item.food.imageUrl}
                            alt={item.food.name}
                            className="w-12 h-12 object-cover rounded-lg"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-900 truncate">{item.food.name}</h4>
                            <p className="text-sm text-gray-500">Qty: {item.quantity} × ${item.price.toFixed(2)}</p>
                            <p className="font-medium text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Customer</p>
                          <p className="font-medium text-gray-900">{order.customerName}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Phone</p>
                          <p className="font-medium text-gray-900">{order.phone}</p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-gray-600">Delivery Address</p>
                          <p className="font-medium text-gray-900">{order.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}