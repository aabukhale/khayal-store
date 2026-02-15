import React from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../../utils';

export default function LowStockAlert({ products }) {
  const lowStockProducts = products.filter(
    p => p.stock_quantity <= (p.low_stock_threshold || 5)
  );

  if (lowStockProducts.length === 0) return null;

  return (
    <Card className="p-4 bg-orange-50 border-orange-200 mb-6">
      <div className="flex items-center gap-2 mb-3">
        <AlertTriangle className="w-5 h-5 text-orange-600" />
        <h3 className="font-bold text-orange-800">
          تنبيه: منتجات بمخزون منخفض ({lowStockProducts.length})
        </h3>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {lowStockProducts.map(product => (
          <Link 
            key={product.id} 
            to={createPageUrl('AdminProducts')}
          >
            <Badge 
              className={`${
                product.stock_quantity === 0 
                  ? 'bg-red-100 text-red-800 border-red-300' 
                  : 'bg-orange-100 text-orange-800 border-orange-300'
              } border cursor-pointer hover:opacity-80`}
            >
              {product.name}: {product.stock_quantity === 0 ? 'نفذ!' : `${product.stock_quantity} قطع`}
            </Badge>
          </Link>
        ))}
      </div>
    </Card>
  );
}