import { Product } from '@/types';
import ProductCard from './ProductCard';

interface ProductGridViewProps {
  products: Product[];
  getItemQuantity: (productId: number) => number;
  handleAddToCart: (product: Product) => void;
  handleUpdateQuantity: (productId: number, newQuantity: number) => void;
}

const ProductGridView = ({
  products,
  getItemQuantity,
  handleAddToCart,
  handleUpdateQuantity,
}: ProductGridViewProps) => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard 
          key={product.id}
          product={product}
          quantity={getItemQuantity(product.id)}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
        />
      ))}
    </div>
  );
};

export default ProductGridView;
