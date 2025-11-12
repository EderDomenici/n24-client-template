import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Package, Plus, Minus, TrendingUp, TrendingDown, Clock, AlertCircle } from 'lucide-react';
import { useAdjustStock, useStockHistory } from '@/hooks/useStock';
import { animatedToast } from '@/components/ui/animated-toast';
import { Badge } from '@/components/ui/badge';

interface StockAdjustmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    id: number;
    name: string;
    inStock: number;
  };
}

export const StockAdjustmentModal = ({ isOpen, onClose, product }: StockAdjustmentModalProps) => {
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'remove'>('add');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');

  const adjustStockMutation = useAdjustStock();
  const { data: stockHistory, isLoading: loadingHistory } = useStockHistory(product.id, isOpen);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const quantityValue = parseInt(quantity);
    if (isNaN(quantityValue) || quantityValue <= 0) {
      animatedToast.error('Quantidade inválida');
      return;
    }

    if (!reason.trim()) {
      animatedToast.error('Informe o motivo do ajuste');
      return;
    }

    try {
      const finalQuantity = adjustmentType === 'add' ? quantityValue : -quantityValue;
      
      await adjustStockMutation.mutateAsync({
        productId: product.id,
        data: {
          quantity: finalQuantity,
          reason: reason.trim()
        }
      });

      animatedToast.success(
        adjustmentType === 'add' 
          ? `${quantityValue} unidades adicionadas ao estoque`
          : `${quantityValue} unidades removidas do estoque`
      );

      // Limpar formulário
      setQuantity('');
      setReason('');
      onClose();
    } catch (error) {
      animatedToast.error('Erro ao ajustar estoque');
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMovementIcon = (change: number) => {
    return change > 0 ? (
      <TrendingUp className="w-4 h-4 text-green-600" />
    ) : (
      <TrendingDown className="w-4 h-4 text-red-600" />
    );
  };

  const getMovementColor = (change: number) => {
    return change > 0 ? 'text-green-600' : 'text-red-600';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Ajustar Estoque - {product.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Estoque Atual */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Estoque Atual</p>
                <p className="text-3xl font-bold">{product.inStock}</p>
              </div>
              {product.inStock <= 10 && (
                <Badge variant="destructive" className="flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Estoque Baixo
                </Badge>
              )}
            </div>
          </div>

          {/* Formulário de Ajuste */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Tipo de Ajuste */}
            <div className="space-y-2">
              <Label>Tipo de Ajuste</Label>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant={adjustmentType === 'add' ? 'default' : 'outline'}
                  className={adjustmentType === 'add' ? 'bg-green-600 hover:bg-green-700' : ''}
                  onClick={() => setAdjustmentType('add')}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar
                </Button>
                <Button
                  type="button"
                  variant={adjustmentType === 'remove' ? 'default' : 'outline'}
                  className={adjustmentType === 'remove' ? 'bg-red-600 hover:bg-red-700' : ''}
                  onClick={() => setAdjustmentType('remove')}
                >
                  <Minus className="w-4 h-4 mr-2" />
                  Remover
                </Button>
              </div>
            </div>

            {/* Quantidade */}
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantidade</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                placeholder="Digite a quantidade"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            {/* Motivo */}
            <div className="space-y-2">
              <Label htmlFor="reason">Motivo do Ajuste</Label>
              <Textarea
                id="reason"
                placeholder="Ex: Entrada de novo lote, Perda/Avaria, Correção de inventário..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                required
              />
            </div>

            {/* Preview do Resultado */}
            {quantity && parseInt(quantity) > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  Novo estoque: <span className="font-semibold">
                    {adjustmentType === 'add' 
                      ? product.inStock + parseInt(quantity)
                      : product.inStock - parseInt(quantity)
                    } unidades
                  </span>
                </p>
              </div>
            )}

            {/* Botões */}
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={onClose}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className={adjustmentType === 'add' ? 'flex-1 bg-green-600 hover:bg-green-700' : 'flex-1 bg-red-600 hover:bg-red-700'}
                disabled={adjustStockMutation.isPending}
              >
                {adjustStockMutation.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Processando...
                  </>
                ) : (
                  <>
                    {adjustmentType === 'add' ? <Plus className="w-4 h-4 mr-2" /> : <Minus className="w-4 h-4 mr-2" />}
                    Confirmar Ajuste
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Histórico de Movimentações */}
          <div className="space-y-3 pt-4 border-t">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold">Histórico de Movimentações</h3>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              {loadingHistory ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                  <p className="text-sm text-muted-foreground">Carregando histórico...</p>
                </div>
              ) : stockHistory && stockHistory.length > 0 ? (
                stockHistory.map((movement) => (
                  <div key={movement.id} className="bg-muted/30 rounded-lg p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-2 flex-1">
                        {getMovementIcon(movement.quantityChange)}
                        <div className="flex-1 min-w-0">
                          <p className={`font-medium ${getMovementColor(movement.quantityChange)}`}>
                            {movement.quantityChange > 0 ? '+' : ''}{movement.quantityChange} unidades
                          </p>
                          <p className="text-sm text-muted-foreground mt-1">{movement.reason}</p>
                          {movement.orderId && (
                            <Badge variant="outline" className="mt-1 text-xs">
                              Pedido #{movement.orderId}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground whitespace-nowrap ml-2">
                        {formatDateTime(movement.createdAt)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Nenhuma movimentação registrada</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
