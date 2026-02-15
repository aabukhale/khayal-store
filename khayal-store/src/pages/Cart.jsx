import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { motion } from 'framer-motion';

export default function Cart() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      base44.auth.redirectToLogin(window.location.href);
    }
  };

  const { data: cartItems = [], isLoading } = useQuery({
    queryKey: ['cart', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const items = await base44.entities.CartItem.filter({ user_email: user.email });
      
      // Get product details
      const itemsWithProducts = await Promise.all(
        items.map(async (item) => {
          const products = await base44.entities.Product.filter({ id: item.product_id });
          return { ...item, product: products[0] };
        })
      );
      
      return itemsWithProducts;
    },
    enabled: !!user
  });

  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;
    
    try {
      await base44.entities.CartItem.update(itemId, { quantity: newQuantity });
      queryClient.invalidateQueries(['cart']);
      toast.success('تم تحديث الكمية');
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  const removeItem = async (itemId) => {
    try {
      await base44.entities.CartItem.delete(itemId);
      queryClient.invalidateQueries(['cart']);
      toast.success('تم الحذف من السلة');
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-pink-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <ShoppingBag className="w-24 h-24 text-pink-300 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-rose-800 mb-4">سلة المشتريات فارغة</h2>
          <p className="text-gray-600 mb-8">ابدئي التسوق واضيفي منتجاتك المفضلة</p>
          <Button
            onClick={() => navigate(createPageUrl('Home'))}
            className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
          >
            تصفح المنتجات
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-rose-900 mb-8">سلة المشتريات</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {cartItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="p-4 bg-white/80 backdrop-blur-sm border-pink-200">
                <div className="flex gap-4">
                  <img
                    src={item.product?.images?.[0] || 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=200'}
                    alt={item.product?.name}
                    className="w-24 h-24 object-cover rounded-xl"
                  />
                  
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-rose-900 mb-2">
                      {item.product?.name}
                    </h3>
                    <p className="text-2xl font-bold text-pink-600 mb-3">
                      ₪{item.product?.price}
                    </p>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 bg-pink-50 rounded-lg p-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="h-8 w-8"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="font-bold text-rose-800 w-8 text-center">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-8 w-8"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-left">
                    <p className="text-xl font-bold text-rose-800">
                      ₪{((item.product?.price || 0) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Summary */}
        <div>
          <Card className="p-6 bg-white/90 backdrop-blur-sm border-pink-200 sticky top-24">
            <h2 className="text-2xl font-bold text-rose-900 mb-6">ملخص الطلب</h2>
            
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-gray-700">
                <span>عدد المنتجات:</span>
                <span className="font-bold">{cartItems.length}</span>
              </div>
              
              <div className="flex justify-between text-gray-700">
                <span>المجموع الكلي:</span>
                <span className="font-bold">₪{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="border-t border-pink-200 pt-4 mb-6">
              <div className="flex justify-between text-xl font-bold text-rose-800">
                <span>الإجمالي:</span>
                <span>₪{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <Button
              onClick={() => navigate(createPageUrl('Checkout'))}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-lg py-6 shadow-xl"
            >
              <ArrowLeft className="w-5 h-5 ml-2" />
              إتمام الطلب
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}