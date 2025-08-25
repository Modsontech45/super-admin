import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Layout } from '@/components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { emailAPI } from '@/lib/api';
import { Mail, Send, Clock, CheckCircle } from 'lucide-react';

const emailSchema = z.object({
  toGroup: z.string().min(1, 'Please select a recipient group'),
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().min(10, 'Message must be at least 10 characters'),
  schoolname: z.string().optional(),
});

type EmailFormData = z.infer<typeof emailSchema>;

interface EmailLog {
  id: string;
  toGroup: string;
  subject: string;
  body: string;
  sentAt: string;
  schoolname?: string;
}

export const EmailsPage: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [emailLogs] = useState<EmailLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
  });

  const selectedGroup = watch('toGroup');

  useEffect(() => {
    // Email logs endpoint doesn't exist in your backend
    // fetchEmailLogs();
    setLogsLoading(false);
  }, []);

  const fetchEmailLogs = async () => {
    // This endpoint doesn't exist in your backend
    /*
    try {
      const response = await emailAPI.getLogs();
      
      if (response.data.success !== false) {
        setEmailLogs(response.data.emails || []);
      }
    } catch (error) {
      console.error('Error fetching email logs:', error);
    } finally {
      setLogsLoading(false);
    }
    */
  };

  const onSubmit = async (data: EmailFormData) => {
    setIsLoading(true);
    try {
      // Handle school-specific emails
      const emailData = {
        toGroup: data.toGroup === 'school' ? `school:${data.schoolname}` : data.toGroup,
        subject: data.subject,
        body: data.body,
      };
      
      const response = await emailAPI.send(emailData);
      
      if (response.data.success === false) {
        throw new Error(response.data.message || 'Failed to send email');
      }
      
      toast({
        title: 'Email sent successfully',
        description: response.data.message || 'Your email has been sent to the selected recipients',
      });
      reset();
      // fetchEmailLogs(); // Email logs endpoint doesn't exist
    } catch (error: any) {
      let errorMessage = 'Please try again';
      
      if (error.response?.data?.success === false) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: 'Failed to send email',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getRecipientCount = (group: string) => {
    switch (group) {
      case 'admins':
        return '15'; // Mock data
      case 'teachers':
        return '1,250';
      case 'students':
        return '25,000';
      case 'school':
        return '1';
      default:
        return '0';
    }
  };

  return (
    <Layout title="Email Management" subtitle="Send emails and view communication logs">
      <Tabs defaultValue="compose" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="compose" className="flex items-center space-x-2">
            <Mail className="h-4 w-4" />
            <span>Compose Email</span>
          </TabsTrigger>
          <TabsTrigger value="logs" className="flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>Email Logs</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="compose">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Send className="h-5 w-5" />
                <span>Compose New Email</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Recipient Selection */}
                <div className="space-y-2">
                  <Label htmlFor="toGroup">Recipients</Label>
                  <Select
                    onValueChange={(value) => setValue('toGroup', value)}
                    value={selectedGroup}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select recipient group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admins">
                        All Admins ({getRecipientCount('admins')})
                      </SelectItem>
                      <SelectItem value="teachers">
                        All Teachers ({getRecipientCount('teachers')})
                      </SelectItem>
                      <SelectItem value="students">
                        All Students ({getRecipientCount('students')})
                      </SelectItem>
                      <SelectItem value="school">
                        Specific Admin (by school)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.toGroup && (
                    <p className="text-sm text-red-600">{errors.toGroup.message}</p>
                  )}
                </div>

                {/* School Name (if specific admin selected) */}
                {selectedGroup === 'school' && (
                  <div className="space-y-2">
                    <Label htmlFor="schoolname">School Name</Label>
                    <Input
                      id="schoolname"
                      placeholder="Enter school name"
                      {...register('schoolname')}
                      className={errors.schoolname ? 'border-red-500' : ''}
                    />
                    {errors.schoolname && (
                      <p className="text-sm text-red-600">{errors.schoolname.message}</p>
                    )}
                  </div>
                )}

                {/* Subject */}
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    placeholder="Enter email subject"
                    {...register('subject')}
                    className={errors.subject ? 'border-red-500' : ''}
                  />
                  {errors.subject && (
                    <p className="text-sm text-red-600">{errors.subject.message}</p>
                  )}
                </div>

                {/* Message Body */}
                <div className="space-y-2">
                  <Label htmlFor="body">Message</Label>
                  <Textarea
                    id="body"
                    placeholder="Type your message here..."
                    rows={8}
                    {...register('body')}
                    className={errors.body ? 'border-red-500' : ''}
                  />
                  {errors.body && (
                    <p className="text-sm text-red-600">{errors.body.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {isLoading ? 'Sending...' : 'Send Email'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>Email History</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="flex items-center justify-center h-32">
                  <div className="text-gray-500">Loading email logs...</div>
                </div>
              ) : emailLogs.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No emails sent yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {emailLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span className="font-medium text-gray-900">{log.subject}</span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            To: <span className="font-medium">{log.toGroup}</span>
                            {log.schoolname && (
                              <span> ({log.schoolname})</span>
                            )}
                          </p>
                          <p className="text-sm text-gray-500 line-clamp-2">{log.body}</p>
                        </div>
                        <div className="text-xs text-gray-500 ml-4">
                          {new Date(log.sentAt).toLocaleString()}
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
    </Layout>
  );
};