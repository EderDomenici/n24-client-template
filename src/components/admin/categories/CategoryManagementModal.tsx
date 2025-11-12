import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Tag,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { 
  useAdminCategories, 
  useCreateCategory, 
  useUpdateCategory, 
  useDeleteCategory 
} from '@/hooks/useCategories';
import { Category } from '@/types';
import { animatedToast } from '@/components/ui/animated-toast';
import { cn } from '@/lib/utils';

interface CategoryManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CategoryFormData {
  name: string;
  slug: string;
}

const CategoryManagementModal: React.FC<CategoryManagementModalProps> = ({
  isOpen,
  onClose
}) => {
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>({ name: '', slug: '' });

  // Queries e mutations
  const { data: categoriesResponse, isLoading } = useAdminCategories({ 
    search: search || undefined,
    limit: 50 
  });
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const categories = categoriesResponse?.data || [];

  // Gerar slug automaticamente baseado no nome
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remove acentos
      .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais
      .replace(/\s+/g, '-') // Substitui espaços por hífens
      .replace(/-+/g, '-') // Remove hífens duplicados
      .trim();
  };

  // Handlers do formulário
  const handleNameChange = (name: string) => {
    setFormData(prev => ({
      ...prev,
      name,
      slug: generateSlug(name)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      animatedToast.error('Nome obrigatório', {
        description: 'Por favor, informe o nome da categoria.'
      });
      return;
    }

    try {
      if (editingCategory) {
        await updateMutation.mutateAsync({
          id: editingCategory.id,
          data: {
            name: formData.name.trim(),
            slug: formData.slug.trim()
          }
        });
      } else {
        await createMutation.mutateAsync({
          name: formData.name.trim(),
          slug: formData.slug.trim()
        });
      }

      // Reset form
      setFormData({ name: '', slug: '' });
      setIsCreating(false);
      setEditingCategory(null);
    } catch (error) {
      // Erro já tratado nas mutations
    }
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      slug: category.slug
    });
    setIsCreating(true);
  };

  const handleDelete = async (category: Category) => {
    if (window.confirm(`Tem certeza que deseja remover a categoria "${category.name}"?`)) {
      try {
        await deleteMutation.mutateAsync(category.id);
      } catch (error) {
        // Erro já tratado na mutation
      }
    }
  };

  const handleCancel = () => {
    setFormData({ name: '', slug: '' });
    setIsCreating(false);
    setEditingCategory(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-full max-w-4xl max-h-[90vh] mx-4 overflow-hidden flex flex-col p-6">
        <DialogHeader className="flex-row items-center justify-between space-y-0 pb-4">
          <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
            <Tag className="h-5 w-5" />
            Gerenciar Categorias
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto space-y-4 p-1">
          {/* Header com ações */}
          <div className="space-y-3">
            {/* Botões principais */}
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSearch(!showSearch);
                  if (!showSearch) {
                    setSearch(''); // Limpar busca ao fechar
                  }
                }}
                className={cn(
                  "flex-shrink-0",
                  showSearch && "bg-muted"
                )}
              >
                <Search className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">Buscar</span>
              </Button>

              <Button
                onClick={() => setIsCreating(true)}
                disabled={isCreating}
                className="bg-gradient-primary hover:opacity-90"
              >
                <Plus className="h-4 w-4 mr-2" />
                Nova Categoria
              </Button>
            </div>

            {/* Campo de busca (expansível) */}
            {showSearch && (
              <div className="relative animate-in slide-in-from-top-2 duration-200">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar categorias..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                  autoFocus
                />
              </div>
            )}
          </div>

          {/* Formulário de criação/edição */}
          {isCreating && (
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">
                  {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Nome da Categoria</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        placeholder="Ex: Cigarros, Charutos..."
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="slug">Slug (URL amigável)</Label>
                      <Input
                        id="slug"
                        value={formData.slug}
                        onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                        placeholder="Ex: cigarros, charutos..."
                      />
                    </div>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button
                      type="submit"
                      disabled={createMutation.isPending || updateMutation.isPending}
                      className="bg-gradient-primary hover:opacity-90 flex-1"
                    >
                      {(createMutation.isPending || updateMutation.isPending) && (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      )}
                      {editingCategory ? 'Atualizar' : 'Criar'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCancel}
                      className="flex-1"
                    >
                      Cancelar
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Lista de categorias */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Categorias Existentes</span>
                <Badge variant="outline" className="text-xs px-2 py-1">
                  {categories.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <span className="ml-2">Carregando categorias...</span>
                </div>
              ) : categories.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Tag className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma categoria encontrada</p>
                  {search && (
                    <p className="text-sm">Tente ajustar os termos de busca</p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {categories.map((category) => (
                    <div
                      key={category.id}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-lg border",
                        "hover:bg-muted/50 transition-colors",
                        editingCategory?.id === category.id && "border-primary bg-primary/5"
                      )}
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <h4 className="font-medium truncate">{category.name}</h4>
                        <p className="text-sm text-muted-foreground truncate">
                          Slug: {category.slug}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(category)}
                          disabled={isCreating}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(category)}
                          disabled={deleteMutation.isPending}
                          className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 w-8 p-0"
                        >
                          {deleteMutation.isPending ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Informações úteis */}
          <Card className="border-amber-200 bg-amber-50/50 dark:border-amber-800 dark:bg-amber-950/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-amber-800 dark:text-amber-200 mb-1">
                    Dicas sobre categorias:
                  </p>
                  <ul className="text-amber-700 dark:text-amber-300 space-y-1">
                    <li>• O slug é usado para URLs amigáveis (ex: /categoria/cigarros)</li>
                    <li>• Categorias são úteis para organizar produtos no storefront</li>
                    <li>• Remover uma categoria não afeta os produtos associados</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CategoryManagementModal;