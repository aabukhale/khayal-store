import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { User, Save } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export default function MyAccount() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone: '',
    address: '',
    city: ''
  });

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      setFormData({
        full_name: currentUser.full_name || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
        city: currentUser.city || ''
      });
    } catch (error) {
      base44.auth.redirectToLogin(window.location.href);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await base44.auth.updateMe({
        phone: formData.phone,
        address: formData.address,
        city: formData.city
      });

      toast.success('تم تحديث بياناتك بنجاح');
      loadUser();
    } catch (error) {
      toast.error('حدث خطأ أثناء التحديث');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="animate-pulse space-y-4 max-w-2xl mx-auto">
          <div className="h-12 bg-pink-100 rounded" />
          <div className="h-64 bg-pink-100 rounded" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-rose-500 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-rose-900">حسابي</h1>
            <p className="text-gray-600">إدارة معلوماتك الشخصية</p>
          </div>
        </div>

        <Card className="p-8 bg-white/90 backdrop-blur-sm border-pink-200">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="full_name" className="text-rose-800">
                الاسم الكامل
              </Label>
              <Input
                id="full_name"
                value={formData.full_name}
                disabled
                className="border-pink-300 bg-pink-50/50"
              />
              <p className="text-xs text-gray-500 mt-1">
                لا يمكن تعديل الاسم
              </p>
            </div>

            <div>
              <Label htmlFor="email" className="text-rose-800">
                البريد الإلكتروني
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                disabled
                className="border-pink-300 bg-pink-50/50"
              />
              <p className="text-xs text-gray-500 mt-1">
                لا يمكن تعديل البريد الإلكتروني
              </p>
            </div>

            <div>
              <Label htmlFor="phone" className="text-rose-800">
                رقم الهاتف
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="border-pink-300 focus:border-rose-400"
                placeholder="05xxxxxxxx"
              />
            </div>

            <div>
              <Label htmlFor="city" className="text-rose-800">
                المدينة
              </Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                className="border-pink-300 focus:border-rose-400"
                placeholder="مثال: حيفا، القدس، الناصرة..."
              />
            </div>

            <div>
              <Label htmlFor="address" className="text-rose-800">
                العنوان
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="border-pink-300 focus:border-rose-400"
                placeholder="الحي، الشارع، رقم المبنى..."
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-lg py-6 shadow-xl"
            >
              <Save className="w-5 h-5 ml-2" />
              {loading ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </Button>
          </form>
        </Card>

{user.role === 'admin' && (
          <Card className="mt-6 p-6 bg-gradient-to-r from-pink-50 to-rose-50 border-pink-200">
            <h3 className="font-bold text-rose-900 mb-2">معلومات الحساب</h3>
            <div className="space-y-1 text-sm text-gray-700">
              <p>• تاريخ الانضمام: {new Date(user.created_date).toLocaleDateString('ar')}</p>
              <p>• نوع الحساب: مدير</p>
            </div>
          </Card>
        )}
      </motion.div>
    </div>
  );
}