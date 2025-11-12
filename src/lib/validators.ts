import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(3, { message: 'O nome do produto deve ter no mínimo 3 caracteres.' }),
  description: z.string().optional(),
  price: z.coerce.number().positive({ message: 'O preço deve ser um valor positivo.' }),
  inStock: z.coerce.number().int().min(0, { message: 'A quantidade em estoque não pode ser negativa.' }),
  isActive: z.boolean(),
  brand: z.string().optional(),
  // img_url será tratado separadamente, pois envolve upload de arquivo
});

export type ProductFormData = z.infer<typeof productSchema>;

export const userSchema = z.object({
  name: z.string().min(3, { message: 'O nome deve ter no mínimo 3 caracteres.' }),
  email: z.string().email({ message: 'Formato de email inválido.' }),
  password: z.string().min(8, { message: 'A senha deve ter no mínimo 8 caracteres.' }).optional(), // Opcional para edição
  active: z.boolean(),
});

export type UserFormData = z.infer<typeof userSchema>;

export const storeDataSchema = z.object({
  storeName: z.string().min(3, { message: 'O nome da loja deve ter no mínimo 3 caracteres.' }),
  address: z.string().min(5, { message: 'O endereço deve ter no mínimo 5 caracteres.' }),
  phone: z.string().min(10, { message: 'O telefone deve ter no mínimo 10 caracteres.' }),
  storeEmail: z.string().email({ message: 'Formato de email inválido para a loja.' }),
});

export type StoreDataFormData = z.infer<typeof storeDataSchema>;

const timeSchema = z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:mm)").optional().nullable();

export const openingHoursSchema = z.object({
  monday: z.object({
    openTime: timeSchema,
    closeTime: timeSchema,
  }).optional(),
  tuesday: z.object({
    openTime: timeSchema,
    closeTime: timeSchema,
  }).optional(),
  wednesday: z.object({
    openTime: timeSchema,
    closeTime: timeSchema,
  }).optional(),
  thursday: z.object({
    openTime: timeSchema,
    closeTime: timeSchema,
  }).optional(),
  friday: z.object({
    openTime: timeSchema,
    closeTime: timeSchema,
  }).optional(),
  saturday: z.object({
    openTime: timeSchema,
    closeTime: timeSchema,
  }).optional(),
  sunday: z.object({
    openTime: timeSchema,
    closeTime: timeSchema,
  }).optional(),
});

export type OpeningHoursFormData = z.infer<typeof openingHoursSchema>;

export const deliveryFeeSchema = z.object({
  deliveryFee: z.coerce.number().positive({ message: 'A taxa de entrega deve ser um valor positivo.' }),
  freeDeliveryThreshold: z.coerce.number().min(0, { message: 'O valor mínimo para entrega grátis não pode ser negativo.' }).optional(),
});

export type DeliveryFeeFormData = z.infer<typeof deliveryFeeSchema>;

export const paymentMethodsSchema = z.object({
  pixEnabled: z.boolean(),
  cardEnabled: z.boolean(),
  cashEnabled: z.boolean(),
});

export type PaymentMethodsFormData = z.infer<typeof paymentMethodsSchema>;

export const specialHoursStringSchema = z.object({
  specialHoursJson: z.string().optional(),
});

export type SpecialHoursStringFormData = z.infer<typeof specialHoursStringSchema>;

export const supportSettingsSchema = z.object({
  supportEmail: z.string().email({ message: 'Formato de email inválido.' }).optional().or(z.literal('')),
  supportPhone: z.string().optional(),
  supportUrl: z.string().url({ message: 'Formato de URL inválido.' }).optional().or(z.literal('')),
});

export type SupportSettingsFormData = z.infer<typeof supportSettingsSchema>;
