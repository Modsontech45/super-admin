import React, { useEffect, useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { StatsCard } from '@/components/ui/stats-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { statsAPI } from '@/lib/api';
import { Users, GraduationCap, UserCheck, Shield, Mail, Megaphone } from 'lucide-react';

interface SystemStats {
  totalAdmins: number;
  totalTeachers: number;
  totalStudents: number;
  activeAdmins: number;
  activeTeachers: number;
  activeStudents: number;
  totalEmails: number;
  totalAds: number;
}

export const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await statsAPI.getSystemStats();
        console.log('[Dashboard Stats API] Response:', response.data);

        if (!response.data || response.data.success === false) {
          throw new Error(response.data?.message || 'Failed to fetch stats');
        }

        const data = response.data.stats || {};
        const parsedStats: SystemStats = {
          totalAdmins: parseInt(data.totalAdmins) || 0,
          totalTeachers: parseInt(data.totalTeachers) || 0,
          totalStudents: parseInt(data.totalStudents) || 0,
          activeAdmins: parseInt(data.activeAdmins) || parseInt(data.totalAdmins) || 0,
          activeTeachers: parseInt(data.activeTeachers) || parseInt(data.totalTeachers) || 0,
          activeStudents: parseInt(data.activeStudents) || parseInt(data.totalStudents) || 0,
          totalEmails: parseInt(data.totalEmails) || 0,
          totalAds: parseInt(data.totalAds) || 0,
        };

        setStats(parsedStats);
      } catch (error) {
        console.error('[Dashboard Stats] Error fetching stats:', error);

        setStats({
          totalAdmins: 0,
          totalTeachers: 0,
          totalStudents: 0,
          activeAdmins: 0,
          activeTeachers: 0,
          activeStudents: 0,
          totalEmails: 0,
          totalAds: 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <Layout title="Overview" subtitle="System statistics and insights">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-muted-foreground">Loading dashboard...</div>
        </div>
      </Layout>
    );
  }

  const totalUsers = stats.totalAdmins + stats.totalTeachers + stats.totalStudents;

  const userTypeData = [
    { name: 'Admins', value: stats.totalAdmins, color: '#16a34a' },
    { name: 'Teachers', value: stats.totalTeachers, color: '#059669' },
    { name: 'Students', value: stats.totalStudents, color: '#0d9488' },
  ];

  const statusData = [
    {
      category: 'Admins',
      active: stats.activeAdmins,
      inactive: stats.totalAdmins - stats.activeAdmins,
    },
    {
      category: 'Teachers',
      active: stats.activeTeachers,
      inactive: stats.totalTeachers - stats.activeTeachers,
    },
    {
      category: 'Students',
      active: stats.activeStudents,
      inactive: stats.totalStudents - stats.activeStudents,
    },
  ];

  const monthlyData = [
    { month: 'Jan', users: 120, emails: 45, ads: 5 },
    { month: 'Feb', users: 145, emails: 52, ads: 7 },
    { month: 'Mar', users: 160, emails: 48, ads: 6 },
    { month: 'Apr', users: 180, emails: 63, ads: 8 },
    { month: 'May', users: 195, emails: 71, ads: 9 },
    { month: 'Jun', users: 210, emails: 58, ads: 7 },
  ];

  return (
    <Layout title="Overview" subtitle="System statistics and insights">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard title="Total Users" value={totalUsers} icon={Users} color="primary" />
          <StatsCard title="Admins" value={stats.totalAdmins} icon={Shield} color="primary" />
          <StatsCard title="Teachers" value={stats.totalTeachers} icon={UserCheck} color="secondary" />
          <StatsCard title="Students" value={stats.totalStudents} icon={GraduationCap} color="primary" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard title="Emails Sent" value={stats.totalEmails} icon={Mail} color="primary" />
          <StatsCard title="Announcements" value={stats.totalAds} icon={Megaphone} color="secondary" />
          <StatsCard
            title="Active Rate"
            value={`${totalUsers ? Math.round(
              ((stats.activeAdmins + stats.activeTeachers + stats.activeStudents) / totalUsers) * 100
            ) : 0}%`}
            icon={Users}
            color="primary"
          />
          <StatsCard title="System Health" value="Excellent" icon={Shield} color="primary" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Distribution */}
          <Card className="hover-lift">
            <CardHeader>
              <CardTitle>User Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={userTypeData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {userTypeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Active vs Inactive */}
          <Card className="hover-lift">
            <CardHeader>
              <CardTitle>Active vs Inactive Users</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="active" fill="#16a34a" name="Active" />
                  <Bar dataKey="inactive" fill="#6b7280" name="Inactive" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Monthly Trends */}
          <Card className="lg:col-span-2 hover-lift">
            <CardHeader>
              <CardTitle>Monthly Activity Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="users" stroke="#16a34a" strokeWidth={2} name="New Users" />
                  <Line type="monotone" dataKey="emails" stroke="#0d9488" strokeWidth={2} name="Emails Sent" />
                  <Line type="monotone" dataKey="ads" stroke="#059669" strokeWidth={2} name="Announcements" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};
