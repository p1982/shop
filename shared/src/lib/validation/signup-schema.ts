import { z } from 'zod';

const baseSchema = z.object({
  name: z
    .string()
    .min(1, 'Full name is required')
    .min(2, 'Full name must contain at least 2 characters')
    .max(45, 'Full name can contain a maximum of 45 characters')
    .regex(
      /^[A-Za-z\s-]+$/,
      'Only Latin letters, spaces and hyphens are allowed',
    ),
  email: z.string().min(1, 'Email is required').email('Invalid email format'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must contain at least 6 characters')
    .max(255, 'Password can contain a maximum of 255 characters')
    .regex(/[A-Za-z]/, 'Password must contain Latin letters')
    .regex(/\d/, 'Password must contain numbers'),
  confirmPassword: z.string().min(1, 'Password confirmation is required'),
  agreeToTerms: z.boolean().refine((val: boolean) => val === true, {
    message: 'Agreement with the privacy policy is required',
  }),
});

type BaseSchemaType = z.infer<typeof baseSchema>;

export const schemaSignup = baseSchema
  .refine((data: BaseSchemaType) => data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword'],
  })
  .refine(
    (data: BaseSchemaType) => {
      const password = data.password.toLowerCase();
      const firstName = data.name.toLowerCase();
      return !password.includes(firstName);
    },
    {
      message: 'Password must not contain your name',
      path: ['password'],
    },
  );

export type SignupSchema = z.infer<typeof schemaSignup>;
