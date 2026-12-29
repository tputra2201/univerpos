import { describe, expect, it } from "vitest";

import { validateNewPassword } from "./auth-password";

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
