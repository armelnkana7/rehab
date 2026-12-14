import { usePage } from '@inertiajs/react';
import { AlertTriangle, PhoneCall, ShieldAlert, Stethoscope, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { SharedPageProps } from '@/types';

export function EmergencySosButton() {
    const [open, setOpen] = useState(false);
    const { emergencyContext } = usePage<SharedPageProps>().props;

    return (
        <>
            <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => setOpen(true)}
                className="min-h-[38px] gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-sm"
            >
                <PhoneCall className="h-3.5 w-3.5" />
                <span>Urgence</span>
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-[#DC2626] ring-1 ring-red-200">
                            <ShieldAlert className="h-6 w-6" />
                        </div>
                        <DialogTitle className="text-[#DC2626]">Aide &amp; Urgence médicale</DialogTitle>
                        <DialogDescription>
                            En cas de douleur thoracique, malaise, perte de connaissance ou essoufflement sévère au
                            repos, appelez immédiatement le SAMU Cameroun.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 pt-1">
                        <Button asChild variant="destructive" size="lg" className="w-full justify-between text-base">
                            <a href="tel:119">
                                <span className="flex items-center gap-2.5">
                                    <PhoneCall className="h-5 w-5" />
                                    Appeler le SAMU Cameroun
                                </span>
                                <span className="rounded-lg bg-white/20 px-2.5 py-0.5 font-mono font-bold">119</span>
                            </a>
                        </Button>

                        {emergencyContext?.emergency_contact_phone && (
                            <Button asChild variant="outline" size="lg" className="w-full justify-between">
                                <a href={`tel:${emergencyContext.emergency_contact_phone.replace(/\s+/g, '')}`}>
                                    <span className="flex items-center gap-2.5 truncate">
                                        <UserCheck className="h-4 w-4 text-[#2563EB]" />
                                        <span className="truncate">
                                            {emergencyContext.emergency_contact_name ?? 'Contact d’urgence'}
                                        </span>
                                    </span>
                                    <span className="text-xs font-semibold text-[#123D73]">
                                        {emergencyContext.emergency_contact_phone}
                                    </span>
                                </a>
                            </Button>
                        )}

                        {emergencyContext?.cardiologist_phone && (
                            <Button asChild variant="secondary" size="lg" className="w-full justify-between">
                                <a href={`tel:${emergencyContext.cardiologist_phone.replace(/\s+/g, '')}`}>
                                    <span className="flex items-center gap-2.5 truncate">
                                        <Stethoscope className="h-4 w-4 text-[#2563EB]" />
                                        <span className="truncate">
                                            {emergencyContext.cardiologist_name ?? 'Mon cardiologue'}
                                        </span>
                                    </span>
                                    <span className="text-xs font-semibold text-[#123D73]">
                                        {emergencyContext.cardiologist_phone}
                                    </span>
                                </a>
                            </Button>
                        )}

                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950">
                            <p className="flex items-center gap-1.5 font-semibold">
                                <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                                Signes qui imposent d’arrêter l’effort :
                            </p>
                            <ul className="mt-1.5 list-disc space-y-1 pl-5">
                                <li>Douleur ou oppression dans la poitrine, le bras ou la mâchoire</li>
                                <li>Vertige, sueurs froides ou malaise brutal</li>
                                <li>Essoufflement inhabituel qui ne passe pas au repos</li>
                            </ul>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
