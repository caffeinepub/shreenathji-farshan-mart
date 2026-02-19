import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetOrder } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

export default function OrderConfirmationPage() {
  const { orderId } = useParams({ from: '/order-confirmation/$orderId' });
  const navigate = useNavigate();
  const { data: order } = useGetOrder(BigInt(orderId));

  if (!order) {
    return (
      <AnimatedPage className="py-12 min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </AnimatedPage>
    );
  }

  const getStatusString = (status: any): string => {
    return status.toString();
  };

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container max-w-2xl">
        <div className="text-center mb-8">
          <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-4 animate-scale-in" />
          <h1 className="text-4xl font-bold mb-2 text-gradient">Order Confirmed!</h1>
          <p className="text-muted-foreground text-lg">Thank you for your order</p>
        </div>

        <Card className="shadow-cultural-lg">
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Order ID</p>
              <p className="font-semibold text-lg">#{order.id.toString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <p className="font-semibold capitalize">{getStatusString(order.status)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Items</p>
              {order.items.map((item, idx) => (
                <p key={idx}>{item.product.name} x {item.quantity.toString()}</p>
              ))}
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Amount</p>
              <p className="text-2xl font-bold text-primary">₹{order.totalAmount.toFixed(2)}</p>
            </div>
            <div className="flex gap-4 pt-4">
              <Button onClick={() => navigate({ to: '/dashboard' })} variant="outline" className="flex-1">
                View Orders
              </Button>
              <Button onClick={() => navigate({ to: '/' })} className="flex-1 gradient-primary text-primary-foreground">
                Continue Shopping
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </AnimatedPage>
  );
}
