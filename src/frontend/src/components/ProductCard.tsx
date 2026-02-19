import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from '@tanstack/react-router';
import { useAddToCart, useGetProductRating } from '../hooks/useQueries';
import { toast } from 'sonner';
import type { Product } from '../backend';
import StarRating from './StarRating';
import WishlistButton from './WishlistButton';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const addToCart = useAddToCart();
  const { data: rating } = useGetProductRating(product.id);

  const imageUrl = product.image.getDirectURL();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (!identity) {
      toast.error('Please login to add items to cart');
      navigate({ to: '/login' });
      return;
    }

    try {
      await addToCart.mutateAsync({ productId: product.id, quantity: BigInt(1) });
      toast.success('Added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      toast.error('Failed to add to cart');
    }
  };

  return (
    <div 
      className="animate-scale-in"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <Card
        className="group cursor-pointer overflow-hidden hover:shadow-cultural transition-all duration-300"
        onClick={() => navigate({ to: '/product/$id', params: { id: product.id.toString() } })}
      >
        <div className="relative aspect-square overflow-hidden">
          <img
            src={imageUrl}
            alt={product.name}
            className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
          />
          <div className="absolute top-2 right-2 z-10">
            <WishlistButton productId={product.id} />
          </div>
          <Badge className="absolute top-2 left-2 gradient-accent text-accent-foreground">
            {product.category}
          </Badge>
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg mb-1 line-clamp-1">{product.name}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2 mb-2">{product.description}</p>
          <div className="flex items-center gap-2 mb-2">
            <StarRating value={rating?.average || 0} readonly size="sm" />
            <span className="text-xs text-muted-foreground">
              ({Number(rating?.count || 0)})
            </span>
          </div>
          <p className="text-2xl font-bold text-primary">₹{product.price.toFixed(2)}</p>
        </CardContent>
        <CardFooter className="p-4 pt-0">
          <Button
            onClick={handleAddToCart}
            disabled={addToCart.isPending}
            className="w-full gradient-primary text-primary-foreground"
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {addToCart.isPending ? 'Adding...' : 'Add to Cart'}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
