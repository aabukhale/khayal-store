import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { ShoppingCart, AlertCircle, ArrowRight, Star, Minus, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function ProductDetails() {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const navigate = useNavigate();
  
  const params = new URLSearchParams(window.location.search);
  const productId = params.get('id');

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const products = await base44.entities.Product.filter({ id: productId });
      return products[0];
    },
    enabled: !!productId
  });

  const handleAddToCart = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        base44.auth.redirectToLogin(window.location.href);
        return;
      }

      const user = await base44.auth.me();
      
      const existingItems = await base44.entities.CartItem.filter({
        user_email: user.email,
        product_id: product.id
      });

      if (existingItems.length > 0) {
        await base44.entities.CartItem.update(existingItems[0].id, {
          quantity: existingItems[0].quantity + quantity
        });
      } else {
        await base44.entities.CartItem.create({
          user_email: user.email,
          product_id: product.id,
          quantity: quantity
        });
      }

      toast.success('تمت الإضافة إلى السلة!');
      navigate(createPageUrl('Cart'));
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="grid md:grid-cols-2 gap-8 animate-pulse">
          <div className="aspect-square bg-pink-100 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-8 bg-pink-100 rounded w-3/4" />
            <div className="h-20 bg-pink-100 rounded" />
            <div className="h-12 bg-pink-100 rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-rose-800">المنتج غير موجود</h2>
      </div>
    );
  }

  const images = product.images?.length > 0 ? product.images : ['https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800'];
  const isLowStock = product.stock_quantity <= (product.low_stock_threshold || 5);
  const isOutOfStock = product.stock_quantity === 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <Button
        onClick={() => navigate(createPageUrl('Home'))}
        variant="ghost"
        className="mb-6 text-rose-700 hover:text-rose-900"
      >
        <ArrowRight className="w-4 h-4 ml-2" />
        العودة للمتجر
      </Button>

      <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
        {/* Images */}
        <div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-pink-50 to-rose-50 mb-4 shadow-2xl"
          >
            <img
              src={images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover cursor-zoom-in hover:scale-110 transition-transform duration-500"
              onClick={() => window.open(images[selectedImage], '_blank')}
            />
          </motion.div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square rounded-xl overflow-hidden border-2 transition-all ${
                    selectedImage === idx ? 'border-rose-500 scale-105 shadow-lg' : 'border-pink-200'
                  }`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-4xl font-bold text-rose-900 mb-3">{product.name}</h1>
            
            {product.category && (
              <Badge className="bg-pink-100 text-pink-700 mb-4">
                {product.category}
              </Badge>
            )}

            {product.rating_average > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < product.rating_average ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  ({product.rating_count} تقييم)
                </span>
              </div>
            )}
          </div>

          {product.description && (
            <Card className="p-6 bg-white/80 backdrop-blur-sm border-pink-200">
              <p className="text-gray-700 leading-relaxed">{product.description}</p>
            </Card>
          )}

          <div className="flex items-baseline gap-3">
            <p className="text-5xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
              ₪{product.price}
            </p>
            <span className="text-gray-500">شيكل</span>
          </div>

          {isLowStock && !isOutOfStock && (
            <div className="flex items-center gap-2 text-orange-600 bg-orange-50 p-3 rounded-lg">
              <AlertCircle className="w-5 h-5" />
              <span>متبقي {product.stock_quantity} قطعة فقط - اطلبي الآن!</span>
            </div>
          )}

          {isOutOfStock && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg text-center font-bold">
              نفذت الكمية
            </div>
          )}

          {!isOutOfStock && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-gray-700 font-medium">الكمية:</span>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="border-pink-300"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <span className="text-xl font-bold text-rose-800 w-12 text-center">
                    {quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setQuantity(Math.min(product.stock_quantity, quantity + 1))}
                    className="border-pink-300"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <Button
                onClick={handleAddToCart}
                className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white text-lg py-6 shadow-xl"
              >
                <ShoppingCart className="w-5 h-4 ml-2" />
                أضف إلى السلة
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
