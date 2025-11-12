import { Product } from '@/types';
import { ProductRow } from './ProductRow';

interface ProductListViewProps {
  products: Product[];
  getItemQuantity: (productId: number) => number;
  handleAddToCart: (product: Product) => void;
  handleUpdateQuantity: (productId: number, newQuantity: number) => void;
}

const ProductListView = ({
  products,
  getItemQuantity,
  handleAddToCart,
  handleUpdateQuantity,
}: ProductListViewProps) => {
  return (
    <div className="flex flex-col gap-3 pt-4">
      {products.map((product) => (
        <ProductRow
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

export default ProductListView;