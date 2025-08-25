import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, ArrowLeft } from 'lucide-react';

interface LocationState {
  email: string;
  type: 'verification' | 'reset';
  message: string;
}

export const EmailSentPage: React.FC = () => {
  const location = useLocation();
  const state = location.state as LocationState;

  const email = state?.email || '';
  const type = state?.type || 'verification';
  const message = state?.message || 'We\'ve sent an email to your address.';

  const getTitle = () => {
    switch (type) {
      case 'verification':
        return 'Check Your Email';
      case 'reset':
        return 'Reset Link Sent';
      default:
        return 'Email Sent';
    }
  };

  const getSubtitle = () => {
    switch (type) {
      case 'verification':
        return 'Verification email sent';
      case 'reset':
        return 'Password reset instructions sent';
      default:
        return 'Email sent successfully';
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md glass-effect hover-lift">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Mail className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-center">
            {getTitle()}
          </CardTitle>
          <p className="text-muted-foreground text-center text-sm">
            {getSubtitle()}
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-muted rounded-lg p-4">
              <p className="text-sm text-muted-foreground mb-2">
                {message}
              </p>
              {email && (
                <p className="text-sm font-medium text-foreground">
                  Email sent to: {email}
                </p>
              )}
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
              <h4 className="text-sm font-medium text-primary mb-2">
                Didn't receive the email?
              </h4>
              <ul className="text-xs text-primary/80 space-y-1">
                <li>• Check your spam or junk folder</li>
                <li>• Make sure the email address is correct</li>
                <li>• Wait a few minutes for delivery</li>
                {type === 'reset' && (
                  <li>• The link expires in 1 hour</li>
                )}
              </ul>
            </div>

            <div className="space-y-2">
              {type === 'reset' && (
                <Link to="/request-password-reset">
                  <Button variant="outline" className="w-full">
                    Send Another Reset Link
                  </Button>
                </Link>
              )}
              
              <Link to="/login">
                <Button 
                  variant={type === 'reset' ? 'default' : 'outline'}
                  className="w-full"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Login
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};