import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { User } from '@supabase/supabase-js';

export interface Profile {
    id: number;
    user_id: string;
    username: string | null
    display_name: string | null;
    created_at: string;
    updated_at: string | null;
}

export function useProfile(user: User | null) {
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!user) {
            setProfile(null);
            setLoading(false);
            return;
        }

        fetchProfile();
    }, [user]);

    const createProfile = async () => {
        try {
            const supabase = createClient();
            const { data, error } = await supabase
                .from('profiles')
                .insert({
                    user_id: user!.id,
                    username: user!.user_metadata?.display_name || null,
                })
                .select()
                .single();

            if (error) throw error;
            setProfile(data)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create profile');
        }
    };

    const fetchProfile = async () => {
        try {
            const supabase = createClient();
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('user_id', user!.id)
                .single();
            if (error) {
                //If profile doesn't exist, create a new profile
                if (error.code === 'PGRST116') {
                    await createProfile();
                    return;
                }
                throw error;
            }
            setProfile(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Filed to fetch profile');
        } finally {
            setLoading(false)
        }
    };

    const updateProfile = async (updates: Partial<Pick<Profile, 'username' | 'display_name'>>) => {
        if (!profile) return;

        try {
            const supabase = createClient();
            const { data, error } = await supabase
                .from('profiles')
                .update({
                    ...updates,
                    updated_at: new Date().toISOString(),
                })
                .eq('user_id', user!.id)
                .select()
                .single();

            if (error) throw error;
            setProfile(data);
            return data;

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update profile');
            throw err;
        }
    };

    return {
        profile,
        loading,
        error,
        updateProfile,
        refetch: fetchProfile,
    };
}