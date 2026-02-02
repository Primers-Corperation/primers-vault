// Zero-knowledge encryption utilities using Web Crypto API

// Generate a random salt
export const generateSalt = () => {
  return window.crypto.getRandomValues(new Uint8Array(16));
};

// Generate a random IV for AES-GCM
export const generateIV = () => {
  return window.crypto.getRandomValues(new Uint8Array(12));
};

// Derive a key from a password and salt using PBKDF2
export const deriveKey = async (password, saltBuffer, iterations = 100000) => {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );

  return await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: new Uint8Array(saltBuffer),
      iterations: iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false, // non-extractable key for security
    ["encrypt", "decrypt"]
  );
};

// ... (encryptData and decryptData remain unchanged) ...

// Encrypt data (object or string)
export const encryptData = async (data, key) => {
  const enc = new TextEncoder();
  const encodedData = enc.encode(JSON.stringify(data));
  const iv = generateIV();

  const encryptedContent = await window.crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: iv,
    },
    key,
    encodedData
  );

  // Return simpler object for storage
  return {
    iv: Array.from(iv),
    ciphertext: Array.from(new Uint8Array(encryptedContent)),
  };
};

// Decrypt data
export const decryptData = async (encryptedData, key) => {
  const { iv, ciphertext } = encryptedData;
  const dec = new TextDecoder();

  try {
    const decryptedContent = await window.crypto.subtle.decrypt(
      {
        name: "AES-GCM",
        iv: new Uint8Array(iv),
      },
      key,
      new Uint8Array(ciphertext)
    );

    return JSON.parse(dec.decode(decryptedContent));
  } catch (e) {
    console.error("Decryption error:", e);
    throw new Error("Decryption failed");
  }
};

// Helper to check if a password unlocks the vault (by attempting to decrypt a canary value)
export const createVault = async (password) => {
  const iterations = 600000; // NIST recommendation
  const salt = generateSalt();
  const key = await deriveKey(password, salt, iterations);
  const canary = "PRIMERS_VAULT_OK";
  const encryptedCanary = await encryptData(canary, key);

  return {
    salt: Array.from(salt),
    iterations,
    canary: encryptedCanary,
    data: [] // Initial empty data
  };
};
