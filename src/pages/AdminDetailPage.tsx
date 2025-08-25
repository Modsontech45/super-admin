import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { 
  Shield, 
  Users, 
  GraduationCap, 
  ArrowLeft, 
  MoreHorizontal, 
  Trash2, 
  UserX, 
  UserCheck,
  CreditCard,
  Calendar,
  School,
  Key,
  Loader2
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Admin {
  id: string;
  username: string;
  email: string;
  schoolname: string;
  type: string;
  active: boolean;
  created_at: string;
  api_key?: string;
}

interface Teacher {
  id: string;
  name: string;
  email: string;
  subject?: string;
  active: boolean;
  created_at: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  class?: string;
  active: boolean;
  created_at: string;
}

interface Subscription {
  plan: string;
  status: string;
  expires_at?: string;
  features?: string[];
}

export const AdminDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [teachersLoading, setTeachersLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  
  const [selectedAction, setSelectedAction] = useState<'delete' | 'activate' | 'deactivate' | null>(null);

  useEffect(() => {
    if (id) {
      fetchAdminDetails();
    }
  }, [id]);

  const fetchAdminDetails = async () => {
    try {
      // First get admin from the list (since there's no individual admin endpoint in super-admin)
      const response = await adminAPI.getAll();
      
      if (response.data.success === false) {
        throw new Error(response.data.message || 'Failed to fetch admin');
      }
      
      const adminData = response.data.admins.find((a: any) => a.id.toString() === id);
      if (!adminData) {
        throw new Error('Admin not found');
      }
      
      setAdmin({
        id: adminData.id,
        username: adminData.username,
        email: adminData.email,
        schoolname: adminData.schoolname || 'Unknown School',
        type: adminData.type,
        active: adminData.active,
        created_at: adminData.created_at,
        api_key: adminData.api_key,
      });
      
      // If admin has API key, fetch their data
      if (adminData.api_key) {
        fetchTeachers(adminData.api_key);
        fetchStudents(adminData.api_key);
        fetchSubscription(adminData.api_key);
      }
    } catch (error: any) {
      console.error('Error fetching admin details:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch admin details',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async (apiKey: string) => {
    setTeachersLoading(true);
    try {
      const response = await adminAPI.getTeachers(apiKey);
      setTeachers(response.data.teachers || []);
    } catch (error: any) {
      console.error('Error fetching teachers:', error);
      // Don't show error toast for teachers as it might not be implemented
    } finally {
      setTeachersLoading(false);
    }
  };

  const fetchStudents = async (apiKey: string) => {
    setStudentsLoading(true);
    try {
      const response = await adminAPI.getStudents(apiKey);
      setStudents(response.data.students || []);
    } catch (error: any) {
      console.error('Error fetching students:', error);
      // Don't show error toast for students as it might not be implemented
    } finally {
      setStudentsLoading(false);
    }
  };

  const fetchSubscription = async (apiKey: string) => {
    setSubscriptionLoading(true);
    try {
      const response = await adminAPI.getSubscription(apiKey);
      setSubscription(response.data.subscription || null);
    } catch (error: any) {
      console.error('Error fetching subscription:', error);
      // Don't show error toast for subscription as it might not be implemented
    } finally {
      setSubscriptionLoading(false);
    }
  };

  const handleAction = async () => {
    if (!admin || !selectedAction) return;

    try {
      const response = await adminAPI.updateStatus(admin.id, selectedAction);
      
      if (response.data.success === false) {
        throw new Error(response.data.message || `Failed to ${selectedAction} admin`);
      }
      
      if (selectedAction === 'delete') {
        toast({
          title: 'Success',
          description: 'Admin deleted successfully',
        });
        navigate('/dashboard/admins');
      } else {
        setAdmin(prev => prev ? {
          ...prev,
          active: selectedAction === 'activate'
        } : null);
        
        toast({
          title: 'Success',
          description: response.data.message || `Admin ${selectedAction}d successfully`,
        });
      }
    } catch (error: any) {
      let errorMessage = `Failed to ${selectedAction} admin`;
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setSelectedAction(null);
    }
  };

  const getActionTitle = () => {
    switch (selectedAction) {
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
    switch (selectedAction) {
      case 'delete':
        return 'This action cannot be undone. This will permanently delete the admin and all associated data.';
      case 'activate':
        return 'This will reactivate the admin and restore access to their account.';
      case 'deactivate':
        return 'This will deactivate the admin and restrict access to their account.';
      default:
        return '';
    }
  };

  if (loading) {
    return (
      <Layout title="Admin Details" subtitle="Loading admin information...">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (!admin) {
    return (
      <Layout title="Admin Not Found" subtitle="The requested admin could not be found">
        <div className="text-center py-8">
          <p className="text-muted-foreground mb-4">Admin not found</p>
          <Link to="/dashboard/admins">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Admins
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout 
      title={`${admin.username} - ${admin.schoolname}`} 
      subtitle="Admin details and management"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Link to="/dashboard/admins">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Admins
            </Button>
          </Link>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {admin.active ? (
                <DropdownMenuItem
                  onClick={() => setSelectedAction('deactivate')}
                  className="text-orange-600"
                >
                  <UserX className="mr-2 h-4 w-4" />
                  Deactivate
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem
                  onClick={() => setSelectedAction('activate')}
                  className="text-green-600"
                >
                  <UserCheck className="mr-2 h-4 w-4" />
                  Activate
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                onClick={() => setSelectedAction('delete')}
                className="text-red-600"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Admin Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <CardTitle className="text-xl">{admin.username}</CardTitle>
                  <Badge variant={admin.active ? 'default' : 'secondary'}>
                    {admin.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <p className="text-muted-foreground">{admin.email}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <School className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{admin.schoolname}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  Joined {new Date(admin.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Key className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  {admin.api_key ? 'API Key Available' : 'No API Key'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs for Teachers, Students, Subscription */}
        <Tabs defaultValue="teachers" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="teachers" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Teachers ({teachers.length})</span>
            </TabsTrigger>
            <TabsTrigger value="students" className="flex items-center space-x-2">
              <GraduationCap className="h-4 w-4" />
              <span>Students ({students.length})</span>
            </TabsTrigger>
            <TabsTrigger value="subscription" className="flex items-center space-x-2">
              <CreditCard className="h-4 w-4" />
              <span>Subscription</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="teachers">
            <Card>
              <CardHeader>
                <CardTitle>Teachers</CardTitle>
              </CardHeader>
              <CardContent>
                {teachersLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : teachers.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No teachers found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {teachers.map((teacher) => (
                      <div
                        key={teacher.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <h4 className="font-medium">{teacher.name}</h4>
                          <p className="text-sm text-muted-foreground">{teacher.email}</p>
                          {teacher.subject && (
                            <p className="text-xs text-muted-foreground">Subject: {teacher.subject}</p>
                          )}
                        </div>
                        <Badge variant={teacher.active ? 'default' : 'secondary'}>
                          {teacher.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle>Students</CardTitle>
              </CardHeader>
              <CardContent>
                {studentsLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : students.length === 0 ? (
                  <div className="text-center py-8">
                    <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No students found</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {students.map((student) => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div>
                          <h4 className="font-medium">{student.name}</h4>
                          <p className="text-sm text-muted-foreground">{student.email}</p>
                          {student.class && (
                            <p className="text-xs text-muted-foreground">Class: {student.class}</p>
                          )}
                        </div>
                        <Badge variant={student.active ? 'default' : 'secondary'}>
                          {student.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscription">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Status</CardTitle>
              </CardHeader>
              <CardContent>
                {subscriptionLoading ? (
                  <div className="flex items-center justify-center h-32">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : subscription ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-medium mb-2">Plan</h4>
                        <Badge variant="outline" className="text-sm">
                          {subscription.plan}
                        </Badge>
                      </div>
                      <div>
                        <h4 className="font-medium mb-2">Status</h4>
                        <Badge 
                          variant={subscription.status === 'active' ? 'default' : 'secondary'}
                        >
                          {subscription.status}
                        </Badge>
                      </div>
                    </div>
                    
                    {subscription.expires_at && (
                      <div>
                        <h4 className="font-medium mb-2">Expires</h4>
                        <p className="text-sm text-muted-foreground">
                          {new Date(subscription.expires_at).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    
                    {subscription.features && subscription.features.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Features</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {subscription.features.map((feature, index) => (
                            <li key={index}>• {feature}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CreditCard className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No subscription information available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Confirmation Dialog */}
        <AlertDialog open={!!selectedAction}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{getActionTitle()}</AlertDialogTitle>
              <AlertDialogDescription>{getActionDescription()}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setSelectedAction(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleAction}>
                {selectedAction === 'delete' ? 'Delete' : selectedAction === 'activate' ? 'Activate' : 'Deactivate'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
};