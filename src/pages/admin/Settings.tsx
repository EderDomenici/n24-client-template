import React, { useState, useEffect } from 'react'
import {
  Store,
  Clock,
  Truck,
  Calendar,
  CreditCard,
  Users,
  HelpCircle,
  ChevronRight,
  Save,
  Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { useQueryClient } from '@tanstack/react-query'
import api from '@/services/api'
import { logger } from '@/lib/logger'

// Tipos baseados no schema Prisma
interface Setting {
  key: string
  value: string
}

interface SettingsGroup {
  title: string
  icon: React.ElementType
  description: string
  settings: Setting[]
}

export default function Settings() {
  const [settings, setSettings] = useState<Setting[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [activeDialog, setActiveDialog] = useState<string | null>(null)
  const { toast } = useToast()
  const queryClient = useQueryClient()

  // Estados para formulários
  const [storeData, setStoreData] = useState({
    name: '',
    address: '',
    phone: '',
    email: ''
  })

  const [workingHours, setWorkingHours] = useState({
    monday_open: '',
    monday_close: '',
    monday_closed: false,
    tuesday_open: '',
    tuesday_close: '',
    tuesday_closed: false,
    wednesday_open: '',
    wednesday_close: '',
    wednesday_closed: false,
    thursday_open: '',
    thursday_close: '',
    thursday_closed: false,
    friday_open: '',
    friday_close: '',
    friday_closed: false,
    saturday_open: '',
    saturday_close: '',
    saturday_closed: false,
    sunday_open: '',
    sunday_close: '',
    sunday_closed: true
  })

  const [deliverySettings, setDeliverySettings] = useState({
    delivery_fee: '',
    free_delivery_minimum: ''
  })

  const [paymentMethods, setPaymentMethods] = useState({
    accept_cash: true,
    accept_pix: true,
    accept_credit: true,
    pix_key: '',
    min_card_value: '10.00'
  })

  // Fetch settings from API
  const fetchSettings = async () => {
    try {
      setIsLoading(true)
      const response = await api.get('/admin/settings')
      logger.info('Settings da API:', response.data)

      // Converter objeto de settings para array se necessário
      const settingsArray = Array.isArray(response.data)
        ? response.data
        : Object.entries(response.data).map(([key, value]) => ({ key, value: String(value) }))

      logger.info('Settings convertidas para array:', settingsArray)

      // Debug: verificar valores de horário especificamente
      const workingHoursSettings = settingsArray.filter(s =>
        s.key.includes('_closed') || s.key.includes('_open') || s.key.includes('_close')
      )
      logger.info('Configurações de horário:', workingHoursSettings)

      setSettings(settingsArray)
      populateFormStates(settingsArray)
    } catch (error) {
      logger.error('Erro ao carregar configurações:', error)
      toast({
        title: "Erro",
        description: "Falha ao carregar configurações",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Popular estados dos formulários com dados da API
  const populateFormStates = (settingsArray: Setting[]) => {
    const settingsMap = settingsArray.reduce((acc, setting) => {
      acc[setting.key] = setting.value
      return acc
    }, {} as Record<string, string>)

    logger.info('📋 Mapa completo de configurações:', settingsMap)

    // Dados da loja
    setStoreData({
      name: settingsMap.store_name || '',
      address: settingsMap.store_address || '',
      phone: settingsMap.store_phone || '',
      email: settingsMap.store_email || ''
    })

    // Função helper para converter string para boolean de forma mais robusta
    const stringToBoolean = (value: string | undefined): boolean => {
      if (!value) return false
      const normalizedValue = value.toLowerCase().trim()
      return normalizedValue === 'true' || normalizedValue === '1' || normalizedValue === 'yes'
    }

    // Debug: verificar valores de horário antes da conversão
    logger.debug('⏰ Valores de quinta-feira da API:', {
      thursday_closed: settingsMap.thursday_closed,
      thursday_open: settingsMap.thursday_open,
      thursday_close: settingsMap.thursday_close,
      'tipo thursday_closed': typeof settingsMap.thursday_closed
    })

    // Horários de funcionamento com conversão mais robusta
    const workingHoursData = {
      monday_open: settingsMap.monday_open || '',
      monday_close: settingsMap.monday_close || '',
      monday_closed: stringToBoolean(settingsMap.monday_closed),
      tuesday_open: settingsMap.tuesday_open || '',
      tuesday_close: settingsMap.tuesday_close || '',
      tuesday_closed: stringToBoolean(settingsMap.tuesday_closed),
      wednesday_open: settingsMap.wednesday_open || '',
      wednesday_close: settingsMap.wednesday_close || '',
      wednesday_closed: stringToBoolean(settingsMap.wednesday_closed),
      thursday_open: settingsMap.thursday_open || '',
      thursday_close: settingsMap.thursday_close || '',
      thursday_closed: stringToBoolean(settingsMap.thursday_closed),
      friday_open: settingsMap.friday_open || '',
      friday_close: settingsMap.friday_close || '',
      friday_closed: stringToBoolean(settingsMap.friday_closed),
      saturday_open: settingsMap.saturday_open || '',
      saturday_close: settingsMap.saturday_close || '',
      saturday_closed: stringToBoolean(settingsMap.saturday_closed),
      sunday_open: settingsMap.sunday_open || '',
      sunday_close: settingsMap.sunday_close || '',
      sunday_closed: stringToBoolean(settingsMap.sunday_closed)
    }

    logger.debug('✅ Horários após conversão robusta:', {
      thursday_closed: workingHoursData.thursday_closed,
      thursday_open: workingHoursData.thursday_open,
      thursday_close: workingHoursData.thursday_close,
      'tipo thursday_closed': typeof workingHoursData.thursday_closed
    })

    setWorkingHours(workingHoursData)

    // Configurações de entrega
    setDeliverySettings({
      delivery_fee: settingsMap.delivery_fee || '',
      free_delivery_minimum: settingsMap.free_delivery_minimum || ''
    })

    // Métodos de pagamento com conversão robusta
    setPaymentMethods({
      accept_cash: stringToBoolean(settingsMap.accept_cash),
      accept_pix: stringToBoolean(settingsMap.accept_pix),
      accept_credit: stringToBoolean(settingsMap.accept_credit),
      pix_key: settingsMap.pix_key || '',
      min_card_value: settingsMap.min_card_value || '10.00'
    })
  }

  // Salvar configurações
  const saveSettings = async (settingsToSave: Record<string, string | number | boolean>) => {
    try {
      setIsSaving(true)

      // Converter todos os valores para string como esperado pela API
      // Garantir que booleanos sejam convertidos corretamente
      const settingsAsStrings = Object.entries(settingsToSave).reduce((acc, [key, value]) => {
        if (typeof value === 'boolean') {
          acc[key] = value ? 'true' : 'false'
        } else {
          acc[key] = String(value)
        }
        return acc
      }, {} as Record<string, string>)

      logger.info('🔧 Enviando configurações:', settingsAsStrings)

      // Debug específico para horários
      const workingHoursKeys = Object.keys(settingsAsStrings).filter(key =>
        key.includes('_closed') || key.includes('_open') || key.includes('_close')
      )
      if (workingHoursKeys.length > 0) {
        logger.debug('⏰ Configurações de horário sendo enviadas:',
          workingHoursKeys.reduce((acc, key) => {
            acc[key] = settingsAsStrings[key]
            return acc
          }, {} as Record<string, string>)
        )
      }

      const response = await api.put('/admin/settings', settingsAsStrings)
      logger.info('✅ Resposta da API:', response.data)

      toast({
        title: "Sucesso",
        description: "Configurações salvas com sucesso"
      })

      // Aguardar um pouco antes de recarregar para garantir que a API processou
      setTimeout(async () => {
        await fetchSettings()

        // 🔥 IMPORTANTE: Invalidar cache das configurações públicas também!
        // Quando admin atualiza configurações, o storefront precisa saber imediatamente
        queryClient.invalidateQueries({ queryKey: ['publicStoreSettings'] })

        setActiveDialog(null)
      }, 500)

    } catch (error) {
      logger.error('❌ Erro ao salvar configurações:', error)
      toast({
        title: "Erro",
        description: "Falha ao salvar configurações",
        variant: "destructive"
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Configurações organizadas por grupos
  const settingsGroups: SettingsGroup[] = [
    {
      title: 'Dados da Loja',
      icon: Store,
      description: 'Nome, endereço, contato',
      settings: []
    },
    {
      title: 'Horário de Funcionamento',
      icon: Clock,
      description: 'Dias da semana e horários',
      settings: []
    },
    {
      title: 'Taxa de Entrega',
      icon: Truck,
      description: 'Definir valor da entrega',
      settings: []
    },
    {
      title: 'Horários Atípicos',
      icon: Calendar,
      description: 'Adicionar datas e horários especiais',
      settings: []
    },
    {
      title: 'Pagamentos',
      icon: CreditCard,
      description: 'PIX, Cartão, Dinheiro',
      settings: []
    },
    {
      title: 'Usuários',
      icon: Users,
      description: 'Adicionar, remover, editar',
      settings: []
    }
  ]

  useEffect(() => {
    fetchSettings()
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
        <span className="ml-2">Carregando configurações...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Configurações</h1>
        <p className="text-muted-foreground">
          Gerencie as configurações da sua tabacaria
        </p>
      </div>

      {/* Configurações */}
      <div className="space-y-3">

        <Dialog open={activeDialog === 'store'} onOpenChange={(open) => setActiveDialog(open ? 'store' : null)}>
          <DialogTrigger asChild>
            <div className="bg-card/50 backdrop-blur-sm border rounded-lg p-4 cursor-pointer hover:shadow-md hover:bg-card/80 transition-all duration-200 group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center shadow-lg">
                  <Store className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground group-hover:text-orange-500 transition-colors">Dados da Loja</h3>
                  <p className="text-sm text-muted-foreground">Nome, endereço, contato</p>
                </div>
              </div>
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Dados da Loja</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="store-name">Nome da Loja</Label>
                <Input
                  id="store-name"
                  value={storeData.name}
                  onChange={(e) => setStoreData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="N24 Tabacaria"
                />
              </div>
              <div>
                <Label htmlFor="store-address">Endereço</Label>
                <Input
                  id="store-address"
                  value={storeData.address}
                  onChange={(e) => setStoreData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Rua das Flores, 123 - Centro"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="store-phone">Telefone</Label>
                  <Input
                    id="store-phone"
                    value={storeData.phone}
                    onChange={(e) => setStoreData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="(11) 99999-9999"
                  />
                </div>
                <div>
                  <Label htmlFor="store-email">Email</Label>
                  <Input
                    id="store-email"
                    type="email"
                    value={storeData.email}
                    onChange={(e) => setStoreData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="contato@n24.com"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => saveSettings({
                    store_name: storeData.name,
                    store_address: storeData.address,
                    store_phone: storeData.phone,
                    store_email: storeData.email
                  })}
                  disabled={isSaving}
                  className="flex-1"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Salvar
                </Button>
                <Button variant="outline" onClick={() => setActiveDialog(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Horário de Funcionamento */}
        <Dialog open={activeDialog === 'hours'} onOpenChange={(open) => setActiveDialog(open ? 'hours' : null)}>
          <DialogTrigger asChild>
            <div className="bg-card/50 backdrop-blur-sm border rounded-lg p-4 cursor-pointer hover:shadow-md hover:bg-card/80 transition-all duration-200 group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-green-600 rounded-lg flex items-center justify-center shadow-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground group-hover:text-green-500 transition-colors">Horário de Funcionamento</h3>
                  <p className="text-sm text-muted-foreground">Dias da semana e horários</p>
                </div>
              </div>
            </div>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Horário de Funcionamento</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                const dayNames = {
                  monday: 'Segunda-feira',
                  tuesday: 'Terça-feira',
                  wednesday: 'Quarta-feira',
                  thursday: 'Quinta-feira',
                  friday: 'Sexta-feira',
                  saturday: 'Sábado',
                  sunday: 'Domingo'
                }

                const isClosed = workingHours[`${day}_closed` as keyof typeof workingHours]

                return (
                  <div key={day} className="flex items-center gap-4">
                    <div className="w-24">
                      <Label>{dayNames[day as keyof typeof dayNames]}</Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={!isClosed}
                        onCheckedChange={(checked) =>
                          setWorkingHours(prev => ({ ...prev, [`${day}_closed`]: !checked }))
                        }
                      />
                      <Label>Aberto</Label>
                    </div>
                    {!isClosed && (
                      <div className="flex items-center gap-2">
                        <Input
                          value={String(workingHours[`${day}_open` as keyof typeof workingHours] || '')}
                          onChange={(e) => setWorkingHours(prev => ({
                            ...prev,
                            [`${day}_open`]: e.target.value
                          }))}
                          placeholder="08:00"
                          className="w-32"
                        />
                        <span>às</span>
                        <Input
                          value={String(workingHours[`${day}_close` as keyof typeof workingHours] || '')}
                          onChange={(e) => setWorkingHours(prev => ({
                            ...prev,
                            [`${day}_close`]: e.target.value
                          }))}
                          placeholder="18:00"
                          className="w-32"
                        />
                      </div>
                    )}
                    {isClosed && (
                      <span className="text-muted-foreground">Fechado</span>
                    )}
                  </div>
                )
              })}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => {
                    logger.debug('🚀 Salvando horários de funcionamento:', workingHours)
                    // Validação extra: verificar se quinta-feira está realmente marcada como fechada
                    logger.debug('🔍 Estado atual quinta-feira:', {
                      thursday_closed: workingHours.thursday_closed,
                      tipo: typeof workingHours.thursday_closed
                    })
                    saveSettings(workingHours)
                  }}
                  disabled={isSaving}
                  className="flex-1"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Salvar
                </Button>
                <Button variant="outline" onClick={() => setActiveDialog(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Taxa de Entrega */}
        <Dialog open={activeDialog === 'delivery'} onOpenChange={(open) => setActiveDialog(open ? 'delivery' : null)}>
          <DialogTrigger asChild>
            <div className="bg-card/50 backdrop-blur-sm border rounded-lg p-4 cursor-pointer hover:shadow-md hover:bg-card/80 transition-all duration-200 group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg">
                  <Truck className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground group-hover:text-blue-500 transition-colors">Taxa de Entrega</h3>
                  <p className="text-sm text-muted-foreground">Definir valor da entrega</p>
                </div>
              </div>
            </div>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Configurações de Entrega</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="delivery-fee">Taxa de Entrega (R$)</Label>
                  <Input
                    id="delivery-fee"
                    type="number"
                    step="0.01"
                    value={deliverySettings.delivery_fee}
                    onChange={(e) => setDeliverySettings(prev => ({ ...prev, delivery_fee: e.target.value }))}
                    placeholder="5.00"
                  />
                </div>
                <div>
                  <Label htmlFor="free-delivery">Entrega Grátis a partir de (R$)</Label>
                  <Input
                    id="free-delivery"
                    type="number"
                    step="0.01"
                    value={deliverySettings.free_delivery_minimum}
                    onChange={(e) => setDeliverySettings(prev => ({ ...prev, free_delivery_minimum: e.target.value }))}
                    placeholder="50.00"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => saveSettings(deliverySettings)}
                  disabled={isSaving}
                  className="flex-1"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Salvar
                </Button>
                <Button variant="outline" onClick={() => setActiveDialog(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Métodos de Pagamento */}
        <Dialog open={activeDialog === 'payment'} onOpenChange={(open) => setActiveDialog(open ? 'payment' : null)}>
          <DialogTrigger asChild>
            <div className="bg-card/50 backdrop-blur-sm border rounded-lg p-4 cursor-pointer hover:shadow-md hover:bg-card/80 transition-all duration-200 group">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg">
                  <CreditCard className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground group-hover:text-purple-500 transition-colors">Pagamentos</h3>
                  <p className="text-sm text-muted-foreground">PIX, Cartão, Dinheiro</p>
                </div>
              </div>
            </div>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Métodos de Pagamento</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Dinheiro</Label>
                  <Switch
                    checked={paymentMethods.accept_cash}
                    onCheckedChange={(checked) => setPaymentMethods(prev => ({ ...prev, accept_cash: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>PIX</Label>
                  <Switch
                    checked={paymentMethods.accept_pix}
                    onCheckedChange={(checked) => setPaymentMethods(prev => ({ ...prev, accept_pix: checked }))}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label>Cartão</Label>
                  <Switch
                    checked={paymentMethods.accept_credit}
                    onCheckedChange={(checked) => setPaymentMethods(prev => ({ ...prev, accept_credit: checked }))}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="pix-key">Chave PIX</Label>
                <Input
                  id="pix-key"
                  value={paymentMethods.pix_key}
                  onChange={(e) => setPaymentMethods(prev => ({ ...prev, pix_key: e.target.value }))}
                  placeholder="Digite sua chave PIX (CPF, email, telefone ou chave aleatória)"
                />
              </div>

              {paymentMethods.accept_credit && (
                <div>
                  <Label htmlFor="min-card">Valor Mínimo Cartão (R$)</Label>
                  <Input
                    id="min-card"
                    type="number"
                    step="0.01"
                    value={paymentMethods.min_card_value}
                    onChange={(e) => setPaymentMethods(prev => ({ ...prev, min_card_value: e.target.value }))}
                  />
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button
                  onClick={() => saveSettings(paymentMethods)}
                  disabled={isSaving}
                  className="flex-1"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Salvar
                </Button>
                <Button variant="outline" onClick={() => setActiveDialog(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>


    </div>
  )
}