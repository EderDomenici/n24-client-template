import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Search, Loader2 } from 'lucide-react';
import { fetchAddressByCep, formatCep } from '@/services/cepService';
import { toast } from 'sonner';

interface DeliveryDetailsState {
  name: string;
  address: string;
  whatsapp: string;
  paymentMethod: string;
  observation: string;
}

const DeliveryDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const initialDetails = location.state as DeliveryDetailsState | null;

  const [name, setName] = useState(initialDetails?.name || '');
  const [zipCode, setZipCode] = useState('');
  const [street, setStreet] = useState('');
  const [number, setNumber] = useState('');
  const [complement, setComplement] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [whatsapp, setWhatsapp] = useState(initialDetails?.whatsapp || '');
  const [paymentMethod, setPaymentMethod] = useState(initialDetails?.paymentMethod || '');
  const [observation, setObservation] = useState(initialDetails?.observation || '');
  const [loadingCep, setLoadingCep] = useState(false);

  const handleCepSearch = async () => {
    if (!zipCode || zipCode.replace(/\D/g, '').length !== 8) {
      toast.error('Digite um CEP válido com 8 dígitos');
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Montar endereço completo
    const fullAddress = [
      street,
      number && `nº ${number}`,
      complement,
      neighborhood,
      city,
      state,
      zipCode ? `CEP: ${formatCep(zipCode)}` : null
    ].filter(Boolean).join(', ');
    
    navigate('/checkout', { 
      state: { 
        name, 
        address: fullAddress,
        whatsapp, 
        paymentMethod, 
        observation,
        // Dados separados para usar no Maps depois
        deliveryAddress: {
          street,
          number,
          complement,
          neighborhood,
          city,
          state,
          zipCode
        }
      } 
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-gray-900/80 backdrop-blur-lg">
        <div className="container mx-auto flex h-20 items-center px-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/cart')}
            className="text-white hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg bg-gray-800/50 backdrop-blur-sm border-white/10">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white">Detalhes da Entrega</CardTitle>
            <CardDescription className="text-gray-400">Precisamos de algumas informações para concluir seu pedido.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-gray-300">Nome</Label>
                <Input 
                  id="name" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  placeholder="Seu nome completo" 
                  required 
                  className="bg-gray-900/80 border-white/20" 
                />
              </div>

              {/* CEP com busca automática */}
              <div className="space-y-2">
                <Label htmlFor="zipCode" className="text-gray-300">CEP (Opcional)</Label>
                <div className="flex gap-2">
                  <Input 
                    id="zipCode" 
                    value={zipCode} 
                    onChange={(e) => setZipCode(formatCep(e.target.value))} 
                    placeholder="00000-000 (opcional)" 
                    maxLength={9}
                    className="bg-gray-900/80 border-white/20" 
                  />
                  <Button
                    type="button"
                    onClick={handleCepSearch}
                    disabled={loadingCep || !zipCode}
                    className="bg-primary hover:bg-primary/90"
                    title="Buscar endereço pelo CEP"
                  >
                    {loadingCep ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-gray-400">
                  Digite o CEP e clique na lupa para preencher automaticamente, ou preencha manualmente abaixo
                </p>
              </div>

              {/* Rua */}
              <div className="space-y-2">
                <Label htmlFor="street" className="text-gray-300">Rua</Label>
                <Input 
                  id="street" 
                  value={street} 
                  onChange={(e) => setStreet(e.target.value)} 
                  placeholder="Nome da rua" 
                  required 
                  className="bg-gray-900/80 border-white/20" 
                />
              </div>

              {/* Número e Complemento */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="number" className="text-gray-300">Número</Label>
                  <Input 
                    id="number" 
                    value={number} 
                    onChange={(e) => setNumber(e.target.value)} 
                    placeholder="123" 
                    required 
                    className="bg-gray-900/80 border-white/20" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="complement" className="text-gray-300">Complemento</Label>
                  <Input 
                    id="complement" 
                    value={complement} 
                    onChange={(e) => setComplement(e.target.value)} 
                    placeholder="Apto 101" 
                    className="bg-gray-900/80 border-white/20" 
                  />
                </div>
              </div>

              {/* Bairro */}
              <div className="space-y-2">
                <Label htmlFor="neighborhood" className="text-gray-300">Bairro</Label>
                <Input 
                  id="neighborhood" 
                  value={neighborhood} 
                  onChange={(e) => setNeighborhood(e.target.value)} 
                  placeholder="Nome do bairro" 
                  required 
                  className="bg-gray-900/80 border-white/20" 
                />
              </div>

              {/* Cidade e Estado */}
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="city" className="text-gray-300">Cidade</Label>
                  <Input 
                    id="city" 
                    value={city} 
                    onChange={(e) => setCity(e.target.value)} 
                    placeholder="Cidade" 
                    required 
                    className="bg-gray-900/80 border-white/20" 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state" className="text-gray-300">UF</Label>
                  <Input 
                    id="state" 
                    value={state} 
                    onChange={(e) => setState(e.target.value.toUpperCase())} 
                    placeholder="SP" 
                    maxLength={2}
                    required 
                    className="bg-gray-900/80 border-white/20" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="whatsapp" className="text-gray-300">Número do WhatsApp</Label>
                <Input id="whatsapp" type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="(XX) XXXXX-XXXX" required className="bg-gray-900/80 border-white/20" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="payment-method" className="text-gray-300">Forma de Pagamento</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod} required>
                  <SelectTrigger className="w-full bg-gray-900/80 border-white/20">
                    <SelectValue placeholder="Selecione a forma de pagamento" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 text-white border-white/20">
                    <SelectItem value="pix">Pix</SelectItem>
                    <SelectItem value="card">Cartão</SelectItem>
                    <SelectItem value="cash">Dinheiro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="observation" className="text-gray-300">Observação (Opcional)</Label>
                <Textarea id="observation" value={observation} onChange={(e) => setObservation(e.target.value)} placeholder="Ex: Sem cebola, ponto da carne..." rows={3} className="bg-gray-900/80 border-white/20" />
              </div>
              <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground" size="lg">
                Revisar Pedido
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default DeliveryDetails;