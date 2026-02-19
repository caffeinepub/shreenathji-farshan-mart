import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import AnimatedPage from '../components/AnimatedPage';
import { UserPlus } from 'lucide-react';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/dashboard' });
    }
  }, [identity, navigate]);

  const handleRegister = async () => {
    try {
      await login();
    } catch (error) {
      console.error('Registration error:', error);
    }
  };

  return (
    <AnimatedPage className="min-h-[calc(100vh-4rem)] flex items-center justify-center pattern-bg py-12">
      <div className="container max-w-md">
        <Card className="shadow-cultural-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gradient">Create Account</CardTitle>
            <CardDescription className="text-base">
              Register with Internet Identity to start your farsan journey
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
              <h4 className="font-semibold">What is Internet Identity?</h4>
              <p className="text-sm text-muted-foreground">
                Internet Identity is a secure, blockchain-based authentication system that protects your privacy
                while giving you seamless access to decentralized applications.
              </p>
            </div>
            <div className="space-y-4">
              <Button
                onClick={handleRegister}
                disabled={loginStatus === 'logging-in'}
                className="w-full gradient-primary text-primary-foreground text-lg py-6"
                size="lg"
              >
                <UserPlus className="mr-2 h-5 w-5" />
                {loginStatus === 'logging-in' ? 'Creating Account...' : 'Register with Internet Identity'}
              </Button>
            </div>
            <div className="text-center text-sm text-muted-foreground">
              <p>Already have an account?</p>
              <Button
                variant="link"
                onClick={() => navigate({ to: '/login' })}
                className="text-primary"
              >
                Login here
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AnimatedPage>
  );
}
