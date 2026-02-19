import { useEffect } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin, useGetProducts, useGetAllOrders, useGetAllUsers } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, ShoppingCart, Users, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: isAdmin = false, isLoading } = useIsCallerAdmin();
  const { data: products = [] } = useGetProducts();
  const { data: orders = [] } = useGetAllOrders();
  const { data: users = [] } = useGetAllUsers();

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/login' });
    } else if (!isLoading && !isAdmin) {
      navigate({ to: '/' });
    }
  }, [identity, isAdmin, isLoading, navigate]);

  if (!identity || !isAdmin) return null;

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gradient">Admin Dashboard</h1>
          <p className="text-muted-foreground text-lg">Manage your store and orders</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-cultural">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Products</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{products.length}</div>
              <Link to="/admin/products">
                <Button variant="link" className="p-0 h-auto text-sm">Manage Products</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="shadow-cultural">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{orders.length}</div>
              <Link to="/admin/orders">
                <Button variant="link" className="p-0 h-auto text-sm">Manage Orders</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="shadow-cultural">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{users.length}</div>
              <Link to="/admin/users">
                <Button variant="link" className="p-0 h-auto text-sm">Manage Users</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="shadow-cultural-lg">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <Settings className="h-6 w-6" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button onClick={() => navigate({ to: '/admin/products' })} className="gradient-primary text-primary-foreground">
                Manage Products
              </Button>
              <Button onClick={() => navigate({ to: '/admin/orders' })} className="gradient-primary text-primary-foreground">
                View Orders
              </Button>
              <Button onClick={() => navigate({ to: '/admin/users' })} className="gradient-primary text-primary-foreground">
                Manage Users
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AnimatedPage>
  );
}
