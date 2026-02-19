import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCart, useGetCartTotal, useRemoveFromCart, useUpdateCartQuantity } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';

export default function ShoppingCartPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: cartItems = [] } = useGetCart();
  const { data: cartTotal = 0 } = useGetCartTotal();
  const removeFromCart = useRemoveFromCart();
  const updateQuantity = useUpdateCartQuantity();

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/login' });
    }
  }, [identity, navigate]);

  const handleRemove = async (productId: bigint) => {
    try {
      await removeFromCart.mutateAsync(productId);
      toast.success('Removed from cart');
    } catch (error) {
      toast.error('Failed to remove item');
    }
  };

  const handleUpdateQuantity = async (productId: bigint, newQuantity: number) => {
    if (newQuantity < 1) return;
    try {
      await updateQuantity.mutateAsync({ productId, quantity: BigInt(newQuantity) });
    } catch (error) {
      toast.error('Failed to update quantity');
    }
  };

  if (!identity) return null;

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container max-w-4xl">
        <h1 className="text-4xl font-bold mb-8 text-gradient">Shopping Cart</h1>

        {cartItems.length > 0 ? (
          <div className="space-y-6">
            {cartItems.map((item) => (
              <Card key={item.product.id.toString()} className="shadow-cultural">
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <img src={item.product.image.getDirectURL()} alt={item.product.name} className="w-24 h-24 object-cover rounded-lg" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{item.product.name}</h3>
                      <p className="text-primary font-bold">₹{item.product.price.toFixed(2)}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Button size="icon" variant="outline" onClick={() => handleUpdateQuantity(item.product.id, Number(item.quantity) - 1)}>
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center">{item.quantity.toString()}</span>
                        <Button size="icon" variant="outline" onClick={() => handleUpdateQuantity(item.product.id, Number(item.quantity) + 1)}>
                          <Plus className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="destructive" onClick={() => handleRemove(item.product.id)} className="ml-auto">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card className="shadow-cultural-lg">
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xl font-semibold">Total:</span>
                  <span className="text-3xl font-bold text-primary">₹{cartTotal.toFixed(2)}</span>
                </div>
                <Button onClick={() => navigate({ to: '/checkout' })} className="w-full gradient-primary text-primary-foreground text-lg py-6">
                  Proceed to Checkout
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="text-center py-12">
            <ShoppingBag className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-lg mb-4">Your cart is empty</p>
            <Button onClick={() => navigate({ to: '/products' })} className="gradient-primary text-primary-foreground">
              Start Shopping
            </Button>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
