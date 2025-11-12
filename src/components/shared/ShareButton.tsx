import { Button } from '@/components/ui/button';
import { Share2 } from 'lucide-react';
import { Product } from '@/types';
import { animatedToast } from '@/components/ui/animated-toast';

interface ShareButtonProps {
  product: Product;
  className?: string;
}

const ShareButton = ({ product, className }: ShareButtonProps) => {
  const handleShare = () => {
    const message = `🛍️ *Confira este produto da N24!*

📦 *${product.name}*
🏷️ Marca: ${product.brand}
💰 Preço: R$ ${product.price.toFixed(2)}

${product.description ? `📝 ${product.description}` : ''}

🔗 Veja mais produtos: ${window.location.origin}`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    animatedToast.success('Produto compartilhado!', { haptic: true });
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleShare}
      className={className}
    >
      <Share2 className="h-4 w-4" />
    </Button>
  );
};

export default ShareButton;