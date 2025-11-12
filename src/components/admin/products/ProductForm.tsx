import React, { useState, useRef } from 'react';
import { X, Upload, DollarSign, Package, Tag, FileText, Camera, Image } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Product } from '@/types';
import { useAllAdminCategories } from '@/hooks/useCategories';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ProductFormData {
    id?: number;
    name: string;
    description: string;
    price: number;
    image?: string;
    brand: string;
    inStock: number;
    isActive: boolean;
    categoryId?: number;
}

interface ProductFormProps {
    isOpen: boolean;
    onClose: () => void;
    product?: Product;
    onSubmit: (data: ProductFormData) => void;
}

const ProductForm: React.FC<ProductFormProps> = ({
    isOpen,
    onClose,
    product,
    onSubmit
}) => {
    const { data: categories, isLoading: isLoadingCategories } = useAllAdminCategories();

    const [formData, setFormData] = useState({
        name: product?.name || '',
        description: product?.description || '',
        price: product?.price || 0,
        brand: product?.brand || '',
        inStock: product?.inStock || 0,
        isActive: product?.isActive ?? true,
        categoryId: product?.categoryId || undefined,
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);

    const handleInputChange = (field: keyof ProductFormData, value: string | number | boolean) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        const isEditing = !!product?.id;

        // Para criação: todos os campos são obrigatórios
        // Para edição: só valida campos preenchidos
        if (!isEditing) {
            // Validação completa para novo produto
            if (!formData.name.trim()) {
                newErrors.name = 'Nome é obrigatório';
            }
            if (!formData.brand.trim()) {
                newErrors.brand = 'Marca é obrigatória';
            }
            if (formData.price <= 0) {
                newErrors.price = 'Preço deve ser maior que zero';
            }
        } else {
            // Validação parcial para edição - só valida se o campo foi alterado
            if (formData.name.trim() !== '' && !formData.name.trim()) {
                newErrors.name = 'Nome não pode estar vazio';
            }
            if (formData.brand.trim() !== '' && !formData.brand.trim()) {
                newErrors.brand = 'Marca não pode estar vazia';
            }
            if (formData.price > 0 && formData.price <= 0) {
                newErrors.price = 'Preço deve ser maior que zero';
            }
        }

        // Validação comum para ambos os casos
        if (formData.inStock < 0) {
            newErrors.inStock = 'Estoque não pode ser negativo';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSelectedImage(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleCameraClick = () => {
        cameraInputRef.current?.click();
    };

    const handleGalleryClick = () => {
        fileInputRef.current?.click();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);
        try {
            const isEditing = !!product?.id;
            
            if (isEditing) {
                // Para edição: enviar apenas campos alterados
                const changedData: Partial<ProductFormData> = {};
                
                if (formData.name !== product?.name) changedData.name = formData.name;
                if (formData.description !== product?.description) changedData.description = formData.description;
                if (formData.price !== product?.price) changedData.price = formData.price;
                if (formData.brand !== product?.brand) changedData.brand = formData.brand;
                if (formData.inStock !== product?.inStock) changedData.inStock = formData.inStock;
                if (formData.isActive !== product?.isActive) changedData.isActive = formData.isActive;
                if (formData.categoryId !== product?.categoryId) changedData.categoryId = formData.categoryId;
                if (selectedImage) changedData.image = selectedImage;
                
                await onSubmit(changedData as ProductFormData);
            } else {
                // Para criação: enviar todos os dados
                await onSubmit({ ...formData, image: selectedImage });
            }
            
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

            {/* Modal/Drawer */}
            <div className={cn(
                "relative bg-card border-border shadow-lg w-full mx-4 flex flex-col",
                "rounded-t-xl md:rounded-xl border-t md:border",
                // Mobile: Altura ajustada para não ser cortado pela bottom nav, Desktop: Maior
                "max-h-[calc(100vh-120px)] md:max-w-4xl md:max-h-[88vh]",
                "animate-in slide-in-from-bottom duration-300"
            )}>

                {/* Header - Compacto */}
                <div className="flex items-center justify-between p-3 md:p-4 border-b border-border flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Package className="h-4 w-4 md:h-5 md:w-5 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-base md:text-lg font-semibold">
                                {product?.id ? 'Editar Produto' : 'Novo Produto'}
                            </h2>
                            <p className="text-xs md:text-sm text-muted-foreground hidden md:block">
                                {product?.id ? 'Atualize as informações' : 'Adicione um novo produto ao catálogo'}
                            </p>
                        </div>
                    </div>
                    <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 md:h-10 md:w-10">
                        <X className="h-4 w-4 md:h-5 md:w-5" />
                    </Button>
                </div>

                {/* Form Content */}
                <div className="flex-1 p-3 md:p-6 overflow-y-auto">
                    <form id="product-form" onSubmit={handleSubmit} className="space-y-4 md:space-y-5">

                        {/* Upload de Imagem - Com Câmera */}
                        <div className="space-y-2">
                            <Label>Imagem do Produto</Label>

                            {/* Preview da imagem */}
                            {selectedImage ? (
                                <div className="relative border-2 border-border rounded-lg p-2">
                                    <img
                                        src={selectedImage}
                                        alt="Preview"
                                        className="w-full h-32 object-cover rounded"
                                    />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        className="absolute top-3 right-3"
                                        onClick={() => setSelectedImage(null)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            ) : (
                                <div className="border-2 border-dashed border-border rounded-lg p-3 text-center">
                                    <Upload className="h-5 w-5 mx-auto mb-2 text-muted-foreground" />
                                    <p className="text-xs text-muted-foreground mb-2">
                                        Adicione uma foto do produto
                                    </p>

                                    {/* Botões Mobile/Desktop - Compactos */}
                                    <div className="flex gap-2 justify-center">
                                        {/* Mobile: Câmera + Galeria */}
                                        <div className="md:hidden flex gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleCameraClick}
                                                className="flex-1 h-8 text-xs"
                                            >
                                                <Camera className="h-3 w-3 mr-1" />
                                                Câmera
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleGalleryClick}
                                                className="flex-1 h-8 text-xs"
                                            >
                                                <Image className="h-3 w-3 mr-1" />
                                                Galeria
                                            </Button>
                                        </div>

                                        {/* Desktop: Só galeria */}
                                        <div className="hidden md:block">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={handleGalleryClick}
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

                            {/* Inputs ocultos */}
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
                            <Label htmlFor="name">Nome do Produto {!product?.id && '*'}</Label>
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
                            <Label htmlFor="brand">Marca {!product?.id && '*'}</Label>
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
                                value={formData.categoryId?.toString()}
                                onValueChange={(value) => handleInputChange('categoryId', parseInt(value))}
                                disabled={isLoadingCategories}
                            >
                                <SelectTrigger>
                                    <SelectValue placeholder="Selecione uma categoria" />
                                </SelectTrigger>
                                <SelectContent>
                                    {categories?.map((category) => (
                                        <SelectItem key={category.id} value={category.id.toString()}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Preço, Estoque e Status - Layout Otimizado */}
                        <div className="space-y-4">
                            {/* Preço e Estoque */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="price">Preço (R$) {!product?.id && '*'}</Label>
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
                                    <Label htmlFor="inStock">Estoque</Label>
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

                            {/* Status Ativo - Compacto */}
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



                        {/* Preview do Status */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Status:</span>
                            <Badge variant={formData.isActive ? 'default' : 'secondary'}>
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

                {/* Footer - Compacto */}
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
                        form="product-form"
                        className="flex-1 bg-gradient-primary"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Salvando...' : (product?.id ? 'Atualizar' : 'Criar Produto')}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ProductForm;