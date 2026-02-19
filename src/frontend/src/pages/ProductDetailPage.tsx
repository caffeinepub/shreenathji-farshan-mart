import { useEffect } from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import { useGetProduct, useGetProductRating, useAddToCart } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import StarRating from '../components/StarRating';
import WishlistButton from '../components/WishlistButton';
import { toast } from 'sonner';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

export default function ProductDetailPage() {
  const { id } = useParams({ from: '/product/$id' });
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const productId = BigInt(id);
  const { data: product } = useGetProduct(productId);
  const { data: rating } = useGetProductRating(productId);
  const addToCart = useAddToCart();

  const handleAddToCart = async () => {
    if (!identity) {
      toast.error('Please login to add items to cart');
      navigate({ to: '/login' });
      return;
    }

    try {
      await addToCart.mutateAsync({ productId, quantity: BigInt(1) });
      toast.success('Added to cart!');
    } catch (error) {
      toast.error('Failed to add to cart');
    }
  };

  if (!product) {
    return (
      <AnimatedPage className="py-12 min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-square rounded-2xl overflow-hidden shadow-cultural-lg">
            <img src={product.image.getDirectURL()} alt={product.name} className="w-full h-full object-cover" />
          </div>
          <div className="space-y-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">{product.name}</h1>
              <div className="flex items-center gap-4 mb-4">
                <StarRating value={rating?.average || 0} readonly size="lg" />
                <span className="text-muted-foreground">({Number(rating?.count || 0)} ratings)</span>
              </div>
              <p className="text-3xl font-bold text-primary mb-4">₹{product.price.toFixed(2)}</p>
              <p className="text-muted-foreground text-lg">{product.description}</p>
            </div>
            <div className="flex gap-4">
              <Button onClick={handleAddToCart} disabled={addToCart.isPending} className="flex-1 gradient-primary text-primary-foreground text-lg py-6">
                <ShoppingCart className="h-5 w-5 mr-2" />
                {addToCart.isPending ? 'Adding...' : 'Add to Cart'}
              </Button>
              <WishlistButton productId={productId} className="h-auto px-6" />
            </div>
          </div>
        </div>
      </div>
    </AnimatedPage>
  );
}
