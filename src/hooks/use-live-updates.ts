
"use client";

import { useEffect } from 'react';
import { useUser } from '@/context/UserContext';
import { User } from '@/lib/types';

const POLLING_INTERVAL = 5000; // 5 seconds

export function useLiveUpdates() {
    const { user, updateUser, loading } = useUser();

    useEffect(() => {
        if (!user || loading) {
            return;
        }

        const intervalId = setInterval(async () => {
            try {
                const response = await fetch(`/api/user-status?email=${encodeURIComponent(user.email)}`);
                if (!response.ok) {
                    // Stop polling if user is not found or there's an error
                    console.error("Stopping polling due to server error:", response.status);
                    clearInterval(intervalId);
                    return;
                }

                const serverUser: User = await response.json();
                
                // Compare server state with local state
                // We only care about balance for this feature.
                if (serverUser.balance !== user.balance) {
                    console.log("Balance updated on server. Updating local state.");
                    updateUser({ balance: serverUser.balance });
                }

            } catch (error) {
                console.error("Polling failed:", error);
                // Don't clear interval, maybe it's a temporary network issue
            }
        }, POLLING_INTERVAL);

        return () => clearInterval(intervalId);
    }, [user, loading, updateUser]);
}
