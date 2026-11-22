export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
  resetUrl?: string;
} | null;

export const initialActionState: ActionState = null;
