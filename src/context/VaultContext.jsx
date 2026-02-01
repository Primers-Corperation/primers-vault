import { createContext, useContext, useState, useEffect } from 'react';
import { deriveKey, decryptData, createVault, encryptData } from '../utils/crypto';

const VaultContext = createContext();

export const useVault = () => useContext(VaultContext);

export const VaultProvider = ({ children }) => {
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [vaultKey, setVaultKey] = useState(null); // The CryptoKey object (in-memory only)
    const [vaultData, setVaultData] = useState([]); // The decrypted items
    const [isLoading, setIsLoading] = useState(true);

    // Load encrypted vault from localStorage on mount
    const [encryptedVault, setEncryptedVault] = useState(null);

    useEffect(() => {
        const stored = localStorage.getItem('primers-vault-v1');
        if (stored) {
            setEncryptedVault(JSON.parse(stored));
        }
        setIsLoading(false);
    }, []);

    const unlockVault = async (password) => {
        if (!encryptedVault) return false;

        try {
            // Derive key from password + stored salt
            const key = await deriveKey(password, encryptedVault.salt);

            // Verify with canary
            const canary = await decryptData(encryptedVault.canary, key);
            if (canary !== "PRIMERS_VAULT_OK") throw new Error("Invalid password");

            // Decrypt main data
            // If encryptedData is missing (legacy/empty), default to empty array
            let data = [];
            if (encryptedVault.encryptedData) {
                data = await decryptData(encryptedVault.encryptedData, key);
            }

            setVaultKey(key);
            setVaultData(data);
            setIsUnlocked(true);
            return true;
        } catch (e) {
            console.error("Unlock failed", e);
            return false;
        }
    };

    const initVault = async (password) => {
        // Generate new salt, key, and canary
        const { salt, canary } = await createVault(password);
        const key = await deriveKey(password, salt);

        // Create initial encrypted data (empty array)
        const encryptedData = await encryptData([], key);

        const vaultStorage = {
            salt,
            canary,
            encryptedData
        };

        localStorage.setItem('primers-vault-v1', JSON.stringify(vaultStorage));

        setEncryptedVault(vaultStorage);
        setVaultKey(key);
        setVaultData([]);
        setIsUnlocked(true);
    };

    const addItem = async (item) => {
        if (!vaultKey) return;
        const newData = [
            { ...item, id: crypto.randomUUID(), createdAt: new Date().toISOString() },
            ...vaultData
        ];
        setVaultData(newData);

        // Encrypt and save immediately
        const encryptedData = await encryptData(newData, vaultKey);
        const newVaultState = {
            ...encryptedVault,
            encryptedData
        };
        localStorage.setItem('primers-vault-v1', JSON.stringify(newVaultState));
        setEncryptedVault(newVaultState);
    };

    const removeItem = async (id) => {
        if (!vaultKey) return;
        const newData = vaultData.filter(item => item.id !== id);
        setVaultData(newData);

        const encryptedData = await encryptData(newData, vaultKey);
        const newVaultState = { ...encryptedVault, encryptedData };
        localStorage.setItem('primers-vault-v1', JSON.stringify(newVaultState));
        setEncryptedVault(newVaultState);
    };

    const lockVault = () => {
        setVaultKey(null);
        setVaultData([]);
        setIsUnlocked(false);
    };

    return (
        <VaultContext.Provider value={{
            isUnlocked,
            isLoading,
            hasVault: !!encryptedVault,
            vaultData,
            unlockVault,
            initVault,
            addItem,
            removeItem,
            lockVault
        }}>
            {children}
        </VaultContext.Provider>
    );
};
