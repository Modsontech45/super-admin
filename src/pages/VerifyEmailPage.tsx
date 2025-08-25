import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { authAPI } from '@/lib/api';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export const VerifyEmailPage: React.FC = () => {
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();
  const { toast } = useToast();
  const [verificationStatus, setVerificationStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      if (!token) {
        setVerificationStatus('error');
        setErrorMessage('Invalid verification link');
        return;
      }

      try {
        const response = await authAPI.verifyEmail(token);
        
        if (response.data.success === false) {
          throw new Error(response.data.message || 'Verification failed');
        }
        
        setVerificationStatus('success');
        toast({
          title: 'Email verified successfully',
          description: response.data.message || 'Your account has been activated. You can now sign in.',
        });
      } catch (error: any) {
        setVerificationStatus('error');
        
        let errorMessage = 'Verification failed';
        if (error.response?.data?.success === false) {
          errorMessage = error.response.data.message;
        } else if (error.message) {
          errorMessage = error.message;
        }
        
        setErrorMessage(errorMessage);
        toast({
          title: 'Verification failed',
          description: errorMessage,
          variant: 'destructive',
        });
      }
    };

    verifyEmail();
  }, [token, toast]);

  const handleContinue = () => {
    navigate('/login');
  };

  if (verificationStatus === 'loading') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md glass-effect">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-center">
              Verifying Email
            </CardTitle>
            <p className="text-muted-foreground text-center text-sm">
              Please wait while we verify your email address...
            </p>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (verificationStatus === 'success') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md glass-effect hover-lift">
          <CardHeader className="space-y-1">
            <div className="flex items-center justify-center mb-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <CheckCircle className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-center">
              Email Verified!
            </CardTitle>
            <p className="text-muted-foreground text-center text-sm">
              Your super admin account has been successfully verified and activated.
            </p>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Button 
                onClick={handleContinue}
                className="w-full"
              >
                Continue to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md glass-effect hover-lift">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10">
              <XCircle className="h-6 w-6 text-destructive" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-center">
            Verification Failed
          </CardTitle>
          <p className="text-muted-foreground text-center text-sm">
            {errorMessage || 'Unable to verify your email address'}
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Link to="/signup">
              <Button className="w-full">
                Try Signing Up Again
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="outline" className="w-full">
                Back to Login
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};