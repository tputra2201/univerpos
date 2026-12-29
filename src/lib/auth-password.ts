export function validateNewPassword(password: string, confirmation: string): string | null {
  if (password.length < 8) return "Sandi baru minimal 8 karakter.";
  if (password !== confirmation) return "Ulangi sandi baru dengan sama persis.";
  return null;
}

/** Alamat editor tidak dapat membuka halaman aplikasi di luar Lovable. */
export function passwordResetRedirectTo(origin: string): string {
  const url = new URL(origin);
  const editorHost = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:-thr[a-z0-9_-]+)?\.lovableproject\.com$/i.exec(url.hostname);
  const projectId = editorHost?.[1];
  const appOrigin = projectId ? `https://id-preview--${projectId}.lovable.app` : url.origin;
  return `${appOrigin}/reset-password`;
}
