import React, { useState, useRef } from 'react';
import { X, Upload, DollarSign, Package, Tag, FileText, Camera, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useAllAdminCategories } from '@/hooks/useCategories';

interface CreateProductData {
    name: string;
    description: string;
    price: number;
    brand: string;
    inStock: number;
    isActive: boolean;
    categoryId?: number;
    image?: string;
}

interface CreateProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: CreateProductData) => void;
}

const CreateProductModal: React.FC<CreateProductModalProps> = ({
    isOpen,
    onClose,
    onSubmit
}) => {
    const { data: categories, isLoading: isLoadingCategories } = useAllAdminCategories();

    const [formData, setFormData] = useState<CreateProductData>({
        name: '',
        description: '',
        price: 0,
        brand: '',
        inStock: 0,
        isActive: true,
        categoryId: undefined,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    const handleInputChange = (field: keyof CreateProductData, value: string | number | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Nome é obrigatório';
        }
        if (!formData.brand.trim()) {
            newErrors.brand = 'Marca é obrigatória';
        }
        if (formData.price <= 0) {
            newErrors.price = 'Preço deve ser maior que zero';
        }
        if (formData.inStock < 0) {
            newErrors.inStock = 'Estoque não pode ser negativo';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setSelectedImageFile(file);
            const reader = new FileReader();
            reader.onload = (e) => {
                setSelectedImage(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);
        try {
            const submitData = { ...formData };
            if (selectedImageFile) {
                (submitData as any).imageFile = selectedImageFile;
            }
            
            await onSubmit(submitData);
            
            // Reset form
            setFormData({
                name: '',
                description: '',
                price: 0,
                brand: '',
                inStock: 0,
                isActive: true,
                categoryId: undefined,
            });
            setSelectedImage(null);
            setSelectedImageFile(null);
            setErrors({});
            
            onClose();
        } catch (error) {
            // Error handled by UI feedback
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center md:items-center justify-center pt-8 pb-24 md:pt-0 md:pb-0">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className={cn(
                "relative bg-card border-border shadow-lg w-full mx-4 flex flex-col",
                "rounded-t-xl md:rounded-xl border-t md:border",
                "max-h-[calc(100vh-120px)] md:max-w-4xl md:max-h-[88vh]",
                "animate-in slide-in-from-bottom duration-300"
            )}>

                {/* Header */}
                <div className="flex items-center justify-between p-3 md:p-4 border-b border-border flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Package className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-base md:text-lg font-semibold">
                                Novo Produto
                            </h2>
                            <p className="text-xs md:text-sm text-muted-foreground hidden md:block">
                                Adicione um novo produto ao catálogo
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 md:h-10 md:w-10">
                        <X className="h-4 w-4 md:h-5 md:w-5" />
                    </Button>
                </div>

                {/* Form Content */}
                <div className="flex-1 p-3 md:p-6 overflow-y-auto">
                    <form id="create-product-form" onSubmit={handleSubmit} className="space-y-4 md:space-y-5">

                        {/* Upload de Imagem */}
                        <div className="space-y-2">
                            <Label>Imagem do Produto</Label>

                            {selectedImage ? (
                                <div className="relative border-2 border-border rounded-lg p-2 w-48 h-32 mx-auto">
                                    <img
                                        src={selectedImage}
                                        alt="Preview"
                                        className="w-full h-full object-cover rounded"
                                    />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                                        onClick={() => {
                                            setSelectedImage(null);
                                            setSelectedImageFile(null);
                                        }}
                                    >
                                        <X className="h-3 w-3" />
                                    </Button>
                                </div>
                            ) : (
                                <div className="border-2 border-dashed border-border rounded-lg p-3 text-center">
                                    <Upload className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                                    <p className="text-xs text-muted-foreground mb-2">
                                        Adicione uma foto do produto
                                    </p>

                                    <div className="flex gap-2 justify-center">
                                        <div className="md:hidden flex gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => cameraInputRef.current?.click()}
                                                className="flex-1 h-8 text-xs"
                                            >
                                                <Camera className="h-3 w-3 mr-1" />
                                                Câmera
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="flex-1 h-8 text-xs"
                                            >
                                                <Image className="h-3 w-3 mr-1" />
                                                Galeria
                                            </Button>
                                        </div>

                                        <div className="hidden md:block">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => fileInputRef.current?.click()}
                                                className="h-8 text-xs"
                                            >
                                                <Upload className="h-3 w-3 mr-1" />
                                                Escolher Arquivo
                                            </Button>
                                        </div>
                                    </div>

                                    <p className="text-xs text-muted-foreground mt-1 opacity-70">
                                        PNG, JPG até 5MB
                                    </p>
                                </div>
                            )}

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleImageSelect}
                                className="hidden"
                            />
                            <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                onChange={handleImageSelect}
                                className="hidden"
                            />
                        </div>

                        {/* Nome do Produto */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Nome do Produto *</Label>
                            <div className="relative">
                                <Package className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="name"
                                    placeholder="Ex: Essência Dupla Maçã"
                                    value={formData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    className={cn(
                                        "pl-10",
                                        errors.name && "border-destructive focus-visible:ring-destructive"
                                    )}
                                />
                            </div>
                            {errors.name && (
                                <p className="text-sm text-destructive">{errors.name}</p>
                            )}
                        </div>

                        {/* Marca */}
                        <div className="space-y-2">
                            <Label htmlFor="brand">Marca *</Label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    id="brand"
                                    placeholder="Ex: Al Fakher"
                                    value={formData.brand}
                                    onChange={(e) => handleInputChange('brand', e.target.value)}
                                    className={cn(
                                        "pl-10",
                                        errors.brand && "border-destructive focus-visible:ring-destructive"
                                    )}
                                />
                            </div>
                            {errors.brand && (
                                <p className="text-sm text-destructive">{errors.brand}</p>
                            )}
                        </div>

                        {/* Categoria */}
                        <div className="space-y-2">
                            <Label htmlFor="category">Categoria</Label>
                            <Select
                                value={formData.categoryId?.toString() || 'none'}
                                onValueChange={(value) => handleInputChange('categoryId', value === 'none' ? undefined : parseInt(value))}
                                disabled={isLoadingCategories}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione uma categoria" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Nenhuma categoria</SelectItem>
                                    {categories?.map((category) => (
                                        <SelectItem key={category.id} value={category.id.toString()}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {isLoadingCategories && (
                                <p className="text-xs text-muted-foreground">Carregando categorias...</p>
                            )}
                        </div>

                        {/* Preço e Estoque */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="price">Preço (R$) *</Label>
                                <div className="relative">
                                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        id="price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0,00"
                                        value={formData.price || ''}
                                        onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                                        className={cn(
                                            "pl-10",
                                            errors.price && "border-destructive focus-visible:ring-destructive"
                                        )}
                                    />
                                </div>
                                {errors.price && (
                                    <p className="text-sm text-destructive">{errors.price}</p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="inStock">Estoque *</Label>
                                <Input
                                    id="inStock"
                                    type="number"
                                    min="0"
                                    placeholder="0"
                                    value={formData.inStock || ''}
                                    onChange={(e) => handleInputChange('inStock', parseInt(e.target.value) || 0)}
                                    className={cn(
                                        errors.inStock && "border-destructive focus-visible:ring-destructive"
                                    )}
                                />
                                {errors.inStock && (
                                    <p className="text-sm text-destructive">{errors.inStock}</p>
                                )}
                            </div>
                        </div>

                        {/* Descrição */}
                        <div className="space-y-2">
                            <Label htmlFor="description">Descrição</Label>
                            <div className="relative">
                                <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                <Textarea
                                    id="description"
                                    placeholder="Descreva o produto..."
                                    value={formData.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    className="pl-10 min-h-[60px] md:min-h-[80px] resize-none"
                                    rows={2}
                                />
                            </div>
                        </div>

                        {/* Status Ativo */}
                        <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                            <div>
                                <Label htmlFor="isActive" className="text-sm font-medium">
                                    Produto Ativo
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Visível no catálogo
                                </p>
                            </div>
                            <Switch
                                id="isActive"
                                checked={formData.isActive}
                                onCheckedChange={(checked) => handleInputChange('isActive', checked)}
                            />
                        </div>

                        {/* Preview do Status */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Status:</span>
                            <Badge 
                                variant={formData.isActive ? 'default' : 'secondary'}
                                className={cn(
                                    formData.isActive 
                                        ? "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800" 
                                        : "bg-gray-100 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700"
                                )}
                            >
                                {formData.isActive ? 'Ativo' : 'Inativo'}
                            </Badge>
                            {formData.inStock === 0 && (
                                <Badge variant="destructive">Sem Estoque</Badge>
                            )}
                            {formData.inStock > 0 && formData.inStock <= 5 && (
                                <Badge variant="secondary">Estoque Baixo</Badge>
                            )}
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="flex gap-3 p-3 md:p-4 border-t border-border bg-muted/20 flex-shrink-0">
                    <Button
                        variant="outline"
                        onClick={onClose}
                        className="flex-1"
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="create-product-form"
                        className="flex-1 bg-gradient-primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Criando...' : 'Criar Produto'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default CreateProductModal;