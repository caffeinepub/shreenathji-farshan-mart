import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AnimatedPage from '../components/AnimatedPage';
import { Info } from 'lucide-react';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  return (
    <AnimatedPage className="min-h-[calc(100vh-4rem)] flex items-center justify-center pattern-bg py-12">
      <div className="container max-w-md">
        <Card className="shadow-cultural-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gradient">Account Recovery</CardTitle>
            <CardDescription className="text-base">
              Information about recovering your Internet Identity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-accent/10 border border-accent/20 p-4 rounded-lg space-y-3">
              <div className="flex items-start gap-3">
                <Info className="h-5 w-5 text-accent mt-0.5 flex-shrink-0" />
                <div className="space-y-2">
                  <h4 className="font-semibold">Internet Identity Recovery</h4>
                  <p className="text-sm text-muted-foreground">
                    Internet Identity uses a secure recovery mechanism. If you've lost access to your account,
                    you can recover it using the recovery phrase or recovery device you set up during registration.
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold">Recovery Steps:</h4>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                <li>Visit the Internet Identity website</li>
                <li>Click on "Lost access and want to recover?"</li>
                <li>Follow the recovery process using your recovery phrase or device</li>
                <li>Once recovered, you can access your account again</li>
              </ol>
            </div>
            <div className="space-y-3">
              <Button
                onClick={() => window.open('https://identity.ic0.app', '_blank')}
                className="w-full gradient-primary text-primary-foreground"
              >
                Go to Internet Identity
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate({ to: '/login' })}
                className="w-full"
              >
                Back to Login
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AnimatedPage>
  );
}
