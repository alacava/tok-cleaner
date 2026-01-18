'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchClient } from '@/lib/api';
import { Play, Zap, LogOut, Settings, Clock, Activity, CheckCircle, XCircle, Loader2, AlertCircle, BarChart3, ScanLine, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

interface ScanJob {
    id: number;
    status: string;
    job_type: string;
    created_at: string;
    result_summary: string;
}

interface VisitedAccount {
    id: number;
    tiktok_username: string;
    nickname: string;
    status: string;
    last_posted_at: string;
    last_scanned_at: string;
}

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export default function DashboardPage() {
    const [jobs, setJobs] = useState<ScanJob[]>([]);
    const [accounts, setAccounts] = useState<VisitedAccount[]>([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const router = useRouter();

    const loadJobs = async () => {
        try {
            const res = await fetchClient('/scanner/jobs');
            if (res.ok) {
                setJobs(await res.json());
            }
        } catch (e) {
            console.error(e);
        } finally {
            setInitialLoading(false);
        }
    };

    const loadAccounts = async () => {
        try {
            const res = await fetchClient('/users/following');
            if (res.ok) {
                setAccounts(await res.json());
            }
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        loadJobs();
        loadAccounts();
        const interval = setInterval(() => {
            loadJobs();
            loadAccounts();
        }, 5000); // Polling for updates
        return () => clearInterval(interval);
    }, []);

    const triggerScan = async (full: boolean) => {
        setLoading(true);
        try {
            const res = await fetchClient('/scanner/scan', {
                method: 'POST',
                body: JSON.stringify({ job_type: full ? 'full' : 'incremental' })
            });
            if (res.ok) {
                loadJobs();
            } else {
                alert('Failed to start scan');
            }
        } catch (e) {
            console.error(e);
            alert('Error starting scan');
        } finally {
            setLoading(false);
        }
    };

    const fileInputRef = useState<HTMLInputElement | null>(null);

    const handleImportClick = () => {
        document.getElementById('file-upload')?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const file = e.target.files[0];
        const formData = new FormData();
        formData.append('file', file);

        setLoading(true);
        try {
            // Note: fetchClient might default to JSON headers, so we might need to override or use raw fetch if it forces Content-Type.
            // Assuming fetchClient handles it or we pass a flag. 
            // If fetchClient sets Content-Type: application/json automatically, we need to avoid that for FormData.
            // Let's us raw fetch with token if needed, or try fetchClient with body=formData and NO headers (browser sets boundary).

            const token = localStorage.getItem('token');
            const res = await fetch('http://localhost:8000/scanner/import', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData
            });

            if (res.ok) {
                const data = await res.json();
                alert(data.message);
                loadAccounts();
            } else {
                alert('Import failed');
            }
        } catch (e) {
            console.error(e);
            alert('Error uploading file');
        } finally {
            setLoading(false);
            // Reset input
            if (e.target) e.target.value = '';
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/login');
    };

    const StatusBadge = ({ status }: { status: string }) => {
        const styles = {
            completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-[0_0_10px_-4px_rgba(16,185,129,0.5)]",
            processing: "bg-blue-500/10 text-blue-400 border-blue-500/20 shadow-[0_0_10px_-4px_rgba(59,130,246,0.5)]",
            failed: "bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_-4px_rgba(239,68,68,0.5)]",
            pending: "bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_-4px_rgba(245,158,11,0.5)]",
        }[status] || "bg-slate-500/10 text-slate-400";

        const Icon = {
            completed: CheckCircle,
            processing: Loader2,
            failed: XCircle,
            pending: Clock
        }[status] || Clock;

        return (
            <span className={cn("px-3 py-1 rounded-full text-xs font-semibold border flex items-center gap-1.5 w-fit backdrop-blur-sm", styles)}>
                <Icon className={cn("w-3.5 h-3.5", status === 'processing' && "animate-spin")} />
                <span className="capitalize">{status}</span>
            </span>
        );
    };

    if (initialLoading) {
        return <div className="min-h-screen bg-black flex items-center justify-center"><Loader2 className="w-10 h-10 text-pink-500 animate-spin" /></div>;
    }

    const lastScan = jobs.length > 0 ? jobs[0] : null;

    return (
        <div className="min-h-screen aurora-bg font-sans text-slate-200 p-6 md:p-12">
            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <motion.header
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col md:flex-row justify-between items-center gap-4 glass-panel p-6 rounded-3xl"
                >
                    <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-pink-500 to-violet-600 flex items-center justify-center shadow-lg shadow-pink-500/20 ring-1 ring-white/10">
                            <Zap className="text-white w-7 h-7 fill-current" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-white tracking-tight">Dashboard</h1>
                            <p className="text-slate-400 text-sm font-medium">Manage your TikTok ecosystem.</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button variant="glass" size="icon" onClick={() => router.push('/settings')}>
                            <Settings className="w-5 h-5" />
                        </Button>
                        <Button variant="ghost" className="text-slate-400 hover:text-red-400" onClick={handleLogout}>
                            <LogOut className="w-5 h-5 mr-2" />
                            Logout
                        </Button>
                    </div>
                </motion.header>

                {/* Action Grid */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                    {/* Primary Action */}
                    <motion.div variants={item} className="md:col-span-2">
                        <Card className="h-full relative overflow-hidden border-white/10 bg-black/40 group">
                            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-pink-600/20 rounded-full blur-[100px] group-hover:bg-pink-600/30 transition-all duration-700" />
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Activity className="w-5 h-5 text-pink-500" />
                                    Scan Operations
                                </CardTitle>
                                <CardDescription>Select a scanning mode to clean your account.</CardDescription>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-10">
                                <button
                                    onClick={() => triggerScan(true)}
                                    disabled={loading}
                                    className="relative p-6 rounded-2xl bg-gradient-to-br from-pink-600/80 to-violet-600/80 hover:from-pink-500 hover:to-violet-500 transition-all text-left shadow-lg shadow-pink-900/20 hover:shadow-pink-500/20 hover:-translate-y-1 group/btn disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 border border-white/10"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-3 bg-white/20 rounded-xl backdrop-blur-md">
                                            {loading ? <Loader2 className="w-6 h-6 animate-spin text-white" /> : <ScanLine className="w-6 h-6 text-white" />}
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-1 bg-white/20 rounded-md backdrop-blur-md text-white border border-white/10">RECOMMENDED</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-1">Full System Scan</h3>
                                    <p className="text-pink-100/80 text-sm font-medium">Deep analysis of all followed accounts.</p>
                                </button>

                                <button
                                    onClick={() => triggerScan(false)}
                                    disabled={loading}
                                    className="p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] transition-all text-left border border-white/[0.05] hover:border-white/20 hover:-translate-y-1 group/btn disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                                >
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-3 bg-slate-800 rounded-xl">
                                            <Zap className="w-6 h-6 text-violet-400" />
                                        </div>
                                        <span className="text-[10px] font-bold px-2 py-1 bg-slate-800 rounded-md text-slate-400 border border-slate-700">DAILY CHECK</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mb-1">Quick Incremental</h3>
                                    <p className="text-slate-400 text-sm font-medium">Rapid check of 200 random accounts.</p>
                                </button>

                                <button
                                    onClick={handleImportClick}
                                    disabled={loading}
                                    className="sm:col-span-2 p-6 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] transition-all text-center border border-white/[0.05] hover:border-white/20 hover:-translate-y-1 group/btn disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex flex-col items-center justify-center gap-2"
                                >
                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        accept=".json,.csv"
                                        onChange={handleFileChange}
                                    />
                                    <div className="p-3 bg-emerald-500/10 rounded-xl mb-1">
                                        <Upload className="w-6 h-6 text-emerald-400" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white">Import Data File</h3>
                                        <p className="text-slate-400 text-sm font-medium">Upload JSON or CSV from TikTok Export.</p>
                                    </div>
                                </button>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Stats Panel */}
                    <motion.div variants={item}>
                        <Card className="h-full bg-black/40 border-white/10 relative overflow-hidden">
                            <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-pink-500 to-violet-500" />
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="w-5 h-5 text-violet-500" />
                                    Overview
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6">
                                <div className="flex items-baseline justify-between p-4 rounded-xl bg-white/5 border border-white/5">
                                    <div>
                                        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">Total Scans</p>
                                        <p className="text-4xl font-bold text-white tracking-tight">{jobs.length}</p>
                                    </div>
                                    <div className="p-2 bg-violet-500/20 rounded-lg">
                                        <Activity className="w-5 h-5 text-violet-400" />
                                    </div>
                                </div>

                                <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Last Job Status</p>
                                    <div className="flex justify-between items-center">
                                        {lastScan ? <StatusBadge status={lastScan.status} /> : <span className="text-slate-500 text-sm">No scans</span>}
                                        <span className="text-xs text-slate-500 font-mono">
                                            {lastScan ? new Date(lastScan.created_at).toLocaleDateString() : 'N/A'}
                                        </span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                </motion.div>



                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Scanned Accounts Table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                    >
                        <Card className="bg-black/40 border-white/10 overflow-hidden h-full flex flex-col">
                            <CardHeader className="border-b border-white/10 pb-4">
                                <CardTitle className="flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                                    Scanned Accounts
                                </CardTitle>
                                <CardDescription>Real-time results from your TikTok scan.</CardDescription>
                            </CardHeader>
                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white/[0.02] text-slate-400 uppercase font-semibold text-xs tracking-wider sticky top-0 z-10 backdrop-blur-sm">
                                        <tr>
                                            <th className="px-6 py-4">User</th>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4 text-right">Last Posted</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {accounts.length === 0 ? (
                                            <tr>
                                                <td colSpan={3} className="px-6 py-12 text-center text-slate-500">
                                                    No accounts scanned yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            accounts.map((acc) => (
                                                <tr key={acc.id} className="hover:bg-white/[0.02] transition-colors">
                                                    <td className="px-6 py-3">
                                                        <div className="font-medium text-white">{acc.nickname}</div>
                                                        <div className="text-xs text-slate-500 font-mono">@{acc.tiktok_username}</div>
                                                    </td>
                                                    <td className="px-6 py-3">
                                                        <span className={cn(
                                                            "px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider border",
                                                            acc.status === 'active'
                                                                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                                                                : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                                                        )}>
                                                            {acc.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-3 text-right text-slate-400 text-xs">
                                                        {acc.last_posted_at ? new Date(acc.last_posted_at).toLocaleDateString() : 'Unknown'}
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </motion.div>

                    {/* Recent Jobs Table */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Card className="bg-black/40 border-white/10 overflow-hidden h-full flex flex-col">
                            <CardHeader className="border-b border-white/10 pb-4">
                                <CardTitle>Activity Log</CardTitle>
                            </CardHeader>

                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-white/[0.02] text-slate-400 uppercase font-semibold text-xs tracking-wider sticky top-0 z-10 backdrop-blur-sm">
                                        <tr>
                                            <th className="px-6 py-4">Status</th>
                                            <th className="px-6 py-4">Info</th>
                                            <th className="px-6 py-4 text-right">Time</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {jobs.map((job) => (
                                            <tr key={job.id} className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="px-6 py-3">
                                                    <StatusBadge status={job.status} />
                                                </td>
                                                <td className="px-6 py-3">
                                                    <div className="flex flex-col">
                                                        <span className={cn(
                                                            "font-bold text-[10px] uppercase w-fit mb-1",
                                                            job.job_type === 'full' ? 'text-pink-400' : 'text-violet-400'
                                                        )}>
                                                            {job.job_type}
                                                        </span>
                                                        <span className="text-xs text-slate-400 truncate max-w-[150px]">
                                                            {job.result_summary || "Processing..."}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3 text-slate-500 text-right font-mono text-xs">
                                                    {new Date(job.created_at).toLocaleTimeString()}
                                                </td>
                                            </tr>
                                        ))}
                                        {jobs.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-6 py-12 text-center text-slate-500">
                                                    No activity yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </Card>
                    </motion.div>
                </div>
            </div>
        </div>
    );
}

