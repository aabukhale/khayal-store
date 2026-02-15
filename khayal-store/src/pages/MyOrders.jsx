import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Package, Calendar, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { motion } from 'framer-motion';

export default function MyOrders() {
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

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['orders', user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Order.filter({ user_email: user.email }, '-created_date');
    },
    enabled: !!user
  });

  const getStatusColor = (status) => {
    const colors = {
      'جديد': 'bg-blue-100 text-blue-800 border-blue-200',
      'قيد التحضير': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'تم الشحن': 'bg-purple-100 text-purple-800 border-purple-200',
      'تم التسليم': 'bg-green-100 text-green-800 border-green-200',
      'ملغي': 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-48 bg-pink-100 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <ShoppingBag className="w-24 h-24 text-pink-300 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-rose-800 mb-4">لا توجد طلبات بعد</h2>
          <p className="text-gray-600">عندما تقومي بطلب منتجات، ستظهر هنا</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-rose-900 mb-8">طلباتي</h1>

      <div className="space-y-6">
        {orders.map((order, index) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card className="p-6 bg-white/90 backdrop-blur-sm border-pink-200">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-xl font-bold text-rose-900 mb-2">
                    طلب رقم: {order.order_number}
                  </h3>
                  <div className="flex items-center gap-2 text-gray-600 text-sm">
                    <Calendar className="w-4 h-4" />
                    {new Date(order.created_date).toLocaleDateString('ar', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </div>
                </div>

                <Badge className={`${getStatusColor(order.status)} border px-4 py-2`}>
                  {order.status}
                </Badge>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-gray-700">
                    <MapPin className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-rose-900 mb-1">عنوان التوصيل:</p>
                      <p className="text-sm">{order.address}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone className="w-5 h-5 text-rose-500" />
                    <div>
                      <p className="font-bold text-rose-900 mb-1">رقم الهاتف:</p>
                      <p className="text-sm">{order.phone}</p>
                    </div>
                  </div>
                </div>
              </div>

              {order.notes && (
                <div className="bg-pink-50 p-4 rounded-lg mb-6">
                  <p className="text-sm text-gray-700">
                    <span className="font-bold text-rose-900">ملاحظات:</span> {order.notes}
                  </p>
                </div>
              )}

              <div className="border-t border-pink-200 pt-4">
                <h4 className="font-bold text-rose-900 mb-3 flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  المنتجات المطلوبة:
                </h4>
                
                <div className="space-y-3">
                  {order.items?.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-center">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.product_name}
                          className="w-16 h-16 object-cover rounded-lg"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-bold text-rose-900">{item.product_name}</p>
                        <p className="text-sm text-gray-600">
                          الكمية: {item.quantity} × ₪{item.price}
                        </p>
                      </div>
                      <p className="font-bold text-rose-700">
                        ₪{(item.quantity * item.price).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-pink-200 mt-4 pt-4 flex justify-between items-center">
                  <span className="text-xl font-bold text-rose-900">المجموع الإجمالي:</span>
                  <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                    ₪{order.total_amount?.toFixed(2)}
                  </span>
                </div>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}