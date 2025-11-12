import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Package, Plus } from 'lucide-react';
import { animatedToast } from '@/components/ui/animated-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/services/api';

interface AddStockModalProps {
  product: { 
    id: number; 
    name: string; 
    inStock: number;
    price: number;
    brand: string;
    description?: string;
    isActive: boolean;
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

const AddStockModal: React.FC<AddStockModalProps> = ({
  product,
  isOpen,
  onClose
}) => {
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const queryClient = useQueryClient();

  const addStockMutation = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: number; quantity: number }) => {
      if (!product) throw new Error('Produto não encontrado');
      
      // PUT requer todos os campos do produto conforme documentação
      const response = await api.put(`/admin/products/${productId}`, {
        name: product.name,
        description: product.description || '',
        price: product.price,
        isActive: product.isActive,
        inStock: product.inStock + quantity, // Novo estoque
        brand: product.brand
      });
      return response.data;
    },
    onSuccess: () => {
      // Invalidar e forçar refetch das queries
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['adminProducts'] });
      queryClient.invalidateQueries({ queryKey: ['publicProducts'] });
      queryClient.invalidateQueries({ queryKey: ['adminProduct', product?.id] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      
      // Forçar refetch imediato
      queryClient.refetchQueries({ queryKey: ['adminProducts'] });
      
      animatedToast.success(`${quantity} unidades adicionadas ao estoque!`);
      handleClose();
    },
    onError: () => {
      animatedToast.error('Erro ao adicionar estoque');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const qty = parseInt(quantity);
    if (!qty || qty <= 0) {
      animatedToast.error('Quantidade deve ser maior que zero');
      return;
    }

    if (!product) return;

    addStockMutation.mutate({ productId: product.id, quantity: qty });
  };

  const handleClose = () => {
    setQuantity('');
    setReason('');
    onClose();
  };

  if (!product) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Adicionar Estoque
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-sm font-medium text-muted-foreground">
              Produto
            </Label>
            <p className="text-sm font-medium">{product.name}</p>
            <p className="text-xs text-muted-foreground">
              Estoque atual: {product.inStock} unidades
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">Quantidade a Adicionar</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              placeholder="Ex: 50"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="h-12"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Motivo (Opcional)</Label>
            <Textarea
              id="reason"
              placeholder="Ex: Reposição de estoque, nova compra..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </div>

          {quantity && parseInt(quantity) > 0 && (
            <div className="p-3 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-sm text-green-700 dark:text-green-300">
                <strong>Novo estoque:</strong> {product.inStock + parseInt(quantity)} unidades
              </p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              disabled={addStockMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-primary"
              disabled={addStockMutation.isPending}
            >
              {addStockMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Adicionando...
                </div>
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddStockModal;