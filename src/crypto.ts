import * as SecureKeyStore from './plugins/asyncSecureKeyStore';
import { createMD5 } from "hash-wasm";

export function randomString(length: number) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
    const randomValues = crypto.getRandomValues(new Uint8Array(length));
    const result: string[] = [];
    for (const randomValue of randomValues) {
        const randomChar = chars[randomValue % chars.length];
        result.push(randomChar);
    }
    return result.join('');
}

const ENCRYPTION_PIN_PREFIX = '&PQo46gslc<eFg#uKYwDu$FqyW)+9vrVc8U{tM4P';
export async function decryptToken(token: string, pinCode: string) {
    if (isEncrypted(token)) {
        const state = await SecureKeyStore.getState();
        return decrypt(token, `${ENCRYPTION_PIN_PREFIX}${state}${pinCode}`);
    }
    return token;
}

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

export async function sha256(input: string) {
    const inputBuffer = textEncoder.encode(input);
    const hashBuffer = await crypto.subtle.digest("SHA-256", inputBuffer);
    const hashBytes = new Uint8Array(hashBuffer);
    return uint8ArrayToBase64(hashBytes);
}

export function isEncrypted(base64: string) {
    // The first 8 bytes of an encrypted value is always "Salted__".
    // The base64 encoding of "Salted__" is "U2FsdGVkX1".
    return base64.startsWith("U2FsdGVkX1");
}

// OpenSSL AES-CBC encryption
export async function encrypt(input: string, key: string) {
    const salt = window.crypto.getRandomValues(new Uint8Array(8));
    const { iv, cryptoKey } = await deriveIVAndKey(key, salt, "encrypt");

    // Encrypt the plaintext
    const plaintextBytes = textEncoder.encode(input);
    const encryptedArrayBuffer = await window.crypto.subtle.encrypt(
        { name: "AES-CBC", iv },
        cryptoKey,
        plaintextBytes
    );

    // Build the OpenSSL-format output: "Salted__" + salt + ciphertext
    const header = textEncoder.encode("Salted__");
    const ciphertext = new Uint8Array(encryptedArrayBuffer);
    const output = new Uint8Array(header.length + salt.length + ciphertext.length);
    output.set(header, 0);
    output.set(salt, header.length);
    output.set(ciphertext, header.length + salt.length);
    return uint8ArrayToBase64(output);
}

export async function decrypt(encryptedBase64: string, key: string) {
    // Parse the CryptoJS format
    const encryptedBytesWithSalt = base64ToUint8Array(encryptedBase64);
    const salt = encryptedBytesWithSalt.slice(8, 16);
    const ciphertext = encryptedBytesWithSalt.slice(16);
    const { iv, cryptoKey } = await deriveIVAndKey(key, salt, "decrypt");

    // Perform the decryption
    const decryptedArrayBuffer = await window.crypto.subtle.decrypt(
        { name: "AES-CBC", iv },
        cryptoKey,
        ciphertext
    );

    // Decode the ArrayBuffer result back to a UTF-8 string
    return textDecoder.decode(decryptedArrayBuffer);
}

async function deriveIVAndKey(key: string, salt: Uint8Array<ArrayBuffer>, keyUsage: KeyUsage) {
    const KEY_SIZE = 32;
    const IV_SIZE = 16;
    const derivedBytes = await evpBytesToKey(key, salt, KEY_SIZE, IV_SIZE);
    const keyBytes = derivedBytes.slice(0, KEY_SIZE);
    const iv = derivedBytes.slice(KEY_SIZE, KEY_SIZE + IV_SIZE);

    const cryptoKey = await window.crypto.subtle.importKey(
        "raw", keyBytes, { name: "AES-CBC" }, false, [keyUsage]
    );
    return { iv, cryptoKey };
}

// Implements the OpenSSL EVP_BytesToKey KDF using hash-wasm MD5
async function evpBytesToKey(key: string, salt: Uint8Array<ArrayBuffer>, keyLen: number, ivLen: number) {
    const keyBytes = textEncoder.encode(key);
    let derivedBytes = new Uint8Array(0);
    let M: Uint8Array<ArrayBufferLike> = new Uint8Array(0);
    
    const totalLength = keyLen + ivLen;
    while (derivedBytes.length < totalLength) {
        const hasher = await createMD5();
        hasher.update(M);
        hasher.update(keyBytes);
        hasher.update(salt);
        M = hasher.digest("binary");

        derivedBytes = new Uint8Array([...derivedBytes, ...M]);
    }
    return derivedBytes.slice(0, totalLength);
}

function base64ToUint8Array(base64: string) {
    const binaryString = window.atob(base64);
    const length = binaryString.length;
    const bytes = new Uint8Array(length);
    for (let i = 0; i < length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
}

function uint8ArrayToBase64(bytes: Uint8Array<ArrayBuffer>) {
    let binary = '';
    for (const byte of bytes) {
        binary += String.fromCharCode(byte);
    }
    return window.btoa(binary);
}
