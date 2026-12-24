import { encrypt as sm4Encrypt, decrypt as sm4Decrypt } from "./sm4";

const SECRET_KEY = "OaC4E0ZmOZkw8gw5";

export function encrypt(data: string): string {
  return sm4Encrypt(data, SECRET_KEY);
}

export function decrypt(data: string): string {
  try {
    return sm4Decrypt(data, SECRET_KEY);
  } catch (error) {
    console.error("Decryption error:", error);
    return "";
  }
}
