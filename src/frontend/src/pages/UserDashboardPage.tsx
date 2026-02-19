import { useEffect } from 'react';
import { useNavigate, Link } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetMyOrders, useGetWishlist, useGetCallerUserProfile } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, Heart, User, ShoppingBag } from 'lucide-react';

export default function UserDashboardPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: orders = [] } = useGetMyOrders();
  const { data: wishlist = [] } = useGetWishlist();
  const { data: profile } = useGetCallerUserProfile();

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/login' });
    }
  }, [identity, navigate]);

  if (!identity) return null;

  const recentOrders = orders.slice(0, 5);

  const getStatusString = (status: any): string => {
    return status.toString();
  };

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gradient">Welcome back, {profile?.name || 'User'}!</h1>
          <p className="text-muted-foreground text-lg">Manage your orders and account</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-cultural">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{orders.length}</div>
            </CardContent>
          </Card>

          <Card className="shadow-cultural">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Wishlist Items</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{wishlist.length}</div>
            </CardContent>
          </Card>

          <Card className="shadow-cultural">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Profile</CardTitle>
              <User className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Link to="/profile">
                <Button variant="outline" className="w-full">View Profile</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card className="shadow-cultural-lg">
          <CardHeader>
            <CardTitle className="text-2xl">Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length > 0 ? (
              <div className="space-y-4">
                {recentOrders.map((order) => (
                  <div key={order.id.toString()} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <ShoppingBag className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-semibold">Order #{order.id.toString()}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.items.length} items • ₹{order.totalAmount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium capitalize">{getStatusString(order.status)}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(Number(order.createdAt) / 1000000).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No orders yet</p>
                <Button onClick={() => navigate({ to: '/products' })} className="mt-4 gradient-primary text-primary-foreground">
                  Start Shopping
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AnimatedPage>
  );
}
