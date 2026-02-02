package com.primers.vault;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Scanner;

/**
 * PRIMERS VAULT CORE - JAVA EDITION
 * 
 * "Heavy Industry" Stability Layer
 * This class provides a secondary, fail-safe encryption verification mechanism.
 * 
 * Features:
 * - AES-256-GCM Encryption
 * - PBKDF2WithHmacSHA256 Key Derivation
 * - Secure Memory Handling (Best Effort)
 */
public class VaultCore {

    private static final int GCM_IV_LENGTH = 12;
    private static final int GCM_TAG_LENGTH = 128;
    private static final int SALT_LENGTH = 16;
    private static final int ITERATIONS = 600000;

    public static void main(String[] args) {
        System.out.println("==========================================");
        System.out.println("   PRIMERS VAULT - JAVA SECURITY CORE     ");
        System.out.println("   Status: STANDBY - HIGH STABILITY MODE  ");
        System.out.println("==========================================");

        if (args.length < 1) {
            printUsage();
            return;
        }

        String command = args[0];

        try {
            switch (command) {
                case "encrypt":
                    if (args.length < 3)
                        throw new IllegalArgumentException("Usage: encrypt <password> <data>");
                    performEncrypt(args[1], args[2]);
                    break;
                case "decrypt":
                    if (args.length < 3)
                        throw new IllegalArgumentException("Usage: decrypt <password> <encryptedString>");
                    performDecrypt(args[1], args[2]);
                    break;
                case "shred":
                    if (args.length < 2)
                        throw new IllegalArgumentException("Usage: shred <filepath>");
                    secureShred(args[1]);
                    break;
                case "verify":
                    if (selfTest()) {
                        System.out.println("[JAVA-CORE] Integrity Verified. AES-GCM Engine Operational.");
                    } else {
                        System.err.println("[JAVA-CORE] SELF-TEST FAILED. CRYPTO ENGINE UNSTABLE.");
                        System.exit(1);
                    }
                    break;
                default:
                    System.out.println("Unknown command: " + command);
            }
        } catch (Exception e) {
            System.err.println("[CRITICAL ERROR] Core Failure: " + e.getMessage());
            e.printStackTrace();
            System.exit(1);
        }
    }

    /**
     * DoD 5220.22-M Style Secure Delete (3-Pass)
     */
    private static void secureShred(String filepath) throws Exception {
        java.nio.file.Path path = java.nio.file.Paths.get(filepath);
        if (!java.nio.file.Files.exists(path)) {
            System.err.println("File not found: " + filepath);
            return;
        }

        long size = java.nio.file.Files.size(path);

        // Pass 1: All Zeros
        java.nio.file.Files.write(path, new byte[(int) size], java.nio.file.StandardOpenOption.WRITE);

        // Pass 2: All Ones
        byte[] ones = new byte[(int) size];
        java.util.Arrays.fill(ones, (byte) 0xFF);
        java.nio.file.Files.write(path, ones, java.nio.file.StandardOpenOption.WRITE);

        // Pass 3: Random
        byte[] random = new byte[(int) size];
        new SecureRandom().nextBytes(random);
        java.nio.file.Files.write(path, random, java.nio.file.StandardOpenOption.WRITE);

        // Final: Delete
        java.nio.file.Files.delete(path);
        System.out.println("SECURE SHRED COMPLETE: " + filepath);
    }

    /**
     * Runs a complete encryption-decryption cycle in memory to verify algorithm
     * correctness.
     */
    private static boolean selfTest() {
        try {
            String testPayload = "PRIMERS_VAULT_INTEGRITY_CHECK_" + System.currentTimeMillis();
            String password = "TEST_PASSWORD_123";

            // 1. Encrypt
            byte[] salt = new byte[SALT_LENGTH];
            new SecureRandom().nextBytes(salt);
            SecretKey key = deriveKey(password, salt);
            byte[] iv = new byte[GCM_IV_LENGTH];
            new SecureRandom().nextBytes(iv);

            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
            cipher.init(Cipher.ENCRYPT_MODE, key, spec);
            byte[] ciphertext = cipher.doFinal(testPayload.getBytes(StandardCharsets.UTF_8));

            // 2. Decrypt
            Cipher decryptCipher = Cipher.getInstance("AES/GCM/NoPadding");
            decryptCipher.init(Cipher.DECRYPT_MODE, key, spec);
            byte[] plaintext = decryptCipher.doFinal(ciphertext);

            String result = new String(plaintext, StandardCharsets.UTF_8);
            return result.equals(testPayload);

        } catch (Exception e) {
            System.err.println("Self-Test Exception: " + e.getMessage());
            return false;
        }
    }

    private static void performEncrypt(String password, String data) throws Exception {
        byte[] salt = new byte[SALT_LENGTH];
        new SecureRandom().nextBytes(salt);

        SecretKey key = deriveKey(password, salt);
        byte[] iv = new byte[GCM_IV_LENGTH];
        new SecureRandom().nextBytes(iv);

        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
        cipher.init(Cipher.ENCRYPT_MODE, key, spec);

        byte[] ciphertext = cipher.doFinal(data.getBytes(StandardCharsets.UTF_8));

        // Format: salt:iv:ciphertext (Base64 encoded)
        String encodedSalt = Base64.getEncoder().encodeToString(salt);
        String encodedIv = Base64.getEncoder().encodeToString(iv);
        String encodedCiphertext = Base64.getEncoder().encodeToString(ciphertext);

        System.out.println(encodedSalt + ":" + encodedIv + ":" + encodedCiphertext);
    }

    private static void performDecrypt(String password, String combined) throws Exception {
        String[] parts = combined.split(":");
        if (parts.length != 3)
            throw new IllegalArgumentException("Invalid encrypted format");

        byte[] salt = Base64.getDecoder().decode(parts[0]);
        byte[] iv = Base64.getDecoder().decode(parts[1]);
        byte[] ciphertext = Base64.getDecoder().decode(parts[2]);

        SecretKey key = deriveKey(password, salt);

        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        GCMParameterSpec spec = new GCMParameterSpec(GCM_TAG_LENGTH, iv);
        cipher.init(Cipher.DECRYPT_MODE, key, spec);

        byte[] plaintext = cipher.doFinal(ciphertext);
        System.out.println(new String(plaintext, StandardCharsets.UTF_8));
    }

    private static SecretKey deriveKey(String password, byte[] salt) throws Exception {
        SecretKeyFactory factory = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256");
        PBEKeySpec spec = new PBEKeySpec(password.toCharArray(), salt, ITERATIONS, 256);
        SecretKey tmp = factory.generateSecret(spec);
        return new SecretKeySpec(tmp.getEncoded(), "AES");
    }

    private static void printUsage() {
        System.out.println("Available Commands:");
        System.out.println("  verify");
        System.out.println("  encrypt <password> <data>");
        System.out.println("  decrypt <password> <token>");
    }
}
