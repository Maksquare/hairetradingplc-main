import { z } from 'zod';

export const inquirySchema = z.object({
  fullName: z.string().min(2, 'Please provide your full name').max(100),
  company: z.string().max(120).optional().nullable(),
  email: z.string().email('Please enter a valid business email address'),
  phone: z.string().max(40).optional().nullable(),
  inquiryType: z.enum(['PRODUCT_INFORMATION', 'WHOLESALE_ORDER', 'DISTRIBUTION', 'GENERAL']),
  productId: z.string().optional().nullable(),
  productName: z.string().optional().nullable(),
  message: z.string().min(10, 'Please enter a message of at least 10 characters').max(3000),
  privacyConsent: z.boolean().refine((val) => val === true, {
    message: 'You must consent to commercial inquiry processing',
  }),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const productSchema = z.object({
  name: z.string().min(2, 'Product name is required').max(150),
  slug: z.string().min(2).max(150),
  shortDescription: z.string().min(10, 'Short description is required').max(400),
  fullDescription: z.string().min(20, 'Full description is required'),
  categoryId: z.string().min(1, 'Category is required'),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  displayOrder: z.number().int().default(0),
  seoTitle: z.string().max(200).optional().nullable(),
  seoDescription: z.string().max(350).optional().nullable(),
  features: z.string().optional().nullable(),
  specifications: z.string().optional().nullable(),
  storageInstructions: z.string().optional().nullable(),
  packagingFormatsSummary: z.string().optional().nullable(),
});

export const packagingOptionSchema = z.object({
  formatName: z.string().min(2, 'Packaging format name is required'),
  size: z.string().min(1, 'Size is required'),
  dimensions: z.string().max(100).optional().nullable(),
  netWeight: z.string().max(50).optional().nullable(),
  unitsPerCarton: z.string().max(50).optional().nullable(),
  description: z.string().max(300).optional().nullable(),
  isAvailable: z.boolean().default(true),
  displayOrder: z.number().int().default(0),
});

export const siteSettingsSchema = z.object({
  companyName: z.string().min(2),
  tagline: z.string().min(2),
  heroHeadline: z.string().min(10),
  heroSubheadline: z.string().min(10),
  aboutExcerpt: z.string().min(10),
  qualityPhilosophy: z.string().min(10),
  phone: z.string().min(3),
  email: z.string().email(),
  address: z.string().min(3),
  businessHours: z.string().min(3),
  serviceAreas: z.string().min(3),
  officialNotice: z.string().optional().nullable(),
  socialLinkedin: z.string().optional().nullable(),
  socialTelegram: z.string().optional().nullable(),
  socialFacebook: z.string().optional().nullable(),
  showWhyWorkWithUs: z.boolean().default(false),
  showQualitySection: z.boolean().default(true),
  showLeadership: z.boolean().default(false),
});

