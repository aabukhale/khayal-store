import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Upload, X, Camera } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function AdminProducts() {
  const [user, setUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock_quantity: '',
    category: 'عناية بالبشرة',
    images: []
  });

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

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => base44.entities.Product.list('-created_date'),
    enabled: !!user
  });

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    try {
      const uploadedUrls = [];
      
      for (const file of files) {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        uploadedUrls.push(file_url);
      }

      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls]
      }));

      toast.success(`تم رفع ${files.length} صورة`);
    } catch (error) {
      toast.error('فشل رفع الصور');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.price || !formData.stock_quantity) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stock_quantity: parseInt(formData.stock_quantity),
        category: formData.category,
        images: formData.images,
        is_active: true
      };

      if (editingProduct) {
        await base44.entities.Product.update(editingProduct.id, productData);
        // Log activity
        await base44.entities.AdminActivity.create({
          admin_email: user.email,
          admin_name: user.full_name,
          action_type: 'تعديل منتج',
          entity_type: 'منتج',
          entity_name: formData.name,
          details: `تم تعديل المنتج: ${formData.name}`
        });
        toast.success('تم تحديث المنتج');
      } else {
        await base44.entities.Product.create(productData);
        // Log activity
        await base44.entities.AdminActivity.create({
          admin_email: user.email,
          admin_name: user.full_name,
          action_type: 'إضافة منتج',
          entity_type: 'منتج',
          entity_name: formData.name,
          details: `تم إضافة منتج جديد: ${formData.name} - السعر: ₪${formData.price}`
        });
        toast.success('تم إضافة المنتج');
      }

      queryClient.invalidateQueries(['admin-products']);
      setDialogOpen(false);
      resetForm();
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock_quantity: '',
      category: 'عناية بالبشرة',
      images: []
    });
    setEditingProduct(null);
  };

  const openEditDialog = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      description: product.description || '',
      price: product.price?.toString() || '',
      stock_quantity: product.stock_quantity?.toString() || '',
      category: product.category || 'عناية بالبشرة',
      images: product.images || []
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('هل أنت متأكدة من حذف هذا المنتج؟')) return;

    try {
      const productToDelete = products.find(p => p.id === id);
      await base44.entities.Product.delete(id);
      
      // Log activity
      await base44.entities.AdminActivity.create({
        admin_email: user.email,
        admin_name: user.full_name,
        action_type: 'حذف منتج',
        entity_type: 'منتج',
        entity_name: productToDelete?.name || 'منتج محذوف',
        details: `تم حذف المنتج: ${productToDelete?.name}`
      });
      
      queryClient.invalidateQueries(['admin-products']);
      toast.success('تم حذف المنتج');
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-rose-900">إدارة المنتجات</h1>
        <Button
          onClick={() => {
            resetForm();
            setDialogOpen(true);
          }}
          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
        >
          <Plus className="w-4 h-4 ml-2" />
          إضافة منتج جديد
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-pink-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <Card key={product.id} className="overflow-hidden border-pink-200 bg-white/80">
              <div className="aspect-square bg-pink-50">
                <img
                  src={product.images?.[0] || 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-lg text-rose-900 mb-2">{product.name}</h3>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
                <div className="flex justify-between items-center mb-4">
                  <span className="text-2xl font-bold text-pink-600">₪{product.price}</span>
                  <span className="text-sm text-gray-600">المخزون: {product.stock_quantity}</span>
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => openEditDialog(product)}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    <Edit className="w-4 h-4 ml-2" />
                    تعديل
                  </Button>
                  <Button
                    onClick={() => handleDelete(product.id)}
                    variant="outline"
                    className="border-red-300 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-rose-900">
              {editingProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label className="text-rose-800">اسم المنتج *</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="border-pink-300"
                required
              />
            </div>

            <div>
              <Label className="text-rose-800">الوصف</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="border-pink-300 min-h-24"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-rose-800">السعر (₪) *</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="border-pink-300"
                  required
                />
              </div>

              <div>
                <Label className="text-rose-800">الكمية *</Label>
                <Input
                  type="number"
                  value={formData.stock_quantity}
                  onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                  className="border-pink-300"
                  required
                />
              </div>
            </div>

            <div>
              <Label className="text-rose-800">التصنيف</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                <SelectTrigger className="border-pink-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="عناية بالبشرة">عناية بالبشرة</SelectItem>
                  <SelectItem value="مكياج">مكياج</SelectItem>
                  <SelectItem value="عناية بالشعر">عناية بالشعر</SelectItem>
                  <SelectItem value="عطور">عطور</SelectItem>
                  <SelectItem value="أدوات تجميل">أدوات تجميل</SelectItem>
                  <SelectItem value="أخرى">أخرى</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-rose-800 mb-2 block">صور المنتج</Label>
              
              <div className="border-2 border-dashed border-pink-300 rounded-lg p-6 text-center">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  disabled={uploading}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <div className="space-y-2">
                    <Upload className="w-12 h-12 text-pink-400 mx-auto" />
                    <p className="text-gray-600">
                      {uploading ? 'جاري الرفع...' : 'اضغطي لرفع الصور'}
                    </p>
                    <p className="text-sm text-gray-400">
                      يمكنك رفع عدة صور
                    </p>
                  </div>
                </label>
              </div>

              {formData.images.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mt-4">
                  {formData.images.map((img, index) => (
                    <div key={index} className="relative aspect-square">
                      <img
                        src={img}
                        alt=""
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
              >
                {editingProduct ? 'تحديث المنتج' : 'إضافة المنتج'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setDialogOpen(false);
                  resetForm();
                }}
                className="border-pink-300"
              >
                إلغاء
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}