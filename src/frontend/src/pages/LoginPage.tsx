import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import AnimatedPage from '../components/AnimatedPage';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();

  useEffect(() => {
    if (identity) {
      navigate({ to: '/dashboard' });
    }
  }, [identity, navigate]);

  const handleLogin = async () => {
    try {
      await login();
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  return (
    <AnimatedPage className="min-h-[calc(100vh-4rem)] flex items-center justify-center pattern-bg py-12">
      <div className="container max-w-md">
        <Card className="shadow-cultural-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gradient">Welcome Back</CardTitle>
            <CardDescription className="text-base">
              Login to access your account and start ordering delicious farsan items
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <Button
                onClick={handleLogin}
                disabled={loginStatus === 'logging-in'}
                className="w-full gradient-primary text-primary-foreground text-lg py-6"
                size="lg"
              >
                <LogIn className="mr-2 h-5 w-5" />
                {loginStatus === 'logging-in' ? 'Logging in...' : 'Login with Internet Identity'}
              </Button>
            </div>
            <div className="text-center text-sm text-muted-foreground">
              <p>Don't have an account?</p>
              <Button
                variant="link"
                onClick={() => navigate({ to: '/register' })}
                className="text-primary"
              >
                Register here
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AnimatedPage>
  );
}
