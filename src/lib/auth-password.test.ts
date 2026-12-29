import { describe, expect, it } from "vitest";

import { passwordResetRedirectTo, validateNewPassword } from "./auth-password";

describe("validateNewPassword", () => {
  it("menolak sandi baru yang kurang dari 8 karakter", () => {
    expect(validateNewPassword("1234567", "1234567")).toBe("Sandi baru minimal 8 karakter.");
  });

  it("menolak konfirmasi yang berbeda", () => {
    expect(validateNewPassword("sandiBaru123", "sandiBaru124")).toBe("Ulangi sandi baru dengan sama persis.");
  });

  it("menerima sandi valid dengan konfirmasi yang sama", () => {
    expect(validateNewPassword("sandiBaru123", "sandiBaru123")).toBeNull();
  });
});

describe("passwordResetRedirectTo", () => {
  it("mengarahkan alamat editor Lovable ke halaman reset di preview aplikasi", () => {
    expect(passwordResetRedirectTo("https://418660cb-3dcf-4f57-9793-fa8b441354fc.lovableproject.com")).toBe(
      "https://id-preview--418660cb-3dcf-4f57-9793-fa8b441354fc.lovable.app/reset-password",
    );
  });

  it("mempertahankan alamat preview aplikasi", () => {
    expect(passwordResetRedirectTo("https://id-preview--418660cb-3dcf-4f57-9793-fa8b441354fc.lovable.app")).toBe(
      "https://id-preview--418660cb-3dcf-4f57-9793-fa8b441354fc.lovable.app/reset-password",
    );
  });

  it("mempertahankan domain aplikasi yang sudah dipublikasikan", () => {
    expect(passwordResetRedirectTo("https://univerpos.lovable.app")).toBe(
      "https://univerpos.lovable.app/reset-password",
    );
  });
});
