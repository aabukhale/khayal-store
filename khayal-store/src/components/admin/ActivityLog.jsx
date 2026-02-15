import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Edit, Trash2, RefreshCw, XCircle, User, Clock } from 'lucide-react';

export default function ActivityLog() {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ['admin-activities'],
    queryFn: () => base44.entities.AdminActivity.list('-created_date', 50)
  });

  const getActionIcon = (action) => {
    if (action.includes('إضافة')) return <Plus className="w-4 h-4 text-green-500" />;
    if (action.includes('تعديل')) return <Edit className="w-4 h-4 text-blue-500" />;
    if (action.includes('حذف') || action.includes('إلغاء')) return <Trash2 className="w-4 h-4 text-red-500" />;
    return <RefreshCw className="w-4 h-4 text-gray-500" />;
  };

  const getActionColor = (action) => {
    if (action.includes('إضافة')) return 'bg-green-100 text-green-800 border-green-200';
    if (action.includes('تعديل')) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (action.includes('حذف') || action.includes('إلغاء')) return 'bg-red-100 text-red-800 border-red-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  if (isLoading) {
    return (
      <Card className="border-pink-200">
        <CardHeader>
          <CardTitle className="text-rose-900">سجل الأنشطة</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-pink-100 rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-pink-200 bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-rose-900 flex items-center gap-2">
          <Clock className="w-5 h-5" />
          سجل الأنشطة
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-80">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              لا توجد أنشطة مسجلة بعد
            </div>
          ) : (
            <div className="space-y-3">
              {activities.map(activity => (
                <div
                  key={activity.id}
                  className="p-3 bg-pink-50/50 rounded-lg border border-pink-100"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1">
                      {getActionIcon(activity.action_type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={`${getActionColor(activity.action_type)} border text-xs`}>
                          {activity.action_type}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {activity.entity_type}: <span className="font-bold text-rose-800">{activity.entity_name}</span>
                        </span>
                      </div>
                      
                      {activity.details && (
                        <p className="text-xs text-gray-500 mt-1">{activity.details}</p>
                      )}
                      
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                        <User className="w-3 h-3" />
                        <span>{activity.admin_name || activity.admin_email}</span>
                        <span>•</span>
                        <span>
                          {new Date(activity.created_date).toLocaleString('ar', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
