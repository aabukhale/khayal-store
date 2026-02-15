import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from './utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User, LogOut, LayoutDashboard, Sparkles, Menu, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    loadUser();
    loadCartCount();
  }, []);

  const loadUser = async () => {
    try {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    } catch (error) {
      setUser(null);
    }
  };

  const loadCartCount = async () => {
    try {
      const isAuth = await base44.auth.isAuthenticated();
      if (!isAuth) return;
      
      const user = await base44.auth.me();
      const items = await base44.entities.CartItem.filter({ user_email: user.email });
      setCartCount(items.length);
    } catch (error) {
      setCartCount(0);
    }
  };

  const handleLogout = () => {
    base44.auth.logout();
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-pink-200 shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to={createPageUrl('Home')} className="flex items-center gap-2 group">
              <div className="bg-gradient-to-br from-pink-400 to-rose-500 p-3 rounded-2xl shadow-lg group-hover:shadow-xl transition-all group-hover:scale-105">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-rose-600 bg-clip-text text-transparent">
                  خيال
                </h1>
                <p className="text-xs text-pink-400">عالم الجمال</p>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <Link to={createPageUrl('Home')}>
                <Button variant="ghost" className="text-rose-700 hover:text-rose-900 hover:bg-pink-100">
                  الرئيسية
                </Button>
              </Link>
              
              {user ? (
                <>
                  <Link to={createPageUrl('MyAccount')}>
                    <Button variant="ghost" className="text-rose-700 hover:text-rose-900 hover:bg-pink-100">
                      <User className="w-4 h-4 ml-2" />
                      حسابي
                    </Button>
                  </Link>
                  
                  <Link to={createPageUrl('MyOrders')}>
                    <Button variant="ghost" className="text-rose-700 hover:text-rose-900 hover:bg-pink-100">
                      طلباتي
                    </Button>
                  </Link>

                  {isAdmin && (
                    <Link to={createPageUrl('AdminDashboard')}>
                      <Button variant="ghost" className="text-rose-700 hover:text-rose-900 hover:bg-pink-100">
                        <LayoutDashboard className="w-4 h-4 ml-2" />
                        لوحة التحكم
                      </Button>
                    </Link>
                  )}

                  <Link to={createPageUrl('Cart')}>
                    <Button variant="ghost" className="relative text-rose-700 hover:text-rose-900 hover:bg-pink-100">
                      <ShoppingCart className="w-5 h-5" />
                      {cartCount > 0 && (
                        <Badge className="absolute -top-2 -left-2 bg-rose-500 text-white px-2 py-0.5 text-xs">
                          {cartCount}
                        </Badge>
                      )}
                    </Button>
                  </Link>

                  <Button 
                    onClick={handleLogout} 
                    variant="outline" 
                    className="border-rose-300 text-rose-700 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4 ml-2" />
                    تسجيل الخروج
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => base44.auth.redirectToLogin(window.location.href)}
                  className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-lg"
                >
                  <User className="w-4 h-4 ml-2" />
                  تسجيل الدخول
                </Button>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 text-rose-700"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden pb-4 border-t border-pink-200 mt-2 pt-4">
              <div className="flex flex-col gap-2">
                <Link to={createPageUrl('Home')} onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start text-rose-700">
                    الرئيسية
                  </Button>
                </Link>
                
                {user ? (
                  <>
                    <Link to={createPageUrl('MyAccount')} onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start text-rose-700">
                        <User className="w-4 h-4 ml-2" />
                        حسابي
                      </Button>
                    </Link>
                    
                    <Link to={createPageUrl('MyOrders')} onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start text-rose-700">
                        طلباتي
                      </Button>
                    </Link>

                    {isAdmin && (
                      <Link to={createPageUrl('AdminDashboard')} onClick={() => setMobileMenuOpen(false)}>
                        <Button variant="ghost" className="w-full justify-start text-rose-700">
                          <LayoutDashboard className="w-4 h-4 ml-2" />
                          لوحة التحكم
                        </Button>
                      </Link>
                    )}

                    <Link to={createPageUrl('Cart')} onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="ghost" className="w-full justify-start text-rose-700">
                        <ShoppingCart className="w-4 h-4 ml-2" />
                        السلة ({cartCount})
                      </Button>
                    </Link>

                    <Button 
                      onClick={handleLogout} 
                      variant="outline" 
                      className="w-full justify-start border-rose-300 text-rose-700"
                    >
                      <LogOut className="w-4 h-4 ml-2" />
                      تسجيل الخروج
                    </Button>
                  </>
                ) : (
                  <Button 
                    onClick={() => base44.auth.redirectToLogin(window.location.href)}
                    className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white"
                  >
                    <User className="w-4 h-4 ml-2" />
                    تسجيل الدخول
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-5rem)]">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gradient-to-r from-pink-500 to-rose-500 text-white mt-20">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                خيال
              </h3>
              <p className="text-pink-100">
                متجرك المفضل لأفضل منتجات التجميل والعناية بالبشرة
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">روابط سريعة</h4>
              <ul className="space-y-2 text-pink-100">
                <li><Link to={createPageUrl('Home')} className="hover:text-white">الرئيسية</Link></li>
                <li><Link to={createPageUrl('MyAccount')} className="hover:text-white">حسابي</Link></li>
                <li><Link to={createPageUrl('MyOrders')} className="hover:text-white">طلباتي</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">تواصل معنا</h4>
              <p className="text-pink-100">
                نحن هنا لخدمتك ومساعدتك في اختيار الأفضل
              </p>
            </div>
          </div>
          
          <div className="border-t border-pink-400 mt-8 pt-8 text-center text-pink-100">
            <p>© 2026 خيال - جميع الحقوق محفوظة</p>
          </div>
        </div>
      </footer>
    </div>
  );
}