import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useIsCallerAdmin, useGetAllOrders, useUpdateOrderStatus } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { toast } from 'sonner';
import { OrderStatus } from '../backend';
import type { Order } from '../backend';
import { Badge } from '@/components/ui/badge';

export default function ManageOrdersPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: isAdmin = false, isLoading } = useIsCallerAdmin();
  const { data: orders = [] } = useGetAllOrders();
  const updateStatus = useUpdateOrderStatus();
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/login' });
    } else if (!isLoading && !isAdmin) {
      navigate({ to: '/' });
    }
  }, [identity, isAdmin, isLoading, navigate]);

  const filteredOrders = orders.filter((order) =>
    order.id.toString().includes(searchQuery) ||
    order.customerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStatusChange = async (orderId: bigint, statusValue: string) => {
    try {
      const orderStatus = OrderStatus[statusValue as keyof typeof OrderStatus];
      await updateStatus.mutateAsync({ orderId, status: orderStatus });
      toast.success('Order status updated');
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  const getStatusString = (status: OrderStatus): string => {
    return status.toString();
  };

  const getStatusColor = (status: OrderStatus) => {
    const statusStr = getStatusString(status);
    switch (statusStr) {
      case 'pending': return 'bg-yellow-500';
      case 'processing': return 'bg-blue-500';
      case 'shipped': return 'bg-purple-500';
      case 'delivered': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  if (!identity || !isAdmin) return null;

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 text-gradient">Manage Orders</h1>
          <p className="text-muted-foreground text-lg">View and update order status</p>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by order ID or customer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const statusStr = getStatusString(order.status);
            return (
              <Card key={order.id.toString()} className="shadow-cultural">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>Order #{order.id.toString()}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Customer: {order.customerName}
                      </p>
                    </div>
                    <Badge className={getStatusColor(order.status)}>
                      {statusStr}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm font-medium">Items:</p>
                      <ul className="text-sm text-muted-foreground">
                        {order.items.map((item, idx) => (
                          <li key={idx}>
                            {item.product.name} x {item.quantity.toString()}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm font-medium">Total: ₹{order.totalAmount.toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">
                        Date: {new Date(Number(order.createdAt) / 1000000).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Payment: {order.paymentMethod}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium">Update Status:</label>
                    <Select
                      value={statusStr}
                      onValueChange={(value) => handleStatusChange(order.id, value)}
                    >
                      <SelectTrigger className="w-[180px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg">No orders found</p>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
