import React, { useEffect, useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { teacherAPI } from '@/lib/api';
import { fetchAllTeachersGrouped } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { UserCheck,  MoreHorizontal, Trash2, UserX, School, Loader2, RefreshCw } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Teacher {
  id: string;
  name: string;
  email: string;
  subject?: string;
  school_id?: number;
  api_key: string;
  active: boolean;
  created_at: string;
}

interface Admin {
  id: string;
  username: string;
  email: string;
  schoolname: string;
  api_key: string;
  active: boolean;
}

interface GroupedTeachers {
  admin: Admin;
  teachers: Teacher[];
}

export const TeachersPage: React.FC = () => {
  const [allTeachers, setAllTeachers] = useState<Teacher[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [actionType, setActionType] = useState<'delete' | 'activate' | 'deactivate' | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedAdmin) {
      setFilteredTeachers(allTeachers.filter(teacher => teacher.api_key === selectedAdmin.api_key));
    } else {
      setFilteredTeachers(allTeachers);
    }
  }, [selectedAdmin, allTeachers]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { admins, teachers } = await fetchAllTeachersGrouped();
      
      setAllTeachers(teachers);
      setAdmins(admins);
      
      if (teachers.length === 0) {
        toast({
          title: 'No Data',
          description: 'No teachers found in the system',
        });
      }
    } catch (error: any) {
      console.error('Error fetching data:', error);
      let errorMessage = 'Failed to fetch data';
      
      if (error.response?.status === 500) {
        errorMessage = 'Internal server error. Please try again later.';
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!selectedTeacher || !actionType) return;

    try {
      const response = await teacherAPI.updateStatus(selectedTeacher.id, actionType);
      
      if (response.data.success === false) {
        throw new Error(response.data.message || `Failed to ${actionType} teacher`);
      }
      
      // Refresh the data
      await fetchData();
      
      toast({
        title: 'Success',
        description: response.data.message || `Teacher ${actionType}d successfully`,
      });
    } catch (error: any) {
      let errorMessage = `Failed to ${actionType} teacher`;
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setSelectedTeacher(null);
      setActionType(null);
    }
  };

  const getActionTitle = () => {
    switch (actionType) {
      case 'delete':
        return 'Delete Teacher';
      case 'activate':
        return 'Activate Teacher';
      case 'deactivate':
        return 'Deactivate Teacher';
      default:
        return '';
    }
  };

  const getActionDescription = () => {
    switch (actionType) {
      case 'delete':
        return 'This action cannot be undone. This will permanently delete the teacher.';
      case 'activate':
        return 'This will reactivate the teacher and restore their access.';
      case 'deactivate':
        return 'This will deactivate the teacher and restrict their access.';
      default:
        return '';
    }
  };

  const getAdminByApiKey = (apiKey: string) => {
    return admins.find(admin => admin.api_key === apiKey);
  };

  const getTeachersByAdmin = () => {
    const grouped: { [key: string]: GroupedTeachers } = {};
    
    filteredTeachers.forEach(teacher => {
      const admin = getAdminByApiKey(teacher.api_key);
      if (admin) {
        if (!grouped[admin.api_key]) {
          grouped[admin.api_key] = {
            admin,
            teachers: []
          };
        }
        grouped[admin.api_key].teachers.push(teacher);
      }
    });
    
    return Object.values(grouped);
  };

  if (loading) {
    return (
      <Layout title="Teachers Management" subtitle="Manage teachers across all schools">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  const groupedTeachers = getTeachersByAdmin();

  return (
    <Layout title="Teachers Management" subtitle="Manage teachers across all schools">
      <div className="space-y-6">
        {/* Header with Refresh Button */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              onClick={fetchData}
              variant="outline"
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
          </div>
        </div>

        {/* Admin Filter */}
        <Card>
          <CardHeader>
            <CardTitle>Filter by Admin/School</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedAdmin === null ? 'default' : 'outline'}
                onClick={() => setSelectedAdmin(null)}
                size="sm"
              >
                All Schools ({allTeachers.length} teachers)
              </Button>
              {admins.map((admin) => {
                const teacherCount = allTeachers.filter(t => t.api_key === admin.api_key).length;
                return (
                  <Button
                    key={admin.id}
                    variant={selectedAdmin?.id === admin.id ? 'default' : 'outline'}
                    onClick={() => setSelectedAdmin(admin)}
                    size="sm"
                  >
                    {admin.schoolname} ({teacherCount} teachers)
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {selectedAdmin ? `Teachers in ${selectedAdmin.schoolname}` : 'Total Teachers'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredTeachers.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Teachers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {filteredTeachers.filter(teacher => teacher.active).length}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {selectedAdmin ? 'Selected School' : 'Total Schools'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {selectedAdmin ? 1 : groupedTeachers.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Teachers Display */}
        <div className="space-y-6">
          {groupedTeachers.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {selectedAdmin ? `No teachers found for ${selectedAdmin.schoolname}` : 'No teachers found'}
                </p>
              </CardContent>
            </Card>
          ) : (
            groupedTeachers.map((group) => (
              <Card key={group.admin.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <School className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{group.admin.schoolname}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Admin: {group.admin.username} ({group.admin.email})
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={group.admin.active ? 'default' : 'secondary'}>
                        Admin {group.admin.active ? 'Active' : 'Inactive'}
                      </Badge>
                      <Badge variant="outline">
                        {group.teachers.length} Teachers
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {group.teachers.map((teacher) => (
                      <div
                        key={teacher.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                            <UserCheck className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="font-medium">{teacher.name}</h4>
                            <p className="text-sm text-muted-foreground">{teacher.email}</p>
                            {teacher.subject && (
                              <p className="text-xs text-muted-foreground">Subject: {teacher.subject}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge variant={teacher.active ? 'default' : 'secondary'}>
                            {teacher.active ? 'Active' : 'Inactive'}
                          </Badge>
                          <p className="text-xs text-muted-foreground">
                            {new Date(teacher.created_at).toLocaleDateString()}
                          </p>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {teacher.active ? (
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedTeacher(teacher);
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
                                    setSelectedTeacher(teacher);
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
                                  setSelectedTeacher(teacher);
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
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Confirmation Dialog */}
        <AlertDialog open={!!selectedTeacher && !!actionType}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{getActionTitle()}</AlertDialogTitle>
              <AlertDialogDescription>{getActionDescription()}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => {
                setSelectedTeacher(null);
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