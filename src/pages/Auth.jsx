import { useState } from 'react';
import { useVault } from '../context/VaultContext';
import { motion } from 'framer-motion';
import { Lock, Unlock, ArrowRight, Shield, Terminal } from 'lucide-react';

export default function Auth() {
    const { hasVault, unlockVault, initVault } = useVault();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState(''); // Only for init
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            if (hasVault) {
                const success = await unlockVault(password);
                if (!success) {
                    setError('Decryption failed. Invalid password.');
                    // Shake effect could go here
                }
            } else {
                if (password.length < 8) {
                    setError('Password must be at least 8 characters.');
                    setIsSubmitting(false);
                    return;
                }
                if (password !== confirmPassword) {
                    setError('Passwords do not match');
                    setIsSubmitting(false);
                    return;
                }
                await initVault(password);
            }
        } catch (err) {
            console.error(err);
            setError(err.message || 'An error occurred.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen w-full relative bg-[#0f1115]">
            {/* Background Elements - Fixed */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-[100px]" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px]" />
            </div>

            {/* Content - Scrollable */}
            <div className="min-h-screen flex items-center justify-center p-4 py-12 relative z-10 w-full">

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md glass-panel p-6 sm:p-8 rounded-2xl relative z-10 mx-auto"
                >
                    <div className="text-center mb-6 sm:mb-8">
                        <div className="mx-auto w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-tr from-green-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 shadow-lg shadow-green-900/20">
                            <Shield className="text-white w-6 h-6 sm:w-8 sm:h-8" />
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold mb-2">Primers Vault</h1>
                        <p className="text-gray-400 text-sm">
                            {hasVault ? 'Enter your master key to decrypt.' : 'Initialize your zero-knowledge vault.'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder={hasVault ? "Master Password" : "Create Master Password"}
                                    className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-lg focus:border-green-500/50 focus:ring-1 focus:ring-green-500/50 transition-all text-white placeholder-gray-600"
                                    autoFocus
                                    autoComplete="off"
                                    autoCorrect="off"
                                    autoCapitalize="off"
                                    spellCheck="false"
                                />
                            </div>
                        </div>

                        {!hasVault && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm Password"
                                        className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-lg focus:border-green-500/50 focus:ring-1 focus:ring-green-500/50 transition-all text-white placeholder-gray-600"
                                        autoComplete="off"
                                        autoCorrect="off"
                                        autoCapitalize="off"
                                        spellCheck="false"
                                    />
                                </div>
                            </motion.div>
                        )}

                        {error && (
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm text-center">
                                {error}
                            </motion.div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-medium py-3 rounded-lg shadow-lg shadow-green-900/20 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2"
                        >
                            {isSubmitting ? (
                                <div className="flex items-center gap-2">
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span className="text-sm">Calculating 600k Rounds...</span>
                                </div>
                            ) : (
                                <>
                                    {hasVault ? 'Decrypt Vault' : 'Initialize System'}
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 flex items-center justify-center gap-4 text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                            <Terminal className="w-3 h-3" />
                            <span>Zero-Knowledge</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Shield className="w-3 h-3" />
                            <span>AES-256-GCM</span>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
