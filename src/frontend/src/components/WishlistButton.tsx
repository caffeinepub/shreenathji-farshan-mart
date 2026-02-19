import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsInWishlist, useAddToWishlist, useRemoveFromWishlist } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { toast } from 'sonner';
import { useNavigate } from '@tanstack/react-router';
import { cn } from '@/lib/utils';

interface WishlistButtonProps {
  productId: bigint;
  className?: string;
}

export default function WishlistButton({ productId, className }: WishlistButtonProps) {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: isInWishlist = false } = useIsInWishlist(productId);
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!identity) {
      toast.error('Please login to manage wishlist');
      navigate({ to: '/login' });
      return;
    }

    try {
      if (isInWishlist) {
        await removeFromWishlist.mutateAsync(productId);
        toast.success('Removed from wishlist');
      } else {
        await addToWishlist.mutateAsync(productId);
        toast.success('Added to wishlist');
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
      toast.error('Failed to update wishlist');
    }
  };

  const isPending = addToWishlist.isPending || removeFromWishlist.isPending;

  return (
    <Button
      variant="secondary"
      size="icon"
      onClick={handleClick}
      disabled={isPending}
      className={cn('rounded-full', className)}
    >
      <Heart
        className={cn(
          'h-4 w-4 transition-all',
          isInWishlist && 'fill-primary text-primary'
        )}
      />
    </Button>
  );
}
