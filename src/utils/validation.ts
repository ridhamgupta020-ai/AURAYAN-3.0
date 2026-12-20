import { z } from 'zod';

export const checkoutAddressSchema = z.object({
  recipientName: z.string().trim().min(2, 'Enter the recipient full name.'),
  phone: z.string().trim().min(7, 'Enter a valid delivery phone number.'),
  line1: z.string().trim().min(4, 'Enter the street address.'),
  line2: z.string().trim().optional(),
  city: z.string().trim().min(2, 'Enter a city.'),
  state: z.string().trim().min(2, 'Enter a state or region.'),
  postalCode: z.string().trim().min(4, 'Enter a valid postal code.'),
  country: z.string().trim().min(2, 'Enter a country.'),
});

export const authLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const authRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(8, 'Use at least 8 characters for your password.'),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Please provide your name.'),
  email: z.string().trim().email('Please provide a valid email address.'),
  subject: z.string().trim().min(3, 'Please include a short subject.'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters.'),
});

export const productFormSchema = z.object({
  name: z.string().trim().min(3, 'Product name is required.'),
  subtitle: z.string().trim().min(5, 'Short subtitle is required.'),
  collectionSlug: z.string().trim().min(1),
  family: z.enum(['Woody', 'Oud', 'Amber', 'Green', 'Floral', 'Fresh']),
  priceDollars: z.coerce.number().positive('Price must be positive.'),
  stock: z.coerce.number().int().min(0, 'Stock cannot be negative.'),
});
