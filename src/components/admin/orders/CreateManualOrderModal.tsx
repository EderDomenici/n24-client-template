import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Minus, X, Search, Loader2, ShoppingCart, User, MapPin, Phone, CreditCard } from 'lucide-react';
import { useAdminProducts } from '@/hooks/useProducts';
import { fetchAddressByCep, formatCep } from '@/services/cepService';
import { toast } from 'sonner';
import api from '@/services/api';

interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  price: number;
}

interface CreateManualOrderModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const CreateManualOrderModal = ({ open, onOpenChange, onSuccess }: CreateManualOrderModalProps) => {
  // Dados do cliente
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  
  // Endereço
  const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
  const [zipCode, setZipCode] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [loadingCep, setLoadingCep] = useState(false);
  
  // Pagamento e observações
  const [paymentMethod, setPaymentMethod] = useState('');
  const [observation, setObservation] = useState('');
  
  // Itens do pedido
  const [items, setItems] = useState<OrderItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  
  // Estados
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1); // 1: Cliente, 2: Itens, 3: Revisão
  
  const { data: products } = useAdminProducts();

  // Filtrar produtos pela busca
  const filteredProducts = products?.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category?.name.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  // Buscar CEP
  const handleCepSearch = async () => {
    if (!zipCode || zipCode.replace(/\D/g, '').length !== 8) {
      toast.error('Digite um CEP válido');
      return;
    }

    setLoadingCep(true);
    try {
      const data = await fetchAddressByCep(zipCode);
      
      if (data) {
        setStreet(data.logradouro);
        setNeighborhood(data.bairro);
        setCity(data.localidade);
        setState(data.uf);
        setComplement(data.complemento);
        toast.success('Endereço encontrado!');
        
        setTimeout(() => {
          document.getElementById('number')?.focus();
        }, 100);
      } else {
        toast.error('CEP não encontrado');
      }
    } catch (error) {
      toast.error('Erro ao buscar CEP');
    } finally {
      setLoadingCep(false);
    }
  };

  // Adicionar item ao pedido
  const handleAddItem = () => {
    if (!selectedProduct || quantity <= 0) {
      toast.error('Selecione um produto e quantidade válida');
      return;
    }

    const product = products?.find(p => p.id === selectedProduct);
    if (!product) return;

    // Verificar se já existe
    const existingIndex = items.findIndex(i => i.productId === selectedProduct);
    
    if (existingIndex >= 0) {
      // Atualizar quantidade
      const newItems = [...items];
      newItems[existingIndex].quantity += quantity;
      setItems(newItems);
      toast.success('Quantidade atualizada!');
    } else {
      // Adicionar novo
      setItems([...items, {
        productId: product.id,
        productName: product.name,
        quantity,
        price: product.price
      }]);
      toast.success('Produto adicionado!');
    }

    // Limpar seleção
    setSelectedProduct(null);
    setQuantity(1);
    setSearchTerm('');
  };

  // Remover item
  const handleRemoveItem = (productId: number) => {
    setItems(items.filter(i => i.productId !== productId));
    toast.success('Produto removido');
  };

  // Atualizar quantidade
  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(productId);
      return;
    }

    setItems(items.map(i => 
      i.productId === productId ? { ...i, quantity: newQuantity } : i
    ));
  };

  // Calcular total
  const total = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Validar step 1
  const canGoToStep2 = customerName && customerPhone && (deliveryType === 'pickup' || (street && number && neighborhood && city && state));

  // Validar step 2
  const canGoToStep3 = items.length > 0;

  // Criar pedido
  const handleSubmit = async () => {
    if (!paymentMethod) {
      toast.error('Selecione a forma de pagamento');
      return;
    }

    setIsSubmitting(true);
    try {
      // Montar endereço
      const deliveryAddress = deliveryType === 'pickup' 
        ? 'RETIRADA NA LOJA'
        : [
            street, 
            `nº ${number}`, 
            complement, 
            neighborhood, 
            city, 
            state, 
            zipCode ? `CEP: ${formatCep(zipCode)}` : null
          ].filter(Boolean).join(', ');

      // Criar pedido
      await api.post('/orders', {
        customerName,
        customerPhone,
        deliveryAddress,
        deliveryType,
        paymentMethod,
        observation,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          priceAtPurchase: item.price
        })),
        totalPrice: total,
        status: 'pendente',
        // Dados adicionais para o backend
        deliveryDetails: deliveryType === 'delivery' ? {
          zipCode: zipCode || null,
          street,
          number,
          complement: complement || null,
          neighborhood,
          city,
          state
        } : null
      });

      toast.success('Pedido criado com sucesso!');
      onSuccess?.();
      handleClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Erro ao criar pedido');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resetar ao fechar
  const handleClose = () => {
    setCustomerName('');
    setCustomerPhone('');
    setDeliveryType('delivery');
    setZipCode('');
    setStreet('');
    setNumber('');
    setComplement('');
    setNeighborhood('');
    setCity('');
    setState('');
    setPaymentMethod('');
    setObservation('');
    setItems([]);
    setSearchTerm('');
    setSelectedProduct(null);
    setQuantity(1);
    setCurrentStep(1);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            Novo Pedido Manual - Etapa {currentStep} de 3
          </DialogTitle>
        </DialogHeader>

        {/* Indicador de progresso */}
        <div className="flex gap-2 mb-4">
          <div className={`flex-1 h-2 rounded-full ${currentStep >= 1 ? 'bg-primary' : 'bg-muted'}`} />
          <div className={`flex-1 h-2 rounded-full ${currentStep >= 2 ? 'bg-primary' : 'bg-muted'}`} />
          <div className={`flex-1 h-2 rounded-full ${currentStep >= 3 ? 'bg-primary' : 'bg-muted'}`} />
        </div>

        {/* Step 1: Dados do Cliente */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <User className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Dados do Cliente</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="customerName">Nome do Cliente *</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nome completo"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="customerPhone">WhatsApp *</Label>
                <Input
                  id="customerPhone"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="(00) 00000-0000"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tipo de Entrega *</Label>
              <Select value={deliveryType} onValueChange={(v: any) => setDeliveryType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="delivery">Entrega</SelectItem>
                  <SelectItem value="pickup">Retirada na Loja</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {deliveryType === 'delivery' && (
              <>
                <div className="flex items-center gap-2 mt-6 mb-4">
                  <MapPin className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-lg">Endereço de Entrega</h3>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="zipCode">CEP (Opcional)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="zipCode"
                      value={zipCode}
                      onChange={(e) => setZipCode(formatCep(e.target.value))}
                      placeholder="00000-000 (opcional)"
                      maxLength={9}
                    />
                    <Button
                      type="button"
                      onClick={handleCepSearch}
                      disabled={loadingCep || !zipCode}
                      title="Buscar endereço pelo CEP"
                    >
                      {loadingCep ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Digite o CEP e clique na lupa para preencher automaticamente, ou preencha manualmente abaixo
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="street">Rua *</Label>
                  <Input
                    id="street"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Nome da rua"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="number">Número *</Label>
                    <Input
                      id="number"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="123"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="complement">Complemento</Label>
                    <Input
                      id="complement"
                      value={complement}
                      onChange={(e) => setComplement(e.target.value)}
                      placeholder="Apto 101"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="col-span-2 space-y-2">
                    <Label htmlFor="neighborhood">Bairro *</Label>
                    <Input
                      id="neighborhood"
                      value={neighborhood}
                      onChange={(e) => setNeighborhood(e.target.value)}
                      placeholder="Bairro"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade *</Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Cidade"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="state">Estado *</Label>
                  <Input
                    id="state"
                    value={state}
                    onChange={(e) => setState(e.target.value.toUpperCase())}
                    placeholder="SP"
                    maxLength={2}
                  />
                </div>
              </>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={handleClose}>
                Cancelar
              </Button>
              <Button onClick={() => setCurrentStep(2)} disabled={!canGoToStep2}>
                Próximo: Adicionar Produtos
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Adicionar Produtos */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <ShoppingCart className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Adicionar Produtos</h3>
            </div>

            {/* Buscar e adicionar produto */}
            <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
              <div className="space-y-2">
                <Label>Buscar Produto</Label>
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Digite o nome do produto..."
                />
              </div>

              {searchTerm && (
                <div className="max-h-40 overflow-y-auto space-y-1">
                  {filteredProducts.map(product => (
                    <div
                      key={product.id}
                      onClick={() => {
                        setSelectedProduct(product.id);
                        setSearchTerm(product.name);
                      }}
                      className={`p-2 rounded cursor-pointer hover:bg-muted ${selectedProduct === product.id ? 'bg-primary/10 border border-primary' : ''}`}
                    >
                      <div className="flex justify-between">
                        <span className="font-medium">{product.name}</span>
                        <span className="text-sm text-muted-foreground">
                          R$ {product.price.toFixed(2)}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">{product.category?.name}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <div className="space-y-2 flex-1">
                  <Label>Quantidade</Label>
                  <Input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={handleAddItem} disabled={!selectedProduct}>
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar
                  </Button>
                </div>
              </div>
            </div>

            {/* Lista de itens */}
            <div className="space-y-2">
              <Label>Itens do Pedido ({items.length})</Label>
              {items.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground bg-muted/20 rounded-lg">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Nenhum produto adicionado</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {items.map(item => (
                    <div key={item.productId} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          R$ {item.price.toFixed(2)} × {item.quantity} = R$ {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleRemoveItem(item.productId)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center p-3 bg-primary/10 rounded-lg font-semibold">
                    <span>Total:</span>
                    <span className="text-lg text-primary">R$ {total.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-between gap-2 pt-4">
              <Button variant="outline" onClick={() => setCurrentStep(1)}>
                Voltar
              </Button>
              <Button onClick={() => setCurrentStep(3)} disabled={!canGoToStep3}>
                Próximo: Finalizar
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Revisão e Finalização */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-primary" />
              <h3 className="font-semibold text-lg">Finalizar Pedido</h3>
            </div>

            {/* Resumo */}
            <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
              <div>
                <p className="text-sm text-muted-foreground">Cliente</p>
                <p className="font-medium">{customerName}</p>
                <p className="text-sm">{customerPhone}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Entrega</p>
                <p className="font-medium">
                  {deliveryType === 'pickup' ? 'Retirada na Loja' : 
                    `${street}, ${number}${complement ? ` - ${complement}` : ''}, ${neighborhood}, ${city} - ${state}${zipCode ? ` - CEP: ${zipCode}` : ''}`
                  }
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Itens ({items.length})</p>
                {items.map(item => (
                  <p key={item.productId} className="text-sm">
                    {item.quantity}x {item.productName} - R$ {(item.price * item.quantity).toFixed(2)}
                  </p>
                ))}
              </div>
              <div className="pt-2 border-t">
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total:</span>
                  <span className="text-primary">R$ {total.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Forma de pagamento */}
            <div className="space-y-2">
              <Label>Forma de Pagamento *</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pix">Pix</SelectItem>
                  <SelectItem value="card">Cartão</SelectItem>
                  <SelectItem value="cash">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Observação */}
            <div className="space-y-2">
              <Label>Observação (Opcional)</Label>
              <Textarea
                value={observation}
                onChange={(e) => setObservation(e.target.value)}
                placeholder="Observações sobre o pedido..."
                rows={3}
              />
            </div>

            <div className="flex justify-between gap-2 pt-4">
              <Button variant="outline" onClick={() => setCurrentStep(2)}>
                Voltar
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={isSubmitting || !paymentMethod}
                className="bg-green-600 hover:bg-green-700"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Criando...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Criar Pedido
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
