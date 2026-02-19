import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetWishlist } from '../hooks/useQueries';
import AnimatedPage from '../components/AnimatedPage';
import ProductCard from '../components/ProductCard';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function WishlistPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: wishlist = [] } = useGetWishlist();

  useEffect(() => {
    if (!identity) {
      navigate({ to: '/login' });
    }
  }, [identity, navigate]);

  if (!identity) return null;

  return (
    <AnimatedPage className="py-12 pattern-bg min-h-screen">
      <div className="container">
        <h1 className="text-4xl font-bold mb-8 text-gradient">My Wishlist</h1>

        {wishlist.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((product, index) => (
              <ProductCard key={product.id.toString()} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Heart className="h-24 w-24 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-lg mb-4">Your wishlist is empty</p>
            <Button onClick={() => navigate({ to: '/products' })} className="gradient-primary text-primary-foreground">
              Browse Products
            </Button>
          </div>
        )}
      </div>
    </AnimatedPage>
  );
}
