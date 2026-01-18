'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchClient } from '@/lib/api';
import { ArrowLeft, Save, Mail, Slack, Terminal, Loader2, Check, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function SettingsPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({
        notify_email: true,
        notify_slack: false,
        slack_webhook_url: '',
        notify_discord: false,
        discord_webhook_url: '',
        tiktok_session_id: '',
        tiktok_username: '',
        days_until_inactive: 90,
    });

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const res = await fetchClient('/users/me');
            if (res.ok) {
                const user = await res.json();
                setFormData({
                    notify_email: user.notify_email ?? true,
                    notify_slack: user.notify_slack ?? false,
                    slack_webhook_url: user.slack_webhook_url ?? '',
                    notify_discord: user.notify_discord ?? false,
                    discord_webhook_url: user.discord_webhook_url ?? '',
                    tiktok_session_id: user.tiktok_session_id ?? '',
                    tiktok_username: user.tiktok_username ?? '',
                    days_until_inactive: user.days_until_inactive ?? 90,
                });
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSuccess(false);
        try {
            const res = await fetchClient('/users/me', {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setSuccess(true);
                setTimeout(() => setSuccess(false), 3000);
            } else {
                alert('Failed to save settings');
            }
        } catch (e) {
            console.error(e);
            alert('Error saving settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="min-h-screen bg-black flex items-center justify-center"><Loader2 className="w-10 h-10 text-pink-500 animate-spin" /></div>;

    return (
        <div className="min-h-screen aurora-bg font-sans text-slate-200 p-6 md:p-12 flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4 }}
                className="max-w-2xl w-full space-y-8"
            >

                {/* Header */}
                <div className="flex items-center gap-4">
                    <Button variant="glass" size="icon" onClick={() => router.push('/dashboard')}>
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold text-white tracking-tight">Settings</h1>
                        <p className="text-slate-400 font-medium">Configure your notification preferences.</p>
                    </div>
                </div>

                <Card className="bg-black/40 border-white/10 relative overflow-hidden backdrop-blur-xl">
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-[120px]" />

                    <form onSubmit={handleSubmit} className="relative z-10">
                        <CardContent className="space-y-8 p-8">

                            {/* Email Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-pink-400 font-bold uppercase tracking-wider text-xs">
                                    <Mail className="w-4 h-4" /> Email
                                </div>
                                <label className="flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-pink-500/30 transition-all cursor-pointer group">
                                    <div className="space-y-1">
                                        <span className="font-bold text-white block text-lg">Email Reporting</span>
                                        <span className="text-sm text-slate-400">Receive comprehensive scan reports.</span>
                                    </div>
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            name="notify_email"
                                            checked={formData.notify_email}
                                            onChange={handleChange}
                                            className="peer sr-only"
                                        />
                                        <div className="w-14 h-8 bg-slate-800 border border-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:start-[4px] after:bg-slate-400 after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-pink-600 peer-checked:after:bg-white peer-checked:border-pink-500"></div>
                                    </div>
                                </label>
                            </div>

                            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                            {/* TikTok Credentials Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider text-xs">
                                    <span className="w-4 h-4 flex items-center justify-center font-serif font-black bg-cyan-400 text-black text-[10px] rounded leading-none">T</span> TikTok Access
                                </div>
                                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <span className="font-bold text-white block text-lg">Credentials</span>
                                            <span className="text-sm text-slate-400">Your public username & private session ID.</span>
                                        </div>
                                        <Input
                                            type="text"
                                            name="tiktok_username"
                                            value={formData.tiktok_username}
                                            onChange={handleChange}
                                            placeholder="@username"
                                            className="font-mono text-sm bg-black/40 border-white/10 focus:border-cyan-500/50"
                                        />
                                    </div>
                                    <Input
                                        type="password"
                                        name="tiktok_session_id"
                                        value={formData.tiktok_session_id}
                                        onChange={handleChange}
                                        placeholder="Paste your 'sessionid' cookie value here..."
                                        className="font-mono text-sm bg-black/40 border-white/10 focus:border-cyan-500/50"
                                    />
                                </div>
                            </div>

                            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                            {/* Inactivity Threshold Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-amber-400 font-bold uppercase tracking-wider text-xs">
                                    <Clock className="w-4 h-4" /> Inactivity Rules
                                </div>
                                <div className="p-5 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <span className="font-bold text-white block text-lg">Inactivity Threshold</span>
                                            <span className="text-sm text-slate-400">Days without posting to consider inactive.</span>
                                        </div>
                                        <div className="relative w-24">
                                            <Input
                                                type="number"
                                                name="days_until_inactive"
                                                value={formData.days_until_inactive}
                                                onChange={handleChange}
                                                className="font-mono text-center text-lg font-bold bg-black/40 border-white/10 focus:border-amber-500/50"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                            {/* Slack Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-violet-400 font-bold uppercase tracking-wider text-xs">
                                    <Slack className="w-4 h-4" /> Slack
                                </div>
                                <label className="flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-violet-500/30 transition-all cursor-pointer group">
                                    <div className="space-y-1">
                                        <span className="font-bold text-white block text-lg">Slack Integration</span>
                                        <span className="text-sm text-slate-400">Send alerts to a specific channel.</span>
                                    </div>
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            name="notify_slack"
                                            checked={formData.notify_slack}
                                            onChange={handleChange}
                                            className="peer sr-only"
                                        />
                                        <div className="w-14 h-8 bg-slate-800 border border-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:start-[4px] after:bg-slate-400 after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-violet-600 peer-checked:after:bg-white peer-checked:border-violet-500"></div>
                                    </div>
                                </label>

                                <div className={cn("overflow-hidden transition-all duration-300 ease-in-out", formData.notify_slack ? "max-h-24 opacity-100" : "max-h-0 opacity-0")}>
                                    <Input
                                        type="text"
                                        name="slack_webhook_url"
                                        value={formData.slack_webhook_url}
                                        onChange={handleChange}
                                        placeholder="https://hooks.slack.com/services/..."
                                        className="font-mono text-sm bg-black/40 border-white/10 focus:border-violet-500/50"
                                    />
                                </div>
                            </div>

                            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                            {/* Discord Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-indigo-400 font-bold uppercase tracking-wider text-xs">
                                    <Terminal className="w-4 h-4" /> Discord
                                </div>
                                <label className="flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all cursor-pointer group">
                                    <div className="space-y-1">
                                        <span className="font-bold text-white block text-lg">Discord Integration</span>
                                        <span className="text-sm text-slate-400">Send alerts via Webhook.</span>
                                    </div>
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            name="notify_discord"
                                            checked={formData.notify_discord}
                                            onChange={handleChange}
                                            className="peer sr-only"
                                        />
                                        <div className="w-14 h-8 bg-slate-800 border border-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:start-[4px] after:bg-slate-400 after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-indigo-600 peer-checked:after:bg-white peer-checked:border-indigo-500"></div>
                                    </div>
                                </label>

                                <div className={cn("overflow-hidden transition-all duration-300 ease-in-out", formData.notify_discord ? "max-h-24 opacity-100" : "max-h-0 opacity-0")}>
                                    <Input
                                        type="text"
                                        name="discord_webhook_url"
                                        value={formData.discord_webhook_url}
                                        onChange={handleChange}
                                        placeholder="https://discord.com/api/webhooks/..."
                                        className="font-mono text-sm bg-black/40 border-white/10 focus:border-indigo-500/50"
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <Button
                                    type="submit"
                                    disabled={saving}
                                    variant="gradient"
                                    className="w-full h-14 text-lg font-bold shadow-xl shadow-pink-500/10"
                                >
                                    {saving ? <Loader2 className="animate-spin w-5 h-5 mr-2" /> : (success ? <Check className="w-5 h-5 mr-2" /> : <Save className="w-5 h-5 mr-2" />)}
                                    {saving ? 'Saving Preferences...' : (success ? 'Saved Successfully!' : 'Save Preferences')}
                                </Button>
                            </div>

                        </CardContent>
                    </form>
                </Card>
            </motion.div>
        </div>
    );
}
