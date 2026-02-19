import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from '@tanstack/react-router';
import { useGetProducts, useGetCategories } from '../hooks/useQueries';
import ProductCard from '../components/ProductCard';
import AnimatedPage from '../components/AnimatedPage';

export default function HomePage() {
  const navigate = useNavigate();
  const { data: products = [] } = useGetProducts();
  const { data: categories = [] } = useGetCategories();

  const featuredProducts = products.slice(0, 8);

  const categoryImages: Record<string, string> = {
    'Namkeen': '/assets/generated/category-namkeen.png',
    'Sev': '/assets/generated/category-sev.png',
    'Gathiya': '/assets/generated/category-gathiya.png',
    'Sweets': '/assets/generated/category-sweets.png',
    'Farsan': '/assets/generated/category-farsan.png',
  };

  return (
    <AnimatedPage>
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 mandala-pattern opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20" />
        <div className="container relative z-10 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 animate-fade-in">
            <span className="text-gradient">Authentic Indian Farsan</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: '200ms' }}>
            Premium namkeen, sev, gathiya, sweets, and farsan items delivered fresh to your doorstep
          </p>
          <div className="animate-fade-in" style={{ animationDelay: '400ms' }}>
            <Button
              size="lg"
              onClick={() => navigate({ to: '/products' })}
              className="gradient-primary text-primary-foreground text-lg px-8 py-6"
            >
              Explore Products
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 pattern-bg">
        <div className="container">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl font-bold mb-4">Shop by Category</h2>
            <p className="text-muted-foreground text-lg">Discover our wide range of authentic Indian snacks</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {categories.map((category, index) => (
              <div
                key={category.id.toString()}
                className="group cursor-pointer animate-scale-in"
                style={{ animationDelay: `${index * 100}ms` }}
                onClick={() => navigate({ to: '/products', search: { category: category.name } })}
              >
                <div className="relative aspect-square rounded-2xl overflow-hidden shadow-cultural hover:shadow-cultural-lg transition-all duration-300">
                  <img
                    src={categoryImages[category.name] || '/assets/generated/category-farsan.png'}
                    alt={category.name}
                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                    <h3 className="text-white font-bold text-lg">{category.name}</h3>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16">
        <div className="container">
          <div className="text-center mb-12 animate-fade-in">
            <h2 className="text-4xl font-bold mb-4">Featured Products</h2>
            <p className="text-muted-foreground text-lg">Handpicked favorites from our collection</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product, index) => (
              <ProductCard key={product.id.toString()} product={product} index={index} />
            ))}
          </div>
          {products.length > 8 && (
            <div className="text-center mt-12">
              <Button
                size="lg"
                variant="outline"
                onClick={() => navigate({ to: '/products' })}
                className="text-lg px-8"
              >
                View All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </div>
          )}
        </div>
      </section>
    </AnimatedPage>
  );
}
