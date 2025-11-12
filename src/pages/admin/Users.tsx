import React, { useState, useEffect } from 'react'
import { Search, Plus, UserPlus, Trash2, Edit, Shield, ShieldOff, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { useToast } from '@/hooks/use-toast'
import api from '@/services/api'
import { logger } from '@/lib/logger'

// Tipos baseados na API
interface AdminUser {
  id: number
  name: string
  email: string
  active: boolean
}

interface CreateUserData {
  name: string
  email: string
  password: string
  confirmPassword: string
  active: boolean
}

interface UpdateUserData {
  name: string
  email: string
  active: boolean
}

export default function Users() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { toast } = useToast()

  // Form states
  const [createForm, setCreateForm] = useState<CreateUserData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    active: true
  })
  const [editForm, setEditForm] = useState<UpdateUserData>({
    name: '',
    email: '',
    active: true
  })

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setIsLoading(true)
      logger.info('Fazendo requisição para /admin/users...')
      const response = await api.get('/admin/users')
      logger.info('Resposta da API:', response.data)
      // A API retorna um objeto com data array, não um array direto
      setUsers(response.data.data || [])
    } catch (error) {
      logger.error('Erro ao carregar usuários:', error)
      toast({
        title: "Erro",
        description: `Falha ao carregar usuários: ${error.response?.status || 'Erro de conexão'}`,
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Create user
  const handleCreateUser = async () => {
    // Validações
    if (!createForm.name.trim()) {
      toast({
        title: "Erro",
        description: "Nome é obrigatório",
        variant: "destructive"
      })
      return
    }

    if (!createForm.email.trim()) {
      toast({
        title: "Erro",
        description: "Email é obrigatório",
        variant: "destructive"
      })
      return
    }

    if (!createForm.password) {
      toast({
        title: "Erro",
        description: "Senha é obrigatória",
        variant: "destructive"
      })
      return
    }

    if (createForm.password !== createForm.confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem",
        variant: "destructive"
      })
      return
    }

    if (createForm.password.length < 6) {
      toast({
        title: "Erro",
        description: "A senha deve ter pelo menos 6 caracteres",
        variant: "destructive"
      })
      return
    }

    try {
      // Enviar apenas os campos que a API espera (sem confirmPassword)
      const userData = {
        name: createForm.name,
        email: createForm.email,
        password: createForm.password
        // Nota: active não está na documentação da API, então não enviamos
      }
      
      const response = await api.post('/admin/users', userData)
      logger.info('Resposta da criação:', response.data)
      
      // A API retorna { message: "...", data: { id, email, name } }
      const newUser = response.data.data || response.data
      
      // Garantir que o usuário tenha todas as propriedades necessárias
      const userToAdd = {
        id: newUser.id,
        name: newUser.name || '',
        email: newUser.email || '',
        active: true // Padrão para novos usuários
      }
      
      setUsers(prev => [...prev, userToAdd])
      setCreateForm({ 
        name: '', 
        email: '', 
        password: '', 
        confirmPassword: '', 
        active: true 
      })
      setShowPassword(false)
      setShowConfirmPassword(false)
      setIsCreateOpen(false)
      toast({
        title: "Sucesso",
        description: "Usuário criado com sucesso"
      })
    } catch (error: any) {
      // Extrair mensagem específica do backend
      let errorMessage = "Falha ao criar usuário";
      
      if (error?.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error?.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast({
        title: "Erro",
        description: errorMessage,
        variant: "destructive"
      })
    }
  }

  // Update user
  const handleUpdateUser = async () => {
    if (!editingUser) return

    try {
      const response = await api.put(`/admin/users/${editingUser.id}`, editForm)
      setUsers(prev => prev.map(user => 
        user.id === editingUser.id ? response.data : user
      ))
      setEditingUser(null)
      toast({
        title: "Sucesso",
        description: "Usuário atualizado com sucesso"
      })
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao atualizar usuário",
        variant: "destructive"
      })
    }
  }

  // Delete user
  const handleDeleteUser = async (userId: number) => {
    try {
      await api.delete(`/admin/users/${userId}`)
      setUsers(prev => prev.filter(user => user.id !== userId))
      toast({
        title: "Sucesso",
        description: "Usuário desativado com sucesso"
      })
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao desativar usuário",
        variant: "destructive"
      })
    }
  }

  // Filter users
  const filteredUsers = Array.isArray(users) ? users.filter(user =>
    (user.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  ) : []

  // Get user initials for avatar
  const getUserInitials = (name: string) => {
    if (!name || typeof name !== 'string') return 'U'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U'
  }

  // Open edit dialog
  const openEditDialog = (user: AdminUser) => {
    setEditingUser(user)
    setEditForm({
      name: user.name,
      email: user.email,
      active: user.active
    })
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Administradores</h1>
          <p className="text-muted-foreground">
            Gerencie os usuários administrativos do sistema
          </p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-primary">
              <UserPlus className="w-4 h-4 mr-2" />
              Novo Admin
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Criar Novo Administrador</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  value={createForm.name}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Nome completo"
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="email@exemplo.com"
                />
              </div>
              <div>
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={createForm.password}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Senha segura (mín. 6 caracteres)"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
              
              <div>
                <Label htmlFor="confirmPassword">Confirmar Senha</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={createForm.confirmPassword}
                    onChange={(e) => setCreateForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    placeholder="Digite a senha novamente"
                    className={createForm.password && createForm.confirmPassword && createForm.password !== createForm.confirmPassword ? "border-red-500" : ""}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
                {createForm.password && createForm.confirmPassword && createForm.password !== createForm.confirmPassword && (
                  <p className="text-sm text-red-500 mt-1">As senhas não coincidem</p>
                )}
              </div>

              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                <div>
                  <Label htmlFor="active" className="text-sm font-medium">
                    Usuário Ativo
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Permitir acesso ao sistema
                  </p>
                </div>
                <Switch
                  id="active"
                  checked={createForm.active}
                  onCheckedChange={(checked) => setCreateForm(prev => ({ ...prev, active: checked }))}
                />
              </div>

              {/* Preview do Status */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Status:</span>
                <Badge 
                  variant={createForm.active ? 'default' : 'secondary'}
                  className={createForm.active ? "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800" : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700"}
                >
                  {createForm.active ? 'Ativo' : 'Inativo'}
                </Badge>
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleCreateUser} className="flex-1">
                  Criar Usuário
                </Button>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancelar
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Buscar por nome ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">Carregando usuários...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="text-center py-8">
            <UserPlus className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <p className="text-muted-foreground">
              {searchTerm ? 'Nenhum usuário encontrado' : 'Nenhum administrador cadastrado'}
            </p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div key={user.id} className="bg-card border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="w-12 h-12">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-gradient-primary text-white">
                      {getUserInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold text-foreground">{user.name}</h3>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                    <Badge 
                      variant={user.active ? "default" : "secondary"}
                      className={user.active 
                        ? "bg-green-500/20 text-green-300 border-green-500/30" 
                        : "bg-red-500/20 text-red-300 border-red-500/30"
                      }
                    >
                      {user.active ? "Ativo" : "Inativo"}
                    </Badge>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEditDialog(user)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Desativar Usuário</AlertDialogTitle>
                        <AlertDialogDescription>
                          Tem certeza que deseja desativar o usuário {user.name}? 
                          Esta ação pode ser revertida posteriormente.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => handleDeleteUser(user.id)}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Desativar
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Administrador</DialogTitle>
          </DialogHeader>
          {editingUser && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Nome</Label>
                <Input
                  id="edit-name"
                  value={editForm.name}
                  onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="edit-email">Email</Label>
                <Input
                  id="edit-email"
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="edit-active"
                  checked={editForm.active}
                  onCheckedChange={(checked) => setEditForm(prev => ({ ...prev, active: checked }))}
                />
                <Label htmlFor="edit-active">Usuário ativo</Label>
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleUpdateUser} className="flex-1">
                  Salvar Alterações
                </Button>
                <Button variant="outline" onClick={() => setEditingUser(null)}>
                  Cancelar
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}