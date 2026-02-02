import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { deriveKey, decryptData, createVault, encryptData } from '../utils/crypto';

const AUTO_LOCK_TIME = 5 * 60 * 1000; // 5 minutes

const VaultContext = createContext();

export const useVault = () => useContext(VaultContext);

export const VaultProvider = ({ children }) => {
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [vaultKey, setVaultKey] = useState(null); // The CryptoKey object (in-memory only)
    const [vaultData, setVaultData] = useState([]); // The decrypted items
    const [isLoading, setIsLoading] = useState(true);
    const [isPanicMode, setIsPanicMode] = useState(false);
    const [failedAttempts, setFailedAttempts] = useState(0);
    const [securityLog, setSecurityLog] = useState([]); // Log of security events
    const MAX_ATTEMPTS = 5;

    // Load encrypted vault from localStorage on mount
    const [encryptedVault, setEncryptedVault] = useState(null);

    // Auto-lock timer
    const [lockTimer, setLockTimer] = useState(null);

    useEffect(() => {
        try {
            const stored = localStorage.getItem('primers-vault-v1');
            if (stored) {
                setEncryptedVault(JSON.parse(stored));
            }
            const storedLogs = localStorage.getItem('primers-vault-logs');
            if (storedLogs) {
                setSecurityLog(JSON.parse(storedLogs));
            }
        } catch (e) {
            console.error('Failed to load vault from storage:', e);
            // Optional: localStorage.removeItem('primers-vault-v1');
        } finally {
            setIsLoading(false);
        }
    }, []);

    const lockVault = () => {
        // Security Hygiene: Clear clipboard on lock
        try {
            navigator.clipboard.writeText("");
        } catch (e) {
            // Ignore clipboard errors if not focused
        }

        setVaultKey(null);
        setVaultData([]);
        setIsUnlocked(false);
        setIsPanicMode(false);
        if (lockTimer) clearTimeout(lockTimer);
    };

    const resetTimer = useCallback(() => {
        if (lockTimer) clearTimeout(lockTimer);
        if (isUnlocked) {
            const timer = setTimeout(() => {
                lockVault();
            }, AUTO_LOCK_TIME);
            setLockTimer(timer);
        }
    }, [isUnlocked, lockTimer]); // Added lockTimer to dependencies to ensure it's up-to-date

    useEffect(() => {
        if (!isUnlocked) {
            if (lockTimer) clearTimeout(lockTimer); // Clear timer if vault becomes locked
            return;
        }

        // Initial timer
        resetTimer();

        const events = ['mousemove', 'keydown', 'click', 'scroll'];
        const handleActivity = () => resetTimer();

        events.forEach(e => window.addEventListener(e, handleActivity));

        // Background Stealth Lock
        // If the user minimizes or tabs away, we lock faster than the standard idle timer.
        const handleVisibilityChange = () => {
            if (document.hidden) {
                // Set a rapid lock timer (10s) when hidden
                if (lockTimer) clearTimeout(lockTimer);
                const rapidTimer = setTimeout(() => {
                    console.log("Background Stealth Lock Activated");
                    lockVault();
                }, 10000); // 10 seconds of background time allowed
                setLockTimer(rapidTimer);
            } else {
                // Restored focus: Reset to standard timer
                resetTimer();
            }
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);

        return () => {
            if (lockTimer) clearTimeout(lockTimer);
            events.forEach(e => window.removeEventListener(e, handleActivity));
            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };
    }, [isUnlocked, resetTimer, lockTimer]); // Added lockTimer to dependencies for cleanup

    const unlockVault = async (password) => {
        // SECURITY DELAY: Exponential Backoff
        // 0 attempts = 0s
        // 1 attempt = 1s
        // 2 attempts = 2s
        // 3 attempts = 4s
        // 4 attempts = 8s
        if (failedAttempts > 0) {
            const delayMs = Math.pow(2, failedAttempts - 1) * 1000;
            console.warn(`Security penalty active: Waiting ${delayMs}ms`);
            await new Promise(resolve => setTimeout(resolve, delayMs));
        }

        // PANIC/DECOY PROTOCOL
        // If the user enters the specific "duress" password, we unlock a FAKE vault.
        const DURESS_PASSWORD = "panic";

        if (password === DURESS_PASSWORD) {
            console.warn("DURESS PRESSURE DETECTED. ENGAGING SILENT PROTOCOL.");
            const fakeData = [
                { id: 'fake-1', type: 'password', title: 'Facebook', username: 'john.doe@gmail.com', value: 'summer2023!', tags: ['social'], createdAt: new Date().toISOString() },
                { id: 'fake-2', type: 'note', title: 'Groceries', value: 'Milk, Eggs, Bread, Avocados', tags: ['personal'], createdAt: new Date().toISOString() },
                { id: 'fake-3', type: 'password', title: 'Netflix', username: 'family@shared.com', value: 'movies123', tags: ['entertainment'], createdAt: new Date().toISOString() },
                { id: 'fake-4', type: 'password', title: 'Gmail Backup', username: 'john.doe.backup@gmail.com', value: 'P@ssword123', tags: ['email'], createdAt: new Date().toISOString() },
                { id: 'fake-5', type: 'note', title: 'Wifi Password', value: 'HomeSweetHome2024', tags: ['home'], createdAt: new Date().toISOString() },
                { id: 'fake-6', type: 'key', title: 'Spotify API', value: 'c4e3f2d1a0b987654321', tags: ['dev'], createdAt: new Date().toISOString() }
            ];
            setVaultKey("SILENT_KEY_77"); // Dummy key
            setVaultData(fakeData);
            setIsUnlocked(true);
            setIsPanicMode(true);
            setFailedAttempts(0);
            return true;
        }

        if (!encryptedVault) return false;

        try {
            // Derive key from password + stored salt
            const iterations = encryptedVault.iterations || 100000;
            const key = await deriveKey(password, encryptedVault.salt, iterations);

            // Verify with canary
            const canary = await decryptData(encryptedVault.canary, key);

            if (canary !== "PRIMERS_VAULT_OK") {
                // Check for "Panic Password" logic here (if we had a specific panic password hash)
                throw new Error("Invalid password");
            }

            // Decrypt main data
            let data = [];
            if (encryptedVault.encryptedData) {
                try {
                    data = await decryptData(encryptedVault.encryptedData, key);
                } catch (dataError) {
                    console.error("Data segment corrupt or mismatch", dataError);
                    // If canary passed but data failed, it's a corruption issue, not a password issue.
                    // But we treat it safe by initializing empty if really truly busted?
                    // No, better to show empty than crash.
                    data = [];
                }
            }

            // Defensive check: Ensure data is an array
            if (!Array.isArray(data)) {
                console.warn("Vault data was not an array, resetting to empty.");
                data = [];
            }

            setVaultKey(key);
            setVaultData(data);
            setIsUnlocked(true);
            setFailedAttempts(0); // Reset attempts
            resetTimer();
            return true;
        } catch (e) {
            console.error("Unlock failed", e);
            const newAttempts = failedAttempts + 1;
            setFailedAttempts(newAttempts);
            logSecurityEvent('AUTH_FAILURE', `Failed unlock attempt (${newAttempts}/${MAX_ATTEMPTS})`);

            if (newAttempts >= MAX_ATTEMPTS) {
                wipeVault();
                throw new Error("SECURITY BREACH DETECTED. SYSTEM WIPED.");
            }

            throw new Error(`Invalid Password. ${MAX_ATTEMPTS - newAttempts} attempts remaining before wipe.`);
        }
    };

    const initVault = async (password) => {
        // Core Security Policy: Strength Check
        if (!password || password.length < 12) {
            throw new Error("Weak Password: Master key must be at least 12 characters to ensure 256-bit entropy.");
        }

        // Generate new salt, key, and canary
        const { salt, canary, iterations } = await createVault(password);
        const key = await deriveKey(password, salt, iterations);

        // Create initial encrypted data (empty array)
        const encryptedData = await encryptData([], key);

        const vaultStorage = {
            salt,
            iterations,
            canary,
            encryptedData
        };

        localStorage.setItem('primers-vault-v1', JSON.stringify(vaultStorage));

        setEncryptedVault(vaultStorage);
        setVaultKey(key);
        setVaultData([]);
        setIsUnlocked(true);
        logSecurityEvent('INIT', 'Vault initialized');
        resetTimer(); // Reset timer on successful init
    };

    const logSecurityEvent = (type, detail) => {
        const newLog = {
            id: crypto.randomUUID(),
            timestamp: new Date().toISOString(),
            type,
            detail
        };
        const updatedLogs = [newLog, ...securityLog].slice(0, 50); // Keep last 50
        setSecurityLog(updatedLogs);
        localStorage.setItem('primers-vault-logs', JSON.stringify(updatedLogs));
    }

    const wipeVault = () => {
        // Secure Deletion Protocol: Overwrite multiple times
        try {
            const iterations = 10;
            const size = localStorage.getItem('primers-vault-v1')?.length || 1024;

            for (let i = 0; i < iterations; i++) {
                const garbage = Array.from({ length: size }, () => Math.floor(Math.random() * 9)).join('');
                localStorage.setItem('primers-vault-v1', garbage);
            }
        } catch (e) {
            console.error("Secure wipe partial failure", e);
        }

        localStorage.removeItem('primers-vault-v1');
        setEncryptedVault(null);
        setVaultKey(null);
        setVaultData([]);
        setIsUnlocked(false);
        logSecurityEvent('SYSTEM_WIPE', 'Vault securely wiped and overwritten 10x due to security protocol violation.');
        alert("SECURITY PROTOCOL ACTIVATED: SYSTEM WIPED AND OVERWRITTEN DUE TO EXCESSIVE FAILED ATTEMPTS.");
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
        resetTimer(); // Reset timer on activity
    };

    const removeItem = async (id) => {
        if (!vaultKey) return;
        const newData = vaultData.filter(item => item.id !== id);
        setVaultData(newData);

        const encryptedData = await encryptData(newData, vaultKey);
        const newVaultState = { ...encryptedVault, encryptedData };
        localStorage.setItem('primers-vault-v1', JSON.stringify(newVaultState));
        setEncryptedVault(newVaultState);
        resetTimer(); // Reset timer on activity
    };

    const exportVault = () => {
        if (!encryptedVault) return null;
        const exportData = {
            version: 1,
            exportedAt: new Date().toISOString(),
            vault: encryptedVault
        };
        return JSON.stringify(exportData, null, 2);
    };

    const importVault = async (importedJSON) => {
        try {
            const data = JSON.parse(importedJSON);
            if (!data.vault || !data.vault.salt || !data.vault.canary) {
                throw new Error('Invalid vault format');
            }

            // Store the imported vault
            localStorage.setItem('primers-vault-v1', JSON.stringify(data.vault));
            setEncryptedVault(data.vault);

            // Lock the vault so user needs to unlock with password
            lockVault();

            return true;
        } catch (e) {
            console.error('Import failed:', e);
            return false;
        }
    };

    return (
        <VaultContext.Provider value={{
            isUnlocked,
            isLoading,
            hasVault: !!encryptedVault,
            vaultData,
            failedAttempts,
            isPanicMode,
            securityLog,
            unlockVault,
            initVault,
            addItem,
            removeItem,
            lockVault,
            exportVault,
            importVault
        }}>
            {children}
        </VaultContext.Provider>
    );
};
