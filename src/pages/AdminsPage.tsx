import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { adminAPI } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Shield, Users, GraduationCap, MoreHorizontal, Trash2, UserX, UserCheck } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Admin {
  id: string;
  email: string;
  schoolname: string;
  status: 'active' | 'inactive';
  created_at: string;
  teachersCount: number;
  studentsCount: number;
}

export const AdminsPage: React.FC = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [actionType, setActionType] = useState<'delete' | 'activate' | 'deactivate' | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const response = await adminAPI.getAll();
      
      if (response.data.success === false) {
        throw new Error(response.data.message || 'Failed to fetch admins');
      }
      
      // Map the response data to match our interface
      const adminsData = response.data.admins.map((admin: any) => ({
        id: admin.id,
        email: admin.email,
        schoolname: admin.schoolname || 'Unknown School',
        status: admin.active ? 'active' : 'inactive',
        created_at: admin.created_at || new Date().toISOString(),
        teachersCount: admin.teachersCount || 0,
        studentsCount: admin.studentsCount || 0,
      }));
      setAdmins(adminsData);
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch admins',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!selectedAdmin || !actionType) return;

    try {
      const response = await adminAPI.updateStatus(selectedAdmin.id, actionType);
      
      if (response.data.success === false) {
        throw new Error(response.data.message || `Failed to ${actionType} admin`);
      }
      
      if (actionType === 'delete') {
        setAdmins(admins.filter(admin => admin.id !== selectedAdmin.id));
      } else {
        setAdmins(admins.map(admin =>
          admin.id === selectedAdmin.id
            ? { ...admin, status: actionType === 'activate' ? 'active' : 'inactive' }
            : admin
        ));
      }
      
      toast({
        title: 'Success',
        description: response.data.message || `Admin ${actionType}d successfully`,
      });
    } catch (error) {
      let errorMessage = `Failed to ${actionType} admin`;
      if (error.response?.data?.success === false) {
        errorMessage = error.response.data.message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setSelectedAdmin(null);
      setActionType(null);
    }
  };

  const getActionTitle = () => {
    switch (actionType) {
      case 'delete':
        return 'Delete Admin';
      case 'activate':
        return 'Activate Admin';
      case 'deactivate':
        return 'Deactivate Admin';
      default:
        return '';
    }
  };

  const getActionDescription = () => {
    switch (actionType) {
      case 'delete':
        return 'This action cannot be undone. This will permanently delete the admin and all associated teachers and students.';
      case 'activate':
        return 'This will reactivate the admin and all associated teachers and students.';
      case 'deactivate':
        return 'This will deactivate the admin and all associated teachers and students.';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <Layout title="Admins Management" subtitle="Manage school administrators">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-gray-500">Loading admins...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Admins Management" subtitle="Manage school administrators">
      <div className="space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Admins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{admins.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Active Admins</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {admins.filter(admin => admin.status === 'active').length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Schools</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Set(admins.map(admin => admin.schoolname)).size}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admins List */}
        <div className="grid gap-6">
          {admins.map((admin) => (
            <Card key={admin.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50">
                      <Shield className="h-6 w-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Link 
                          to={`/dashboard/admins/${admin.id}`}
                          className="text-lg font-semibold text-gray-900 hover:text-primary transition-colors"
                        >
                          {admin.email}
                        </Link>
                        <Badge variant={admin.status === 'active' ? 'default' : 'secondary'}>
                          {admin.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{admin.schoolname}</p>
                      <p className="text-xs text-gray-500">
                        Joined {new Date(admin.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-6">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Users className="h-4 w-4" />
                        <span>{admin.teachersCount} Teachers</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <GraduationCap className="h-4 w-4" />
                        <span>{admin.studentsCount} Students</span>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {admin.status === 'active' ? (
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedAdmin(admin);
                              setActionType('deactivate');
                            }}
                            className="text-orange-600"
                          >
                            <UserX className="mr-2 h-4 w-4" />
                            Deactivate
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedAdmin(admin);
                              setActionType('activate');
                            }}
                            className="text-green-600"
                          >
                            <UserCheck className="mr-2 h-4 w-4" />
                            Activate
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => {
                            setSelectedAdmin(admin);
                            setActionType('delete');
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Confirmation Dialog */}
        <AlertDialog open={!!selectedAdmin && !!actionType}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{getActionTitle()}</AlertDialogTitle>
              <AlertDialogDescription>{getActionDescription()}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => {
                setSelectedAdmin(null);
                setActionType(null);
              }}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleAction}>
                {actionType === 'delete' ? 'Delete' : actionType === 'activate' ? 'Activate' : 'Deactivate'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};