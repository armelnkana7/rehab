import { Head, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEvent } from 'react';
import { PageHeader } from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { AdminLayout } from '@/layouts/AdminLayout';

interface SettingItem {
    id: number;
    key: string;
    value: string | null;
    group: string;
    type: string;
    description: string | null;
}

const groupLabels: Record<string, string> = {
    clinical_thresholds: 'Seuils cliniques d’alerte automatique',
    security: 'Sécurité & Inscription contrôlée',
    notifications: 'Notifications & Rappels',
};

export default function SettingsIndex({ settings }: { settings: SettingItem[] }) {
    const form = useForm({
        settings: settings.map((item) => ({
            key: item.key,
            value: item.value ?? '',
        })),
    });

    const updateValue = (key: string, nextValue: string) => {
        form.setData(
            'settings',
            form.data.settings.map((item) => (item.key === key ? { ...item, value: nextValue } : item)),
        );
    };

    const getValue = (key: string): string => {
        return form.data.settings.find((item) => item.key === key)?.value ?? '';
    };

    const grouped = settings.reduce<Record<string, SettingItem[]>>((acc, item) => {
        acc[item.group] = acc[item.group] ?? [];
        acc[item.group].push(item);
        return acc;
    }, {});

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        form.put('/admin/settings', { preserveScroll: true });
    };

    return (
        <AdminLayout>
            <Head title="Paramètres globaux" />

            <PageHeader
                title="Paramètres globaux"
                description="Configurez les seuils médicaux d’alerte, la politique d’inscription et les rappels."
                breadcrumbs={[{ label: 'Administration', href: '/admin/dashboard' }, { label: 'Paramètres globaux' }]}
            />

            <form onSubmit={handleSubmit} className="space-y-6">
                {Object.entries(grouped).map(([group, items]) => (
                    <Card key={group}>
                        <CardHeader>
                            <CardTitle>{groupLabels[group] ?? group}</CardTitle>
                            <CardDescription>Modifications appliquées immédiatement à la plateforme.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {items.map((item) => {
                                const current = getValue(item.key);

                                if (item.type === 'boolean') {
                                    return (
                                        <div
                                            key={item.key}
                                            className="flex items-center justify-between gap-4 rounded-xl border border-slate-200/80 p-4"
                                        >
                                            <div>
                                                <p className="text-sm font-medium text-[#172554]">
                                                    {item.description ?? item.key}
                                                </p>
                                                <p className="text-xs font-mono text-[#64748B]">{item.key}</p>
                                            </div>
                                            <Switch
                                                checked={current === 'true' || current === '1'}
                                                onCheckedChange={(checked) =>
                                                    updateValue(item.key, checked ? 'true' : 'false')
                                                }
                                            />
                                        </div>
                                    );
                                }

                                return (
                                    <div key={item.key} className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:items-center">
                                        <div className="sm:col-span-2">
                                            <Label htmlFor={item.key}>{item.description ?? item.key}</Label>
                                            <p className="text-xs font-mono text-[#64748B]">{item.key}</p>
                                        </div>
                                        <Input
                                            id={item.key}
                                            type={item.type === 'integer' || item.type === 'float' ? 'number' : 'text'}
                                            step={item.type === 'float' ? '0.1' : '1'}
                                            value={current}
                                            onChange={(e) => updateValue(item.key, e.target.value)}
                                        />
                                    </div>
                                );
                            })}
                        </CardContent>
                    </Card>
                ))}

                <div className="flex justify-end">
                    <Button type="submit" size="lg" disabled={form.processing}>
                        <Save className="h-4 w-4" />
                        {form.processing ? 'Enregistrement...' : 'Enregistrer les paramètres'}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
