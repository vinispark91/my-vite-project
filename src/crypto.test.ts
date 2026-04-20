import { describe, it, expect, beforeAll, vi } from "vitest";
import { webcrypto } from "node:crypto";

// mock config before importing crypto
/*vi.mock("./config", () => ({
  defaultConfig: {},
}));

vi.mock("./config/config.fot", () => ({
  default: {},
}));

vi.mock("./config/config.fop", () => ({
  default: {},
}));

vi.mock("./config/config.fos", () => ({
  default: {},
}));*/

import { encrypt, decrypt, isEncrypted } from "./crypto";

/*beforeAll(() => {
  Object.defineProperty(globalThis, "crypto", {
    value: webcrypto,
    configurable: true,
  });

  Object.defineProperty(window, "crypto", {
    value: webcrypto,
    configurable: true,
  });

  Object.defineProperty(window, "atob", {
    value: (data: string) => Buffer.from(data, "base64").toString("binary"),
    configurable: true,
  });

  Object.defineProperty(window, "btoa", {
    value: (data: string) => Buffer.from(data, "binary").toString("base64"),
    configurable: true,
  }); 
});*/

describe("crypto basic test", () => {
  it("should encrypt and decrypt correctly", async () => {
    const input = "Hello123";
    const key = "MySecretKey";

    const encrypted = await encrypt(input, key);
    const decrypted = await decrypt(encrypted, key);
     console.log("Input:", input);
   console.log("Encrypted:", encrypted);
    console.log("Decrypted:", decrypted);
    expect(encrypted).not.toBe(input);
    expect(isEncrypted(encrypted)).toBe(true);
    expect(decrypted).toBe(input);
  });
});