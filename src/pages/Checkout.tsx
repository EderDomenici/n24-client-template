import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCartStore } from '@/stores/useCartStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, ShoppingCart, Search, Loader2 } from 'lucide-react';
import CheckoutProgress from '@/components/shared/CheckoutProgress';
import { animatedToast } from '@/components/ui/animated-toast';
import { useStoreConfig } from '@/hooks/usePublicStoreSettings';
import { useMemo } from 'react';
import { fetchAddressByCep, formatCep } from '@/services/cepService';
import { toast } from 'sonner';

const Checkout = () => {
  const navigate = useNavigate();
  const { items, getTotalItems, getTotalPrice } = useCartStore();
  const { getConfig, getDeliveryFee, isLoading } = useStoreConfig();
  
  // Helper para compatibilidade com código existente
  const getStoreSetting = (camelCase: string, snakeCase: string, defaultValue: string = '') => {
    // Usar configurações reais da API pública
    return getConfig(snakeCase as any, '') || getConfig(camelCase as any, '') || defaultValue;
  };

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    zipCode: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    phone: '',
    paymentMethod: '',
    observation: '',
    deliveryType: 'delivery' // 'delivery' ou 'pickup'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingCep, setLoadingCep] = useState(false);

  // Calcular valores com memoização adequada
  const subtotal = getTotalPrice(); // Calcular uma vez por render
  
  const deliveryFee = useMemo(() => {
    if (formData.deliveryType === 'pickup') return 0;
    
    // Usar a função helper do hook que já calcula tudo
    return getDeliveryFee(subtotal);
  }, [formData.deliveryType, subtotal, getDeliveryFee]);

  const totalWithDelivery = useMemo(() => {
    return subtotal + deliveryFee;
  }, [subtotal, deliveryFee]);

  const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
  
  const formatPhone = (value: string) => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '');
    
    // Aplica a máscara (XX) XXXXX-XXXX
    if (numbers.length <= 2) {
      return numbers;
    } else if (numbers.length <= 7) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    } else if (numbers.length <= 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    } else {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
    }
  };
  
  const validateField = (field: string, value: string) => {
    switch (field) {
      case 'name':
        return value.trim().length < 2 ? 'Nome deve ter pelo menos 2 caracteres' : '';
      case 'address':
        // Só validar endereço se for entrega
        return formData.deliveryType === 'delivery' && value.trim().length < 10 ? 'Endereço deve ser mais detalhado' : '';
      case 'street':
        return formData.deliveryType === 'delivery' && value.trim().length < 3 ? 'Rua é obrigatória' : '';
      case 'number':
        return formData.deliveryType === 'delivery' && value.trim().length < 1 ? 'Número é obrigatório' : '';
      case 'neighborhood':
        return formData.deliveryType === 'delivery' && value.trim().length < 3 ? 'Bairro é obrigatório' : '';
      case 'city':
        return formData.deliveryType === 'delivery' && value.trim().length < 3 ? 'Cidade é obrigatória' : '';
      case 'phone':
        return !phoneRegex.test(value) && value.length > 0 ? 'Formato: (11) 99999-9999' : '';
      case 'paymentMethod':
        return !value ? 'Selecione uma forma de pagamento' : '';
      default:
        return '';
    }
  };

  const handleCepSearch = async () => {
    if (!formData.zipCode || formData.zipCode.replace(/\D/g, '').length !== 8) {
      toast.error('Digite um CEP válido com 8 dígitos');
      return;
    }

    setLoadingCep(true);
    try {
      const data = await fetchAddressByCep(formData.zipCode);
      
      if (data) {
        setFormData(prev => ({
          ...prev,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
          complement: data.complemento
        }));
        toast.success('Endereço encontrado! Complete o número.');
        
        // Focar no campo de número
        setTimeout(() => {
          document.getElementById('number')?.focus();
        }, 100);
      } else {
        toast.error('CEP não encontrado. Preencha manualmente.');
      }
    } catch (error) {
      toast.error('Erro ao buscar CEP. Preencha manualmente.');
    } finally {
      setLoadingCep(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Validação em tempo real
    const error = validateField(field, value);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação básica
    const requiredFields = ['name', 'phone', 'paymentMethod'];
    if (formData.deliveryType === 'delivery') {
      requiredFields.push('street', 'number', 'neighborhood', 'city');
    }
    
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]);
    if (missingFields.length > 0) {
      animatedToast.error('Preencha todos os campos obrigatórios');
      return;
    }

    // Concatenar endereço completo para entrega
    let fullAddress = '';
    if (formData.deliveryType === 'delivery') {
      fullAddress = [
        formData.street,
        `nº ${formData.number}`,
        formData.complement,
        formData.neighborhood,
        formData.city,
        formData.state,
        formData.zipCode ? `CEP: ${formatCep(formData.zipCode)}` : null
      ].filter(Boolean).join(', ');
    } else {
      fullAddress = 'RETIRADA NA LOJA'; // Valor para o banco quando for retirada
    }

    // Navegar para a tela de revisão (step 3) passando os dados
    navigate('/order-review', { 
      state: { 
        customerData: { ...formData, address: fullAddress },
        items: items,
        totalPrice: getTotalPrice()
      } 
    });
  };

  if (getTotalItems() === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <ShoppingCart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-lg font-semibold mb-2">Carrinho Vazio</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Adicione produtos ao carrinho para continuar
            </p>
            <Button onClick={() => navigate('/')} className="bg-gradient-primary">
              Ver Produtos
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Loading state para configurações
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              className="h-10 w-10"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-xl font-bold text-foreground">Detalhes da Entrega</h1>
          </div>
        </div>
        <CheckoutProgress currentStep={2} />
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6 max-w-md md:max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-6 md:grid md:grid-cols-2 md:gap-8 md:space-y-0">
          <div className="space-y-6">
          {/* Nome */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-medium text-muted-foreground">
              Nome
            </Label>
            <Input
              id="name"
              type="text"
              placeholder=""
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="h-12 bg-muted/50 border-border/30 rounded-lg"
              required
            />
          </div>

          {/* Tipo de Entrega */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">
              Tipo de Entrega
            </Label>
            <Select 
              value={formData.deliveryType} 
              onValueChange={(value) => handleInputChange('deliveryType', value)}
            >
              <SelectTrigger className="h-12 bg-muted/50 border-border/30 rounded-lg">
                <SelectValue placeholder="Selecione o tipo de entrega" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="delivery">Delivery</SelectItem>
                <SelectItem value="pickup">Retirada na Loja</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Endereço de Entrega - Só aparece se for entrega */}
          {formData.deliveryType === 'delivery' && (
            <div className="space-y-4">
              <Label className="text-sm font-medium text-muted-foreground">
                Endereço de Entrega
              </Label>
              
              {/* CEP com busca automática */}
              <div className="space-y-2">
                <Label htmlFor="zipCode" className="text-xs text-muted-foreground">
                  CEP (Opcional)
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="zipCode"
                    placeholder="00000-000 (opcional)"
                    value={formData.zipCode}
                    onChange={(e) => handleInputChange('zipCode', formatCep(e.target.value))}
                    className="h-12 bg-muted/50 border-border/30 rounded-lg"
                    maxLength={9}
                  />
                  <Button
                    type="button"
                    onClick={handleCepSearch}
                    disabled={loadingCep || !formData.zipCode}
                    className="h-12 px-4"
                    title="Buscar endereço pelo CEP"
                  >
                    {loadingCep ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Digite o CEP e clique na lupa para preencher automaticamente
                </p>
              </div>
              
              {/* Rua e Número */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <Input
                    placeholder="Rua/Avenida *"
                    value={formData.street}
                    onChange={(e) => handleInputChange('street', e.target.value)}
                    className="h-12 bg-muted/50 border-border/30 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <Input
                    id="number"
                    placeholder="Número *"
                    value={formData.number}
                    onChange={(e) => handleInputChange('number', e.target.value)}
                    className="h-12 bg-muted/50 border-border/30 rounded-lg"
                    required
                  />
                </div>
              </div>

              {/* Complemento */}
              <div>
                <Input
                  placeholder="Complemento (opcional)"
                  value={formData.complement}
                  onChange={(e) => handleInputChange('complement', e.target.value)}
                  className="h-12 bg-muted/50 border-border/30 rounded-lg"
                />
              </div>

              {/* Bairro e Cidade */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Input
                    placeholder="Bairro *"
                    value={formData.neighborhood}
                    onChange={(e) => handleInputChange('neighborhood', e.target.value)}
                    className="h-12 bg-muted/50 border-border/30 rounded-lg"
                    required
                  />
                </div>
                <div>
                  <Input
                    placeholder="Cidade *"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="h-12 bg-muted/50 border-border/30 rounded-lg"
                    required
                  />
                </div>
              </div>

              {/* Estado */}
              <div>
                <Input
                  placeholder="Estado (UF) *"
                  value={formData.state}
                  onChange={(e) => handleInputChange('state', e.target.value.toUpperCase())}
                  className="h-12 bg-muted/50 border-border/30 rounded-lg"
                  maxLength={2}
                  required
                />
              </div>
            </div>
          )}

          {/* Informações de Retirada - Só aparece se for retirada */}
          {formData.deliveryType === 'pickup' && (
            <div className="space-y-2">
              <Label className="text-sm font-medium text-muted-foreground">
                Endereço da Loja
              </Label>
              <div className="p-4 bg-muted/30 border border-border/30 rounded-lg">
                {/* Nome da loja com status */}
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-foreground font-medium">
                    {getStoreSetting('storeName', 'store_name') || 'Nossa Loja'}
                  </p>
                  {/* Status inline para evitar dupla query */}
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-xs text-green-600 font-medium">Aberto</span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mt-1">
                  {getStoreSetting('pickupAddress', 'pickup_address') || 
                   getStoreSetting('storeAddress', 'store_address') || 
                   'Endereço não configurado'}
                </p>
                {getStoreSetting('storePhone', 'store_phone') && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Tel: {getStoreSetting('storePhone', 'store_phone')}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {getStoreSetting('openingHours', 'opening_hours') || 'Horário: Segunda a Sábado, 9h às 18h'}
                </p>
              </div>
            </div>
          )}

          {/* Número do WhatsApp */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="text-sm font-medium text-muted-foreground">
              Número do WhatsApp
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="(18) 99999-9999"
              value={formData.phone}
              onChange={(e) => {
                const formatted = formatPhone(e.target.value);
                handleInputChange('phone', formatted);
              }}
              className="h-12 bg-muted/50 border-border/30 rounded-lg"
              maxLength={15}
              required
            />
          </div>

          {/* Forma de Pagamento */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">
              Forma de Pagamento
            </Label>
            <Select value={formData.paymentMethod} onValueChange={(value) => handleInputChange('paymentMethod', value)}>
              <SelectTrigger className="h-12 bg-muted/50 border-border/30 rounded-lg">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dinheiro">Dinheiro</SelectItem>
                <SelectItem value="pix">PIX</SelectItem>
                <SelectItem value="cartao-debito">Cartão de Débito</SelectItem>
                <SelectItem value="cartao-credito">Cartão de Crédito</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Observação */}
          <div className="space-y-2">
            <Label htmlFor="observation" className="text-sm font-medium text-muted-foreground">
              Observação
            </Label>
            <Textarea
              id="observation"
              placeholder=""
              value={formData.observation}
              onChange={(e) => handleInputChange('observation', e.target.value)}
              className="min-h-[120px] bg-muted/50 border-border/30 rounded-lg resize-none"
            />
          </div>

          </div>

          {/* Resumo do Pedido - Desktop Sidebar */}
          <div className="md:col-span-1">
            <Card className="bg-muted/20 border-0 md:sticky md:top-24">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">Resumo do Pedido</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {items.map((item) => (
                  <div key={item.product.id} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.product.name} ({item.quantity}x)
                    </span>
                    <span className="font-medium">
                      R$ {(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
                {/* Taxa de entrega */}
                {formData.deliveryType === 'delivery' && (
                  <>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Taxa de entrega</span>
                      <span className={`font-medium ${deliveryFee === 0 ? 'text-green-600' : ''}`}>
                        {deliveryFee === 0 ? 'Grátis' : `R$ ${deliveryFee.toFixed(2)}`}
                      </span>
                    </div>
                    
                    {/* Mensagem de frete grátis */}
                    {deliveryFee > 0 && (
                      <div className="text-xs text-muted-foreground bg-blue-50 dark:bg-blue-950/20 p-2 rounded">
                        Adicione mais R$ {(parseFloat(getConfig('free_delivery_minimum', '50.00')) - getTotalPrice()).toFixed(2)} para frete grátis!
                      </div>
                    )}
                  </>
                )}

                <div className="border-t border-border/50 pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-primary">
                    R$ {totalWithDelivery.toFixed(2)}
                  </span>
                </div>
                
                {/* Botão Desktop */}
                <Button
                  type="submit"
                  onClick={handleSubmit}
                  className="w-full h-10 bg-gradient-primary hover:opacity-90 font-semibold text-white rounded-xl mt-4 hidden md:flex"
                >
                  Revisar Pedido
                </Button>
              </CardContent>
            </Card>
          </div>
        </form>
      </main>

      {/* Fixed Bottom Button - Apenas Mobile */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-background/95 backdrop-blur-sm border-t border-border/50 md:hidden safe-area-inset-bottom">
        <div className="container mx-auto max-w-md">
          <Button
            type="submit"
            onClick={handleSubmit}
            className="w-full h-12 bg-gradient-primary hover:opacity-90 font-semibold text-white rounded-xl"
          >
            Revisar Pedido
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;