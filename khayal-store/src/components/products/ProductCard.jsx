import React from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, AlertCircle, Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProductCard({ product, onAddToCart }) {
  const isLowStock = product.stock_quantity <= (product.low_stock_threshold || 5);
  const isOutOfStock = product.stock_quantity === 0;
  const mainImage = product.images?.[0] || 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="overflow-hidden border-pink-200 hover:shadow-2xl transition-all duration-300 bg-white/80 backdrop-blur-sm h-full flex flex-col">
        <Link to={createPageUrl('ProductDetails') + `?id=${product.id}`}>
          <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-pink-50 to-rose-50 group">
            <img
              src={mainImage}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />
            
            {isLowStock && !isOutOfStock && (
              <Badge className="absolute top-3 left-3 bg-orange-500 text-white">
                <AlertCircle className="w-3 h-3 mr-1" />
                متبقي {product.stock_quantity} فقط
              </Badge>
            )}
            
            {isOutOfStock && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Badge className="bg-red-500 text-white text-lg px-4 py-2">
                  نفذت الكمية
                </Badge>
              </div>
            )}

            {product.rating_average > 0 && (
              <Badge className="absolute top-3 right-3 bg-white/90 text-rose-700">
                <Star className="w-3 h-3 mr-1 fill-yellow-400 text-yellow-400" />
                {product.rating_average.toFixed(1)}
              </Badge>
            )}
          </div>
        </Link>

        <CardContent className="p-4 flex-1 flex flex-col">
          <Link to={createPageUrl('ProductDetails') + `?id=${product.id}`}>
            <h3 className="font-bold text-lg text-rose-900 mb-2 line-clamp-2 hover:text-rose-700 transition-colors">
              {product.name}
            </h3>
          </Link>
          
          {product.description && (
            <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-1">
              {product.description}
            </p>
          )}

          <div className="flex items-center justify-between mt-auto pt-3 border-t border-pink-100">
            <div>
              <p className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
                ₪{product.price}
              </p>
              <p className="text-xs text-gray-500">شيكل</p>
            </div>

            <Button
              onClick={() => onAddToCart(product)}
              disabled={isOutOfStock}
              className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-lg disabled:opacity-50"
            >
              <ShoppingCart className="w-4 h-4 ml-2" />
              {isOutOfStock ? 'نفذت' : 'أضف'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}