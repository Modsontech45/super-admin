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
import { studentAPI, fetchAllStudentsGrouped } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { GraduationCap, MoreHorizontal, Trash2, UserX, UserCheck, School, Loader2, RefreshCw } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Student {
  id: string;
  name: string;
  email: string;
  class?: string;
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

interface GroupedStudents {
  admin: Admin;
  students: Student[];
}

export const StudentsPage: React.FC = () => {
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [actionType, setActionType] = useState<'delete' | 'activate' | 'deactivate' | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const safeStudents = Array.isArray(allStudents) ? allStudents : [];
    setFilteredStudents(
      selectedAdmin
        ? safeStudents.filter(student => student.api_key === selectedAdmin.api_key)
        : safeStudents
    );
  }, [selectedAdmin, allStudents]);

  const fetchData = async () => {
    setLoading(true);

    try {
      const response = await fetchAllStudentsGrouped().catch(err => {
        console.error('[Fetch Students] Error:', err);
        return { admins: [], students: [] };
      });

      // Extract admins
      const adminsData: Admin[] = Array.isArray(response?.admins) ? response.admins : [];

      // Extract students
      let studentsData: Student[] = [];
      if (Array.isArray(response?.students?.students)) {
        studentsData = response.students.students;
      } else if (Array.isArray(response?.students)) {
        studentsData = response.students;
      } else if (Array.isArray(response)) {
        studentsData = response;
      } else {
        console.warn('[Fetch Students] Unexpected structure:', response);
      }

      setAdmins(adminsData);
      setAllStudents(studentsData);

      if (!studentsData.length) {
        toast({ title: 'No Data', description: 'No students found in the system' });
      }

    } catch (error: any) {
      console.error('[Fetch Data] Error:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch students data';
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!selectedStudent || !actionType) return;

    try {
      const response = await studentAPI.updateStatus(selectedStudent.id, actionType);
      if (!response.data.success) throw new Error(response.data.message || `Failed to ${actionType} student`);
      await fetchData();
      toast({ title: 'Success', description: response.data.message || `Student ${actionType}d successfully` });
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || `Failed to ${actionType} student`;
      toast({ title: 'Error', description: errorMessage, variant: 'destructive' });
    } finally {
      setSelectedStudent(null);
      setActionType(null);
    }
  };

  const getActionTitle = () => {
    switch (actionType) {
      case 'delete': return 'Delete Student';
      case 'activate': return 'Activate Student';
      case 'deactivate': return 'Deactivate Student';
      default: return '';
    }
  };

  const getActionDescription = () => {
    switch (actionType) {
      case 'delete': return 'This action cannot be undone. This will permanently delete the student.';
      case 'activate': return 'This will reactivate the student and restore their access.';
      case 'deactivate': return 'This will deactivate the student and restrict their access.';
      default: return '';
    }
  };

  const getAdminByApiKey = (apiKey: string) => admins.find(admin => admin.api_key === apiKey);

  const getStudentsByAdmin = (): GroupedStudents[] => {
    const grouped: { [key: string]: GroupedStudents } = {};
    filteredStudents.forEach(student => {
      const admin = getAdminByApiKey(student.api_key);
      if (admin) {
        if (!grouped[admin.api_key]) grouped[admin.api_key] = { admin, students: [] };
        grouped[admin.api_key].students.push(student);
      }
    });
    return Object.values(grouped);
  };

  if (loading) return (
    <Layout title="Students Management" subtitle="Manage students across all schools">
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    </Layout>
  );

  const groupedStudents = getStudentsByAdmin();

  return (
    <Layout title="Students Management" subtitle="Manage students across all schools">
      <div className="space-y-6">
        {/* Refresh Button */}
        <div className="flex items-center justify-between">
          <Button onClick={fetchData} variant="outline" disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} /> Refresh Data
          </Button>
        </div>

        {/* Admin Filter */}
        <Card>
          <CardHeader><CardTitle>Filter by Admin/School</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedAdmin === null ? 'default' : 'outline'}
                onClick={() => setSelectedAdmin(null)}
                size="sm"
              >
                All Schools ({allStudents.length} students)
              </Button>
              {admins.map(admin => {
                const studentCount = allStudents.filter(s => s.api_key === admin.api_key).length;
                return (
                  <Button
                    key={admin.id}
                    variant={selectedAdmin?.id === admin.id ? 'default' : 'outline'}
                    onClick={() => setSelectedAdmin(admin)}
                    size="sm"
                  >
                    {admin.schoolname} ({studentCount} students)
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
                {selectedAdmin ? `Students in ${selectedAdmin.schoolname}` : 'Total Students'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredStudents.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Students</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {filteredStudents.filter(student => student.active).length}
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
              <div className="text-2xl font-bold">{selectedAdmin ? 1 : groupedStudents.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Students Display */}
        <div className="space-y-6">
          {groupedStudents.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <GraduationCap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {selectedAdmin ? `No students found for ${selectedAdmin.schoolname}` : 'No students found'}
                </p>
              </CardContent>
            </Card>
          ) : (
            groupedStudents.map(group => (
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
                      <Badge variant="outline">{group.students.length} Students</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {group.students.map(student => (
                      <div
                        key={student.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                            <GraduationCap className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="font-medium">{student.name}</h4>
                            <p className="text-sm text-muted-foreground">{student.email}</p>
                            {student.class && <p className="text-xs text-muted-foreground">Class: {student.class}</p>}
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge variant={student.active ? 'default' : 'secondary'}>
                            {student.active ? 'Active' : 'Inactive'}
                          </Badge>
                          <p className="text-xs text-muted-foreground">
                            {new Date(student.created_at).toLocaleDateString()}
                          </p>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {student.active ? (
                                <DropdownMenuItem
                                  onClick={() => {
                                    setSelectedStudent(student);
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
                                    setSelectedStudent(student);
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
                                  setSelectedStudent(student);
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
        <AlertDialog open={!!selectedStudent && !!actionType}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{getActionTitle()}</AlertDialogTitle>
              <AlertDialogDescription>{getActionDescription()}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  setSelectedStudent(null);
                  setActionType(null);
                }}
              >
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
