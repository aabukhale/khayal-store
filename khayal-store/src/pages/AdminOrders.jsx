import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Package, Calendar, MapPin, Phone, Mail, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function AdminOrders() {
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const currentUser = await base44.auth.me();
      if (currentUser.role !== 'admin') {
        navigate(createPageUrl('Home'));
        return;
      }
      setUser(currentUser);
    } catch (error) {
      navigate(createPageUrl('Home'));
    }
  };

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-all-orders'],
    queryFn: () => base44.entities.Order.list('-created_date'),
    enabled: !!user
  });

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      const order = orders.find(o => o.id === orderId);
      await base44.entities.Order.update(orderId, { status: newStatus });
      
      // Log activity
      await base44.entities.AdminActivity.create({
        admin_email: user.email,
        admin_name: user.full_name,
        action_type: newStatus === 'ملغي' ? 'إلغاء طلب' : 'تعديل حالة طلب',
        entity_type: 'طلب',
        entity_name: order?.order_number || orderId,
        details: `تم تغيير حالة الطلب ${order?.order_number} إلى: ${newStatus}`
      });
      
      queryClient.invalidateQueries(['admin-all-orders']);
      toast.success('تم تحديث حالة الطلب');
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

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

  if (!user) return null;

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

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-rose-900 mb-8">إدارة الطلبات</h1>

      <div className="grid gap-3 mb-6 grid-cols-2 md:grid-cols-5">
        {['جديد', 'قيد التحضير', 'تم الشحن', 'تم التسليم', 'ملغي'].map(status => (
          <Card key={status} className="p-4 text-center border-pink-200">
            <div className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${getStatusColor(status)}`}>
              {status}
            </div>
            <div className="text-2xl font-bold text-rose-900 mt-2">
              {orders.filter(o => o.status === status).length}
            </div>
          </Card>
        ))}
      </div>

      <div className="space-y-4">
        {orders.map(order => (
          <Card key={order.id} className="p-6 bg-white/90 backdrop-blur-sm border-pink-200">
            <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-xl font-bold text-rose-900">
                    طلب رقم: {order.order_number}
                  </h3>
                  <Badge className={`${getStatusColor(order.status)} border`}>
                    {order.status}
                  </Badge>
                </div>

                <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-700">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-rose-500" />
                    {new Date(order.created_date).toLocaleDateString('ar', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>

                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-rose-500" />
                    {order.user_email}
                  </div>

                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-rose-500" />
                    {order.phone}
                  </div>

                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-rose-500 mt-0.5" />
                    <span className="flex-1">{order.address}</span>
                  </div>
                </div>

                {order.notes && (
                  <div className="mt-3 bg-pink-50 p-3 rounded-lg flex items-start gap-2">
                    <FileText className="w-4 h-4 text-rose-500 mt-0.5" />
                    <p className="text-sm text-gray-700">
                      <span className="font-bold">ملاحظات:</span> {order.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="md:w-64">
                <label className="text-sm font-bold text-rose-900 mb-2 block">
                  تحديث الحالة:
                </label>
                <Select
                  value={order.status}
                  onValueChange={(value) => updateOrderStatus(order.id, value)}
                >
                  <SelectTrigger className="border-pink-300">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="جديد">جديد</SelectItem>
                    <SelectItem value="قيد التحضير">قيد التحضير</SelectItem>
                    <SelectItem value="تم الشحن">تم الشحن</SelectItem>
                    <SelectItem value="تم التسليم">تم التسليم</SelectItem>
                    <SelectItem value="ملغي">ملغي</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t border-pink-200 pt-4">
              <h4 className="font-bold text-rose-900 mb-3 flex items-center gap-2">
                <Package className="w-5 h-5" />
                المنتجات:
              </h4>
              
              <div className="space-y-2">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex gap-3 items-center p-3 bg-pink-50 rounded-lg">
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
                <span className="text-xl font-bold text-rose-900">المجموع:</span>
                <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                  ₪{order.total_amount?.toFixed(2)}
                </span>
              </div>
            </div>
          </Card>
        ))}

        {orders.length === 0 && (
          <Card className="p-12 text-center bg-white/80 backdrop-blur-sm border-pink-200">
            <Package className="w-16 h-16 text-pink-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-rose-800 mb-2">لا توجد طلبات</h3>
            <p className="text-gray-600">عندما يتم تقديم طلبات جديدة، ستظهر هنا</p>
          </Card>
        )}
      </div>
    </div>
  );
}