import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  // Length rules belong to choosing a password, not to signing in; only refuse what scrypt would refuse.
  password: z.string().min(1).max(1024),
});
export type SignInBody = z.infer<typeof signInSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(1024),
  // The rules themselves (length, common passwords, the email) are applied by passwordProblems, which names what is wrong.
  newPassword: z.string().min(1).max(1024),
});
export type ChangePasswordBody = z.infer<typeof changePasswordSchema>;
