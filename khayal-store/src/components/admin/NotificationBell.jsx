import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../../utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Bell, Package, AlertTriangle, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [lastCount, setLastCount] = useState(0);
  const audioRef = useRef(null);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: notifications = [] } = useQuery({
    queryKey: ['admin-notifications'],
    queryFn: () => base44.entities.Notification.filter({ is_read: false }, '-created_date', 50),
    refetchInterval: 5000
  });

  // Play sound when new notification arrives
  useEffect(() => {
    if (notifications.length > lastCount && lastCount > 0) {
      playNotificationSound();
    }
    setLastCount(notifications.length);
  }, [notifications.length]);

  const playNotificationSound = () => {
    // Create audio context for notification sound
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;
      
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2);
      
      setTimeout(() => {
        const osc2 = audioContext.createOscillator();
        osc2.connect(gainNode);
        osc2.frequency.value = 1000;
        osc2.type = 'sine';
        osc2.start();
        osc2.stop(audioContext.currentTime + 0.2);
      }, 200);
    } catch (e) {
      console.log('Audio not supported');
    }
  };

  const markAsRead = async (id, notif) => {
    await base44.entities.Notification.update(id, { is_read: true });
    queryClient.invalidateQueries(['admin-notifications']);
    
    // Navigate to orders page if it's a new order notification
    if (notif?.type === 'طلب جديد') {
      setIsOpen(false);
      navigate(createPageUrl('AdminOrders'));
    }
  };

  const markAllAsRead = async () => {
    for (const notif of notifications) {
      await base44.entities.Notification.update(notif.id, { is_read: true });
    }
    queryClient.invalidateQueries(['admin-notifications']);
    setIsOpen(false);
  };

  const getIcon = (type) => {
    if (type === 'طلب جديد') return <Package className="w-5 h-5 text-blue-500" />;
    return <AlertTriangle className="w-5 h-5 text-orange-500" />;
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
      >
        <Bell className="w-5 h-5 text-rose-700" />
        {notifications.length > 0 && (
          <Badge className="absolute -top-1 -right-1 bg-red-500 text-white h-5 w-5 p-0 flex items-center justify-center text-xs animate-pulse">
            {notifications.length}
          </Badge>
        )}
      </Button>

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute left-0 top-full mt-2 w-80 z-50"
            >
              <Card className="p-0 overflow-hidden border-pink-200 shadow-xl">
                <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white p-3 flex justify-between items-center">
                  <span className="font-bold">الإشعارات</span>
                  {notifications.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={markAllAsRead}
                      className="text-white hover:bg-white/20 text-xs"
                    >
                      <Check className="w-3 h-3 ml-1" />
                      قراءة الكل
                    </Button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-6 text-center text-gray-500">
                      <Bell className="w-10 h-10 mx-auto mb-2 text-pink-200" />
                      لا توجد إشعارات جديدة
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-3 border-b border-pink-100 hover:bg-pink-50 transition-colors"
                      >
                        <div className="flex gap-3">
                          <div className="flex-shrink-0 mt-1">
                            {getIcon(notif.type)}
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-rose-900 text-sm">
                              {notif.title}
                            </p>
                            <p className="text-xs text-gray-600 mt-1">
                              {notif.message}
                            </p>
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(notif.created_date).toLocaleString('ar')}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => markAsRead(notif.id, notif)}
                            className="h-6 w-6 text-gray-400 hover:text-green-500"
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
