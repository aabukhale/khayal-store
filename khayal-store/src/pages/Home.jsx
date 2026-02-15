import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import ProductCard from '../components/products/ProductCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Sparkles, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const allProducts = await base44.entities.Product.filter({ is_active: true }, '-order_index');
      return allProducts;
    },
  });

  const handleAddToCart = async (product) => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) {
        base44.auth.redirectToLogin(window.location.href);
        return;
      }

      const user = await base44.auth.me();
      
      // Check if item already in cart
      const existingItems = await base44.entities.CartItem.filter({
        user_email: user.email,
        product_id: product.id
      });

      if (existingItems.length > 0) {
        // Update quantity
        await base44.entities.CartItem.update(existingItems[0].id, {
          quantity: existingItems[0].quantity + 1
        });
      } else {
        // Add new item
        await base44.entities.CartItem.create({
          user_email: user.email,
          product_id: product.id,
          quantity: 1
        });
      }

      toast.success('تمت الإضافة إلى السلة بنجاح!', {
        description: product.name
      });

      // Reload cart count
      window.location.reload();
    } catch (error) {
      toast.error('حدث خطأ، يرجى المحاولة مرة أخرى');
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'عناية بالبشرة', 'مكياج', 'عناية بالشعر', 'عطور', 'أدوات تجميل', 'أخرى'];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-300/30 via-rose-200/30 to-pink-400/30" />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="container mx-auto px-4 text-center relative z-10"
        >
          <div className="inline-block mb-6">
            <div className="bg-gradient-to-r from-pink-500 to-rose-500 p-4 rounded-3xl shadow-2xl animate-float">
              <Sparkles className="w-16 h-16 text-white" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-pink-600 via-rose-600 to-pink-600 bg-clip-text text-transparent">
            مرحباً بك في خيال
          </h1>
          
          <p className="text-xl md:text-2xl text-rose-800 mb-8 max-w-2xl mx-auto">
            اكتشفي عالم الجمال والأناقة مع أفضل منتجات العناية والتجميل
          </p>

          <div className="flex items-center gap-2 max-w-md mx-auto">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-rose-400" />
              <Input
                type="text"
                placeholder="ابحثي عن منتجك المفضل..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 border-pink-300 focus:border-rose-400 bg-white/80 backdrop-blur-sm"
              />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 mb-12">
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
          <TabsList className="bg-white/80 backdrop-blur-sm border border-pink-200 p-2 flex-wrap h-auto gap-2">
            {categories.map(cat => (
              <TabsTrigger
                key={cat}
                value={cat}
                className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-pink-500 data-[state=active]:to-rose-500 data-[state=active]:text-white"
              >
                {cat === 'all' ? 'الكل' : cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </section>

      {/* Products Grid */}
      <section className="container mx-auto px-4 pb-20">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className="h-96 bg-white/50 rounded-xl animate-shimmer" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-pink-300 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-rose-800 mb-2">
              لا توجد منتجات
            </h3>
            <p className="text-gray-600">
              جربي البحث بكلمات أخرى أو اختاري تصنيفاً مختلفاً
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <ProductCard product={product} onAddToCart={handleAddToCart} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  );
}