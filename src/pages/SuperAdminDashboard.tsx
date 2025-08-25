
import React, { useEffect, useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { fetchAllStudentsGrouped, fetchAllTeachersGrouped } from '@/lib/api';
import { 
  Shield, 
  Users, 
  GraduationCap, 
  Search, 
  Copy, 
  Download,
  RefreshCw,
  Loader2,
  CheckSquare,
  Square,
  Eye,
  ChevronDown,
  School
} from 'lucide-react';

interface Admin {
  id: string;
  username: string;
  email: string;
  schoolname: string;
  api_key?: string;
  active: boolean;
  created_at: string;
}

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

export const SuperAdminDashboard: React.FC = () => {
  // Initialize all arrays as empty arrays to prevent filter errors
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [allTeachers, setAllTeachers] = useState<Teacher[]>([]);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  
  // Search states
  const [teacherSearch, setTeacherSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  
  // Selection states
  const [selectedTeachers, setSelectedTeachers] = useState<Set<string>>(new Set());
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set());
  
  // Mobile states
  const [activeTab, setActiveTab] = useState('teachers');
  const [showFilters, setShowFilters] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();

  }, []);

useEffect(() => {
  if (!selectedAdmin) {
    setFilteredTeachers(allTeachers || []);
    setFilteredStudents(allStudents || []);
    setSelectedTeachers(new Set());
    setSelectedStudents(new Set());
    return;
  }

  const adminApiKey = selectedAdmin.api_key;
  console.log('[Selected Admin] API Key:', adminApiKey);

  // Filter teachers
  const teachersForAdmin = (allTeachers || []).filter(t => t.api_key === adminApiKey);
  // Filter students
  const studentsForAdmin = (allStudents || []).filter(s => s.api_key === adminApiKey);
  console.log('All students API keys:', allStudents.map(s => s.api_key));


  console.log('[Filtered Teachers]', teachersForAdmin);
  console.log('[Filtered Students]', studentsForAdmin);

  setFilteredTeachers(teachersForAdmin);
  setFilteredStudents(studentsForAdmin);

  // Clear selections when changing admin
  setSelectedTeachers(new Set());
  setSelectedStudents(new Set());
}, [selectedAdmin, allTeachers, allStudents]);


const fetchData = async () => {
  setLoading(true);
  setError(null);

  try {
    // Fetch teachers and students concurrently with error handling
    const [teachersResponse, studentsResponse] = await Promise.all([
      fetchAllTeachersGrouped().catch(err => {
        console.error('[Fetch Teachers] Error:', err);
        return { admins: [], teachers: [] };
      }),
      fetchAllStudentsGrouped().catch(err => {
        console.error('[Fetch Students] Error:', err);
        return { admins: [], students: [] };
      })
    ]);

    // Log raw responses
    console.log('[Raw Teachers Response]', teachersResponse);
    console.log('[Raw Students Response]', studentsResponse);

    // Extract admins and teachers safely
    const adminsData = Array.isArray(teachersResponse?.admins) ? teachersResponse.admins : [];
    const teachersData = Array.isArray(teachersResponse?.teachers) ? teachersResponse.teachers : [];

    // Extract students safely, handling nested structure
    let studentsData: Student[] = [];
    if (Array.isArray(studentsResponse?.students?.students)) {
      // API returns { students: { students: [...] } }
      studentsData = studentsResponse.students.students;
    } else if (Array.isArray(studentsResponse?.students)) {
      studentsData = studentsResponse.students;
    } else if (Array.isArray(studentsResponse)) {
      studentsData = studentsResponse;
    } else {
      console.warn('[Fetch Students] Unexpected structure:', studentsResponse);
    }

    // Log API keys for debugging
    console.log('All Teachers API Keys:', teachersData.map(t => t.api_key));
    console.log('All Students API Keys:', studentsData.map(s => s.api_key));

    // Set state
    setAdmins(adminsData);
    setAllTeachers(teachersData);
    setAllStudents(studentsData);

    console.log(
      '[Set Data] Admins:', adminsData.length,
      'Teachers:', teachersData.length,
      'Students:', studentsData.length
    );

    // Optional: log full filtered data per admin for debugging
    if (selectedAdmin) {
      const adminKey = selectedAdmin.api_key;
      console.log('[Selected Admin] API Key:', adminKey);
      console.log(
        '[Filtered Teachers]',
        teachersData.filter(t => t.api_key === adminKey)
      );
      console.log(
        '[Filtered Students]',
        studentsData.filter(s => s.api_key === adminKey)
      );
    }
  } catch (error: any) {
    console.error('[Fetch Data] Error:', error);

    const errorMessage =
      error.response?.data?.message || error.message || 'Failed to fetch dashboard data. Please try again.';

    setError(errorMessage);

    toast({
      title: 'Error',
      description: errorMessage,
      variant: 'destructive',
    });
  } finally {
    setLoading(false);
  }
};



// --- Filtered display helpers ---
const getFilteredTeachersForDisplay = () => {
  return (filteredTeachers || []).filter(t =>
    (t.name || '').toLowerCase().includes(teacherSearch.toLowerCase()) ||
    (t.email || '').toLowerCase().includes(teacherSearch.toLowerCase())
  );
};

const getFilteredStudentsForDisplay = () => {
  return (filteredStudents || []).filter(s =>
    (s.name || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.email || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
    (s.class || '').toLowerCase().includes(studentSearch.toLowerCase())
  );
};

// --- Selection handlers ---
const handleTeacherSelect = (teacherId: string, checked: boolean) => {
  const updated = new Set(selectedTeachers);
  checked ? updated.add(teacherId) : updated.delete(teacherId);
  setSelectedTeachers(updated);
};

const handleStudentSelect = (studentId: string, checked: boolean) => {
  const updated = new Set(selectedStudents);
  checked ? updated.add(studentId) : updated.delete(studentId);
  setSelectedStudents(updated);
};

// --- Select all / toggle ---
const handleSelectAllTeachers = () => {
  const displayed = getFilteredTeachersForDisplay();
  const allSelected = selectedTeachers.size === displayed.length && displayed.length > 0;
  setSelectedTeachers(allSelected ? new Set() : new Set(displayed.map(t => t.id)));
};

const handleSelectAllStudents = () => {
  const displayed = getFilteredStudentsForDisplay();
  const allSelected = selectedStudents.size === displayed.length && displayed.length > 0;
  setSelectedStudents(allSelected ? new Set() : new Set(displayed.map(s => s.id)));
};


  const getSelectedEmails = () => {
    const teacherEmails = Array.isArray(allTeachers) 
      ? allTeachers
          .filter(t => selectedTeachers.has(t.id))
          .map(t => t.email)
          .filter(email => email) // Remove empty emails
      : [];
    
    const studentEmails = Array.isArray(allStudents)
      ? allStudents
          .filter(s => selectedStudents.has(s.id))
          .map(s => s.email)
          .filter(email => email) // Remove empty emails
      : [];
    
    return [...teacherEmails, ...studentEmails];
  };

  const copyEmails = () => {
    const emails = getSelectedEmails();
    if (emails.length === 0) {
      toast({
        title: 'No Selection',
        description: 'Please select some teachers or students first.',
        variant: 'destructive',
      });
      return;
    }
    
    navigator.clipboard.writeText(emails.join(', '));
    toast({
      title: 'Copied!',
      description: `${emails.length} email addresses copied to clipboard.`,
    });
  };

  const exportEmails = () => {
    const emails = getSelectedEmails();
    if (emails.length === 0) {
      toast({
        title: 'No Selection',
        description: 'Please select some teachers or students first.',
        variant: 'destructive',
      });
      return;
    }
    
    const blob = new Blob([emails.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'selected_emails.txt';
    a.click();
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Exported!',
      description: `${emails.length} email addresses exported to file.`,
    });
  };

  if (loading) {
    return (
      <Layout title="Super Admin Dashboard" subtitle="Manage all admins, teachers, and students">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  const displayedTeachers = getFilteredTeachersForDisplay();
  const displayedStudents = getFilteredStudentsForDisplay();

  // Mobile Admin Info Sheet
  const AdminInfoSheet = () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <Eye className="h-4 w-4 mr-2" />
          View Details
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[300px] sm:w-[400px]">
        <SheetHeader>
          <SheetTitle className="flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>Admin Details</span>
          </SheetTitle>
          <SheetDescription>
            {selectedAdmin ? `Details for ${selectedAdmin.schoolname}` : 'System overview'}
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          {selectedAdmin ? (
            <>
              <div className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{selectedAdmin.username}</h3>
                  <p className="text-sm text-muted-foreground">{selectedAdmin.email}</p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">School:</span>
                  <span className="text-sm font-medium">{selectedAdmin.schoolname}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">Status:</span>
                  <Badge variant={selectedAdmin.active ? 'default' : 'secondary'} className="text-xs">
                    {selectedAdmin.active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">Teachers:</span>
                  <Badge variant="secondary">{filteredTeachers.length}</Badge>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">Students:</span>
                  <Badge variant="secondary">{filteredStudents.length}</Badge>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">Created:</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(selectedAdmin.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">System Overview</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">Total Admins:</span>
                  <Badge variant="outline">{admins.length}</Badge>
                </div>
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-sm text-muted-foreground">Total Teachers:</span>
                  <Badge variant="outline">{allTeachers.length}</Badge>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">Total Students:</span>
                  <Badge variant="outline">{allStudents.length}</Badge>
                </div>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );

  return (
    <Layout title="Super Admin Dashboard" subtitle="Manage all admins, teachers, and students">
      <div className="space-y-4 lg:space-y-6">
        {/* Mobile Header */}
        <div className="flex flex-col space-y-4 lg:hidden">
          {/* Admin Selector */}
          <div className="flex items-center space-x-2">
            <div className="flex-1">
              <Select
                value={selectedAdmin?.id || 'all'}
                onValueChange={(value) => {
                  if (value === 'all') {
                    setSelectedAdmin(null);
                  } else {
                    const admin = admins.find(a => a.id === value);
                    setSelectedAdmin(admin || null);
                  }
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select School" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    <div className="flex items-center space-x-2">
                      <School className="h-4 w-4" />
                      <span>All Schools</span>
                    </div>
                  </SelectItem>
                  {admins.map((admin) => {
                    const teacherCount = allTeachers.filter(t => t.api_key === admin.api_key).length;
                    const studentCount = allStudents.filter(s => s.api_key === admin.api_key).length;
                    return (
                      <SelectItem key={admin.id} value={admin.id}>
                        <div className="flex flex-col">
                          <span className="font-medium">{admin.schoolname}</span>
                          <span className="text-xs text-muted-foreground">
                            {teacherCount}T, {studentCount}S
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <AdminInfoSheet />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Button onClick={fetchData} variant="outline" size="sm" disabled={loading}>
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
              <Button onClick={copyEmails} variant="outline" size="sm">
                <Copy className="h-4 w-4" />
                <span className="ml-1 hidden sm:inline">({getSelectedEmails().length})</span>
              </Button>
            </div>
            <Button onClick={exportEmails} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-1" />
              <span className="hidden sm:inline">Export</span>
            </Button>
          </div>
        </div>

        {/* Desktop Header */}
        <div className="hidden lg:flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="min-w-[300px]">
              <Select
                value={selectedAdmin?.id || 'all'}
                onValueChange={(value) => {
                  if (value === 'all') {
                    setSelectedAdmin(null);
                  } else {
                    const admin = admins.find(a => a.id === value);
                    setSelectedAdmin(admin || null);
                  }
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Admin/School" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">
                    All Schools ({allTeachers.length + allStudents.length} total)
                  </SelectItem>
                  {admins.map((admin) => {
                    const teacherCount = allTeachers.filter(t => t.api_key === admin.api_key).length;
                    const studentCount = allStudents.filter(s => s.api_key === admin.api_key).length;
                    return (
                      <SelectItem key={admin.id} value={admin.id}>
                        {admin.schoolname} ({teacherCount}T, {studentCount}S)
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={fetchData} variant="outline" disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh Data
            </Button>
          </div>
          
          <div className="flex items-center space-x-2">
            <Button onClick={copyEmails} variant="outline" size="sm">
              <Copy className="h-4 w-4 mr-2" />
              Copy Emails ({getSelectedEmails().length})
            </Button>
            <Button onClick={exportEmails} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Emails
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card className="hover-lift">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Shield className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    {selectedAdmin ? selectedAdmin.schoolname : 'All Schools'}
                  </p>
                  <p className="text-lg font-bold">
                    {selectedAdmin ? '1 Admin' : `${admins.length} Admins`}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hover-lift">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Teachers</p>
                  <p className="text-lg font-bold">{filteredTeachers.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="hover-lift sm:col-span-2 lg:col-span-1">
            <CardContent className="p-4">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                  <GraduationCap className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Students</p>
                  <p className="text-lg font-bold">{filteredStudents.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Desktop Layout */}
        <div className="hidden lg:grid grid-cols-12 gap-6 h-[700px]">
          {/* Left Panel - Admin Info */}
          <div className="col-span-3">
            <Card className="h-full">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="h-5 w-5" />
                  <span>Selected Admin</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedAdmin ? (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                        <Shield className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{selectedAdmin.username}</h3>
                        <p className="text-sm text-muted-foreground">{selectedAdmin.email}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">School:</span>
                        <span className="text-sm font-medium">{selectedAdmin.schoolname}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Status:</span>
                        <Badge variant={selectedAdmin.active ? 'default' : 'secondary'} className="text-xs">
                          {selectedAdmin.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Teachers:</span>
                        <Badge variant="secondary">{filteredTeachers.length}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Students:</span>
                        <Badge variant="secondary">{filteredStudents.length}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Created:</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(selectedAdmin.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Shield className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">Select an admin from the dropdown to view details</p>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Admins:</span>
                        <Badge variant="outline">{admins.length}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Teachers:</span>
                        <Badge variant="outline">{allTeachers.length}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">Total Students:</span>
                        <Badge variant="outline">{allStudents.length}</Badge>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Tables */}
          <div className="col-span-9 space-y-6">
            {/* Teachers Table */}
            <Card className="h-[320px]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <Users className="h-5 w-5" />
                    <span>
                      Teachers ({displayedTeachers.length})
                      {selectedAdmin && ` - ${selectedAdmin.schoolname}`}
                    </span>
                  </CardTitle>
                  <Button
                    onClick={handleSelectAllTeachers}
                    variant="outline"
                    size="sm"
                    disabled={displayedTeachers.length === 0}
                  >
                    {selectedTeachers.size === displayedTeachers.length ? (
                      <CheckSquare className="h-4 w-4 mr-2" />
                    ) : (
                      <Square className="h-4 w-4 mr-2" />
                    )}
                    Select All
                  </Button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search teachers..."
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-auto h-[200px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectedTeachers.size === displayedTeachers.length && displayedTeachers.length > 0}
                            onCheckedChange={handleSelectAllTeachers}
                          />
                        </TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayedTeachers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            {selectedAdmin ? 'No teachers found for this admin' : 'Select an admin to view teachers'}
                          </TableCell>
                        </TableRow>
                      ) : (
                        displayedTeachers.map((teacher) => (
                          <TableRow key={teacher.id}>
                            <TableCell>
                              <Checkbox
                                checked={selectedTeachers.has(teacher.id)}
                                onCheckedChange={(checked) => handleTeacherSelect(teacher.id, checked as boolean)}
                              />
                            </TableCell>
                            <TableCell className="font-medium">{teacher.name || 'N/A'}</TableCell>
                            <TableCell>{teacher.email || 'N/A'}</TableCell>
                            <TableCell>{teacher.subject || 'N/A'}</TableCell>
                            <TableCell>
                              <Badge variant={teacher.active ? 'default' : 'secondary'}>
                                {teacher.active ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(teacher.created_at).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* Students Table */}
            <Card className="h-[320px]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <GraduationCap className="h-5 w-5" />
                    <span>
                      Students ({displayedStudents.length})
                      {selectedAdmin && ` - ${selectedAdmin.schoolname}`}
                    </span>
                  </CardTitle>
                  <Button
                    onClick={handleSelectAllStudents}
                    variant="outline"
                    size="sm"
                    disabled={displayedStudents.length === 0}
                  >
                    {selectedStudents.size === displayedStudents.length ? (
                      <CheckSquare className="h-4 w-4 mr-2" />
                    ) : (
                      <Square className="h-4 w-4 mr-2" />
                    )}
                    Select All
                  </Button>
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search students..."
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-auto h-[200px]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">
                          <Checkbox
                            checked={selectedStudents.size === displayedStudents.length && displayedStudents.length > 0}
                            onCheckedChange={handleSelectAllStudents}
                          />
                        </TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Class</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Created</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {displayedStudents.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                            {selectedAdmin ? 'No students found for this admin' : 'Select an admin to view students'}
                          </TableCell>
                        </TableRow>
                      ) : (
                        displayedStudents.map((student) => (
                          <TableRow key={student.id}>
                            <TableCell>
                              <Checkbox
                                checked={selectedStudents.has(student.id)}
                                onCheckedChange={(checked) => handleStudentSelect(student.id, checked as boolean)}
                              />
                            </TableCell>
                            <TableCell className="font-medium">{student.name || 'N/A'}</TableCell>
                            <TableCell>{student.email || 'N/A'}</TableCell>
                            <TableCell>{student.class || 'N/A'}</TableCell>
                            <TableCell>
                              <Badge variant={student.active ? 'default' : 'secondary'}>
                                {student.active ? 'Active' : 'Inactive'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(student.created_at).toLocaleDateString()}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Mobile Layout - Tabs */}
        <div className="lg:hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="teachers" className="flex items-center space-x-2">
                <Users className="h-4 w-4" />
                <span>Teachers ({displayedTeachers.length})</span>
              </TabsTrigger>
              <TabsTrigger value="students" className="flex items-center space-x-2">
                <GraduationCap className="h-4 w-4" />
                <span>Students ({displayedStudents.length})</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="teachers" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={handleSelectAllTeachers}
                        variant="outline"
                        size="sm"
                        disabled={displayedTeachers.length === 0}
                      >
                        {selectedTeachers.size === displayedTeachers.length ? (
                          <CheckSquare className="h-4 w-4" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        {selectedTeachers.size} selected
                      </span>
                    </div>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search teachers..."
                      value={teacherSearch}
                      onChange={(e) => setTeacherSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {displayedTeachers.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {selectedAdmin ? 'No teachers found for this admin' : 'Select an admin to view teachers'}
                    </div>
                  ) : (
                    <div className="space-y-2 p-4">
                      {displayedTeachers.map((teacher) => (
                        <div
                          key={teacher.id}
                          className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <Checkbox
                            checked={selectedTeachers.has(teacher.id)}
                            onCheckedChange={(checked) => handleTeacherSelect(teacher.id, checked as boolean)}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium truncate">{teacher.name || 'N/A'}</h4>
                              <Badge variant={teacher.active ? 'default' : 'secondary'} className="text-xs">
                                {teacher.active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{teacher.email || 'N/A'}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-muted-foreground">
                                {teacher.subject || 'No subject'}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(teacher.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="students" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        onClick={handleSelectAllStudents}
                        variant="outline"
                        size="sm"
                        disabled={displayedStudents.length === 0}
                      >
                        {selectedStudents.size === displayedStudents.length ? (
                          <CheckSquare className="h-4 w-4" />
                        ) : (
                          <Square className="h-4 w-4" />
                        )}
                      </Button>
                      <span className="text-sm text-muted-foreground">
                        {selectedStudents.size} selected
                      </span>
                    </div>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search students..."
                      value={studentSearch}
                      onChange={(e) => setStudentSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {displayedStudents.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {selectedAdmin ? 'No students found for this admin' : 'Select an admin to view students'}
                    </div>
                  ) : (
                    <div className="space-y-2 p-4">
                      {displayedStudents.map((student) => (
                        <div
                          key={student.id}
                          className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                        >
                          <Checkbox
                            checked={selectedStudents.has(student.id)}
                            onCheckedChange={(checked) => handleStudentSelect(student.id, checked as boolean)}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h4 className="font-medium truncate">{student.name || 'N/A'}</h4>
                              <Badge variant={student.active ? 'default' : 'secondary'} className="text-xs">
                                {student.active ? 'Active' : 'Inactive'}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{student.email || 'N/A'}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-muted-foreground">
                                {student.class || 'No class'}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(student.created_at).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
};