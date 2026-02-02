import { useState } from 'react';
import { useVault } from '../context/VaultContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search, Plus, LogOut, Copy, Eye, EyeOff,
    Key, FileText, Code, Database, Trash2, RefreshCw,
    Download, Upload, Tags
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { generatePassword } from '../utils/generator';

export default function Dashboard() {
    const { vaultData, lockVault, addItem, removeItem, exportVault, importVault, isPanicMode } = useVault();
    const [searchTerm, setSearchTerm] = useState('');
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [selectedTag, setSelectedTag] = useState(null);

    // Defensive: Ensure vaultData is array
    const safeVaultData = Array.isArray(vaultData) ? vaultData : [];

    // Get all unique tags
    const allTags = [...new Set(safeVaultData.flatMap(item => item.tags || []))].sort();

    // Filtered Data
    const filteredData = safeVaultData.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.username && item.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (item.tags && item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())));

        const matchesTag = !selectedTag || (item.tags && item.tags.includes(selectedTag));

        return matchesSearch && matchesTag;
    });

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        // Toast could go here
    };

    const handleExport = () => {
        const data = exportVault();
        if (!data) return;

        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `primers-vault-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const text = await file.text();
            const success = await importVault(text);
            if (success) {
                alert('Vault imported successfully! Please unlock with your password.');
            } else {
                alert('Import failed. Please check the file format.');
            }
        };
        input.click();
    };

    return (
        <div className="min-h-screen pb-20">
            {/* Header */}
            <header className="sticky top-0 z-40 glass-panel border-b border-white/5 backdrop-filter backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-900/20">
                            <span className="text-white">P</span>
                        </div>
                        <span className="hidden sm:block">Primers Vault</span>
                    </div>

                    <div className="flex-1 max-w-md relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search vault..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-black/20 border border-white/10 rounded-full pl-10 pr-4 py-2 text-sm focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-all"
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleImport}
                            className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                            title="Import Vault"
                        >
                            <Upload className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleExport}
                            className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                            title="Export Vault Backup"
                        >
                            <Download className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="bg-white text-black hover:bg-gray-200 px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-colors shadow-lg shadow-white/10"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">New Item</span>
                        </button>
                        <button
                            onClick={lockVault}
                            className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition-colors"
                            title="Lock Vault"
                        >
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </header>

            {/* Tags Filter Bar */}
            {allTags.length > 0 && (
                <div className="sticky top-16 z-30 bg-[#0d1117]/95 border-b border-white/5 backdrop-blur-lg">
                    <div className="max-w-6xl mx-auto px-4 py-3">
                        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                            <Tags className="w-4 h-4 text-gray-500 flex-shrink-0" />
                            <button
                                onClick={() => setSelectedTag(null)}
                                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex-shrink-0 ${!selectedTag
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                                    }`}
                            >
                                All
                            </button>
                            {allTags.map(tag => (
                                <button
                                    key={tag}
                                    onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors flex-shrink-0 ${selectedTag === tag
                                        ? 'bg-emerald-600 text-white'
                                        : 'bg-white/5 text-gray-400 hover:bg-white/10'
                                        }`}
                                >
                                    {tag}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <main className="max-w-6xl mx-auto px-4 py-8">
                {isPanicMode && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-red-400 font-mono text-sm">DECOY MODE ACTIVE</span>
                        </div>
                    </div>
                )}

                {securityLog.some(log => log.type === 'AUTH_FAILURE' && new Date(log.timestamp) > new Date(Date.now() - 24 * 60 * 60 * 1000)) && (
                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-4 mb-6">
                        <h4 className="text-orange-400 font-bold flex items-center gap-2 mb-2 text-sm">
                            <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                            SECURITY ALERT: RECENT FAILED ATTEMPTS detected
                        </h4>
                        <div className="space-y-1">
                            {securityLog.filter(log => log.type === 'AUTH_FAILURE').slice(0, 3).map(log => (
                                <div key={log.id} className="text-xs text-orange-300/70 font-mono">
                                    [{new Date(log.timestamp).toLocaleTimeString()}] {log.detail}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {safeVaultData.length === 0 ? (

                    {
                        safeVaultData.length === 0 ? (
                            <div className="text-center py-20">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <Database className="text-gray-500 w-8 h-8" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-300">Vault is empty</h3>
                                <p className="text-gray-500 text-sm mt-1">Add your first encrypted item to get started.</p>
                                <button
                                    onClick={() => setIsAddModalOpen(true)}
                                    className="mt-6 text-emerald-400 hover:text-emerald-300 text-sm font-medium"
                                >
                                    + Add Item
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {filteredData.map(item => (
                                    <VaultItem key={item.id} item={item} onDelete={removeItem} onCopy={copyToClipboard} />
                                ))}
                            </div>
                        )
                    }
                {/* Security Footer */}
                <div className="mt-12 border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500 font-mono">
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <span>AES-256-GCM ENCRYPTED</span>
                        </div>
                        <div className="hidden sm:flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                            <span>ZERO KNOWLEDGE</span>
                        </div>
                        <div className="hidden lg:flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-orange-500/50" />
                            <span className="text-gray-500/50 font-bold">JAVA CORE: STANDBY</span>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            if (window.confirm("CONFIRM PANIC: This will instantly lock the vault and clear clipboard.")) {
                                navigator.clipboard.writeText("");
                                lockVault();
                            }
                        }}
                        className="text-red-900 hover:text-red-500 transition-colors uppercase tracking-wider hover:bg-red-500/10 px-3 py-1 rounded"
                    >
                        Panic Lock
                    </button>
                </div>
            </main>

            {/* Add Modal */}
            <AnimatePresence>
                {isAddModalOpen && (
                    <AddItemModal onClose={() => setIsAddModalOpen(false)} onAdd={addItem} />
                )}
            </AnimatePresence>
        </div>
    );
}

function VaultItem({ item, onDelete, onCopy }) {
    const [isRevealed, setIsRevealed] = useState(false);

    const getIcon = (type) => {
        switch (type) {
            case 'note': return <FileText className="w-4 h-4 text-yellow-400" />;
            case 'key': return <Key className="w-4 h-4 text-purple-400" />;
            case 'code': return <Code className="w-4 h-4 text-blue-400" />;
            default: return <Key className="w-4 h-4 text-emerald-400" />;
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group bg-[#161b22] border border-white/5 hover:border-white/10 rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden"
        >
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                        {getIcon(item.type)}
                    </div>
                    <div>
                        <h4 className="font-medium text-gray-200">{item.title}</h4>
                        <p className="text-xs text-gray-500">{item.username || 'No username'}</p>
                    </div>
                </div>
                <button
                    onClick={() => onDelete(item.id)}
                    className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>

            <div className="bg-black/30 rounded-lg p-2 font-mono text-sm text-gray-300 flex flex-col group/field relative">
                {item.type === 'note' ? (
                    <div className="max-h-32 overflow-hidden relative">
                        {isRevealed ? (
                            <SyntaxHighlighter
                                language="javascript"
                                style={vscDarkPlus}
                                customStyle={{ background: 'transparent', padding: '0', fontSize: '12px' }}
                            >
                                {item.value}
                            </SyntaxHighlighter>
                        ) : (
                            <div className="text-gray-600 italic select-none">Encrypted Note Content</div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center justify-between">
                        <span className="truncate mr-2">
                            {isRevealed ? item.value : '••••••••••••'}
                        </span>
                    </div>
                )}

                <div className="absolute top-2 right-2 flex items-center gap-1 opacity-60 group-hover/field:opacity-100 transition-opacity bg-black/50 rounded backdrop-blur-sm p-1">
                    <button onClick={() => setIsRevealed(!isRevealed)} className="p-1 hover:text-white">
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                    <button onClick={() => onCopy(item.value)} className="p-1 hover:text-white">
                        <Copy className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Tags Display */}
            {item.tags && item.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.tags.map(tag => (
                        <span
                            key={tag}
                            className="px-2 py-0.5 bg-white/5 text-gray-400 text-xs rounded-md"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            )}
        </motion.div>
    );
}

function AddItemModal({ onClose, onAdd }) {
    const [type, setType] = useState('password');
    const [title, setTitle] = useState('');
    const [username, setUsername] = useState('');
    const [value, setValue] = useState('');
    const [tags, setTags] = useState('');

    const handleGenPassword = () => {
        const pass = generatePassword(16);
        setValue(pass);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const tagsArray = tags.split(',').map(t => t.trim()).filter(t => t);
        onAdd({ type, title, username, value, tags: tagsArray });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="w-full max-w-md bg-[#1c2128] border border-white/10 rounded-2xl p-6 relative z-10 shadow-2xl"
            >
                <h2 className="text-xl font-bold mb-6">New Secure Item</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-3 gap-2 mb-4">
                        {['password', 'note', 'key'].map(t => (
                            <button
                                key={t}
                                type="button"
                                onClick={() => setType(t)}
                                className={`px-3 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${type === t
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white/5 text-gray-400 hover:bg-white/10'
                                    }`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Title</label>
                        <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full" placeholder="e.g. GitHub, AWS Root" />
                    </div>

                    {type !== 'note' && (
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Username / ID</label>
                            <input value={username} onChange={e => setUsername(e.target.value)} className="w-full" placeholder="jerry@example.com" />
                        </div>
                    )}

                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">
                            {type === 'note' ? 'Secure Note' : 'Password / Key'}
                        </label>
                        {type === 'note' ? (
                            <textarea required value={value} onChange={e => setValue(e.target.value)} className="w-full h-32" placeholder="Secret contents..." />
                        ) : (
                            <div className="relative">
                                <input required type="password" value={value} onChange={e => setValue(e.target.value)} className="w-full font-mono pr-10" placeholder="••••••••" />
                                <button
                                    type="button"
                                    onClick={handleGenPassword}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-emerald-400"
                                    title="Generate Strong Password"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-gray-500 mb-1">Tags (comma-separated)</label>
                        <input
                            value={tags}
                            onChange={e => setTags(e.target.value)}
                            className="w-full"
                            placeholder="e.g. work, aws, production"
                        />
                        <p className="text-xs text-gray-600 mt-1">Organize items with tags for easy filtering</p>
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 hover:bg-white/5 rounded-lg text-sm text-gray-400">Cancel</button>
                        <button type="submit" className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-sm font-medium">Save to Vault</button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
