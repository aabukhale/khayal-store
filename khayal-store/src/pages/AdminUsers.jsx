import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UserPlus, Users, Shield, User, Mail, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '../utils';

export default function AdminUsers() {
  const [user, setUser] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['all-users'],
    queryFn: () => base44.entities.User.list('-created_date'),
    enabled: !!user
  });

  const admins = users.filter(u => u.role === 'admin');
  const customers = users.filter(u => u.role !== 'admin');

  const handleInvite = async (e) => {
    e.preventDefault();
    
    if (!inviteEmail) {
      toast.error('يرجى إدخال البريد الإلكتروني');
      return;
    }

    setLoading(true);
    try {
      await base44.users.inviteUser(inviteEmail, inviteRole);
      toast.success(`تم إرسال دعوة إلى ${inviteEmail}`);
      setDialogOpen(false);
      setInviteEmail('');
      setInviteRole('user');
      queryClient.invalidateQueries(['all-users']);
    } catch (error) {
      toast.error('حدث خطأ في إرسال الدعوة');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-rose-900">إدارة المستخدمين</h1>
          <p className="text-gray-600 mt-1">إدارة المديرين والزبائن</p>
        </div>
        <Button
          onClick={() => setDialogOpen(true)}
          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
        >
          <UserPlus className="w-4 h-4 ml-2" />
          دعوة مستخدم جديد
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-pink-200 bg-white/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">إجمالي المستخدمين</CardTitle>
            <Users className="w-4 h-4 text-pink-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-rose-900">{users.length}</div>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-white/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">المديرين</CardTitle>
            <Shield className="w-4 h-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-700">{admins.length}</div>
          </CardContent>
        </Card>

        <Card className="border-blue-200 bg-white/80">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">الزبائن</CardTitle>
            <User className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-700">{customers.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Admins Section */}
      <Card className="border-pink-200 bg-white/80 mb-6">
        <CardHeader>
          <CardTitle className="text-rose-900 flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-600" />
            المديرين ({admins.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2].map(i => <div key={i} className="h-16 bg-pink-100 rounded" />)}
            </div>
          ) : admins.length === 0 ? (
            <p className="text-gray-500 text-center py-4">لا يوجد مديرين</p>
          ) : (
            <div className="space-y-3">
              {admins.map(admin => (
                <div key={admin.id} className="flex items-center justify-between p-4 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center">
                      <Shield className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-bold text-rose-900">{admin.full_name}</p>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {admin.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    <Badge className="bg-purple-100 text-purple-800 border-purple-200">مدير</Badge>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(admin.created_date).toLocaleDateString('ar')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Customers Section */}
      <Card className="border-pink-200 bg-white/80">
        <CardHeader>
          <CardTitle className="text-rose-900 flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            الزبائن ({customers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="animate-pulse space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-16 bg-pink-100 rounded" />)}
            </div>
          ) : customers.length === 0 ? (
            <p className="text-gray-500 text-center py-4">لا يوجد زبائن مسجلين بعد</p>
          ) : (
            <div className="space-y-3">
              {customers.map(customer => (
                <div key={customer.id} className="flex items-center justify-between p-4 bg-pink-50 rounded-lg border border-pink-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-pink-200 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-pink-600" />
                    </div>
                    <div>
                      <p className="font-bold text-rose-900">{customer.full_name}</p>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {customer.email}
                      </p>
                    </div>
                  </div>
                  <div className="text-left">
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">زبون</Badge>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(customer.created_date).toLocaleDateString('ar')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Invite Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-rose-900">
              دعوة مستخدم جديد
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleInvite} className="space-y-6">
            <div>
              <Label className="text-rose-800">البريد الإلكتروني</Label>
              <Input
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="example@email.com"
                className="border-pink-300"
                required
              />
            </div>

            <div>
              <Label className="text-rose-800">نوع الحساب</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger className="border-pink-300">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-purple-600" />
                      مدير (صلاحيات كاملة)
                    </div>
                  </SelectItem>
                  <SelectItem value="user">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-600" />
                      زبون (تصفح وشراء فقط)
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white"
              >
                {loading ? 'جاري الإرسال...' : 'إرسال الدعوة'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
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