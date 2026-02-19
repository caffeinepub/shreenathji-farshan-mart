import { useEffect, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCart, useGetCartTotal, useCreateOrder, useGetCallerUserProfile } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: cartItems = [] } = useGetCart();
  const { data: cartTotal = 0 } = useGetCartTotal();
  const { data: profile } = useGetCallerUserProfile();
  const createOrder = useCreateOrder();
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/login' });
    } else if (cartItems.length === 0) {
      navigate({ to: '/cart' });
    } else if (profile) {
      setDeliveryAddress(profile.address);
    }
  }, [identity, cartItems, profile, navigate]);

  const handleCheckout = async () => {
    if (!deliveryAddress.trim()) {
      toast.error('Please enter delivery address');
      return;
    }

    try {
      const orderId = await createOrder.mutateAsync({ deliveryAddress, paymentMethod });
      toast.success('Order placed successfully!');
      navigate({ to: '/order-confirmation/$orderId', params: { orderId: orderId.toString() } });
    } catch (error) {
      toast.error('Failed to place order');
    }
  };

  if (!identity || cartItems.length === 0) return null;

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-gradient">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card className="shadow-cultural">
              <CardHeader>
                <CardTitle>Delivery Address</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Enter your delivery address"
                  rows={4}
                />
              </CardContent>
            </Card>

            <Card className="shadow-cultural">
              <CardHeader>
                <CardTitle>Payment Method</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="cod" id="cod" />
                    <Label htmlFor="cod">Cash on Delivery</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="online" id="online" />
                    <Label htmlFor="online">Online Payment</Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          <Card className="shadow-cultural-lg h-fit">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cartItems.map((item) => (
                <div key={item.product.id.toString()} className="flex justify-between text-sm">
                  <span>{item.product.name} x {item.quantity.toString()}</span>
                  <span>₹{(item.product.price * Number(item.quantity)).toFixed(2)}</span>
                </div>
              ))}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-semibold">Total:</span>
                  <span className="text-3xl font-bold text-primary">₹{cartTotal.toFixed(2)}</span>
                </div>
              </div>
              <Button onClick={handleCheckout} disabled={createOrder.isPending} className="w-full gradient-primary text-primary-foreground text-lg py-6">
                {createOrder.isPending ? 'Placing Order...' : 'Place Order'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </AnimatedPage>
  );
}
