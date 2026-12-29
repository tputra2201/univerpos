export function validateNewPassword(password: string, confirmation: string): string | null {
  if (password.length < 8) return "Sandi baru minimal 8 karakter.";
  if (password !== confirmation) return "Ulangi sandi baru dengan sama persis.";
  return null;
}
