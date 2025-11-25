// resources/js/components/FlashMessages.tsx
import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { useToast } from '@/pages/spa/ui/Toast';

export default function FlashMessages() {
    const { flash } = usePage().props as any;
    const { addToast } = useToast();
    useEffect(() => {
        if (flash?.success) {
            addToast({ tone: 'success', message: flash.success });
        }
        if (flash?.error) {
            addToast({ tone: 'error', message: flash.error });
        }
    }, [flash]);

    return null; // This component doesn't render anything visible
}