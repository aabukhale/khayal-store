import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { CheckCircle2, Package } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { motion } from 'framer-motion';

export default function Checkout() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: ''
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setFormData(prev => ({
        ...prev,
        name: currentUser.full_name || '',
        phone: currentUser.phone || '',
        address: currentUser.address || ''
      }));
    } catch (error) {
      base44.auth.redirectToLogin(window.location.href);
    }
  };

  const { data: cartItems = [] } = useQuery({
    queryKey: ['cart', user?.email],
    queryFn: async () => {
      if (!user) return [];
      const items = await base44.entities.CartItem.filter({ user_email: user.email });
      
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

  const totalAmount = cartItems.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone || !formData.address) {
      toast.error('يرجى تعبئة جميع الحقول المطلوبة');
      return;
    }

    if (cartItems.length === 0) {
      toast.error('سلة المشتريات فارغة');
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderNumber = 'ORD-' + Date.now();
      const orderItems = cartItems.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        quantity: item.quantity,
        price: item.product.price,
        image: item.product.images?.[0] || ''
      }));

      await base44.entities.Order.create({
        user_email: user.email,
        customer_name: formData.name,
        phone: formData.phone,
        address: formData.address,
        notes: formData.notes,
        items: orderItems,
        total_amount: totalAmount,
        order_number: orderNumber,
        status: 'جديد'
      });

      // Create notification for admin
      await base44.entities.Notification.create({
        type: 'طلب جديد',
        title: `طلب جديد #${orderNumber}`,
        message: `طلب جديد من ${formData.name} بقيمة ₪${totalAmount.toFixed(2)}`,
        is_read: false,
        related_id: orderNumber
      });

      // Send email notification to admin (optional - will work if email is configured)
      try {
        await base44.integrations.Core.SendEmail({
          to: 'admin@khayaal.com',
          subject: `🛍️ طلب جديد في متجر خيال - ${orderNumber}`,
          body: `
مرحباً،

تم استلام طلب جديد في متجر خيال!

📋 تفاصيل الطلب:
رقم الطلب: ${orderNumber}
اسم الزبونة: ${formData.name}
الهاتف: ${formData.phone}
العنوان: ${formData.address}

💰 المبلغ الإجمالي: ₪${totalAmount.toFixed(2)}

المنتجات:
${orderItems.map(item => `- ${item.product_name} (${item.quantity}x) - ₪${item.price}`).join('\n')}

${formData.notes ? `ملاحظات: ${formData.notes}` : ''}

يرجى مراجعة الطلب في لوحة التحكم.

فريق متجر خيال 💕
          `
        });
      } catch (emailError) {
        console.log('Email notification skipped');
      }

      // Clear cart
      for (const item of cartItems) {
        await base44.entities.CartItem.delete(item.id);
      }

      // Update user info
      await base44.auth.updateMe({
        phone: formData.phone,
        address: formData.address
      });

      setOrderPlaced(true);
      toast.success('تم إرسال طلبك بنجاح!');
    } catch (error) {
      toast.error('حدث خطأ، يرجى المحاولة مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="container mx-auto px-4 py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto text-center"
        >
          <Card className="p-12 bg-white/90 backdrop-blur-sm border-pink-200">
            <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-12 h-12 text-white" />
            </div>
            
            <h1 className="text-4xl font-bold text-rose-900 mb-4">
              تم استلام طلبك بنجاح! 🎉
            </h1>
            
            <p className="text-xl text-gray-700 mb-8">
              شكراً لك على ثقتك في متجر خيال
              <br />
              سنتواصل معك قريباً لتأكيد الطلب
            </p>

            <div className="flex gap-4 justify-center">
              <Button
                onClick={() => navigate(createPageUrl('MyOrders'))}
                className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
              >
                <Package className="w-4 h-4 ml-2" />
                عرض طلباتي
              </Button>
              
              <Button
                onClick={() => navigate(createPageUrl('Home'))}
                variant="outline"
                className="border-pink-300 text-rose-700"
              >
                العودة للمتجر
              </Button>
            </div>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-rose-900 mb-8">إتمام الطلب</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <Card className="p-6 bg-white/90 backdrop-blur-sm border-pink-200">
            <h2 className="text-2xl font-bold text-rose-900 mb-6">معلومات التوصيل</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="name" className="text-rose-800">
                  الاسم الكامل <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="border-pink-300 focus:border-rose-400"
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone" className="text-rose-800">
                  رقم الهاتف <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="border-pink-300 focus:border-rose-400"
                  required
                />
              </div>

              <div>
                <Label htmlFor="address" className="text-rose-800">
                  عنوان التوصيل <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="border-pink-300 focus:border-rose-400 min-h-24"
                  placeholder="المدينة، الحي، اسم الشارع، رقم المبنى..."
                  required
                />
              </div>

              <div>
                <Label htmlFor="notes" className="text-rose-800">
                  ملاحظات إضافية (اختياري)
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="border-pink-300 focus:border-rose-400"
                  placeholder="أي ملاحظات خاصة بالطلب..."
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-lg py-6 shadow-xl"
              >
                {loading ? 'جاري إرسال الطلب...' : 'تأكيد الطلب'}
              </Button>
            </form>
          </Card>
        </div>

        {/* Order Summary */}
        <div>
          <Card className="p-6 bg-white/90 backdrop-blur-sm border-pink-200 sticky top-24">
            <h2 className="text-2xl font-bold text-rose-900 mb-6">ملخص الطلب</h2>
            
            <div className="space-y-4 mb-6">
              {cartItems.map(item => (
                <div key={item.id} className="flex gap-3 pb-3 border-b border-pink-100">
                  <img
                    src={item.product?.images?.[0]}
                    alt={item.product?.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <p className="font-bold text-rose-900 text-sm">
                      {item.product?.name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {item.quantity} × ₪{item.product?.price}
                    </p>
                  </div>
                  <p className="font-bold text-rose-700">
                    ₪{((item.product?.price || 0) * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-pink-200 pt-4">
              <div className="flex justify-between text-xl font-bold text-rose-800">
                <span>المجموع الإجمالي:</span>
                <span>₪{totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
