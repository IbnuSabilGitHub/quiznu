'use client';
import { useState,useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useProfile } from '@/hooks/use_profile';
import { useUser } from '@/hooks/use_user'; // Assuming you have this
import { checkUsernameAvailable } from '@/lib/supabase/profiles';

export function ProfileForm() {
    const { user } = useUser();
    const { profile, loading, updateProfile } = useProfile(user);
    const [username, setUsername] = useState(profile?.username || '');
    const [displayName, setDisplayName] = useState(profile?.display_name || '');
    const [isUpdating, setIsUpdating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (profile) {
            setUsername(profile.username || '');
            setDisplayName(profile.display_name || '');
        }
    }, [profile]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!profile || !user) return;

        setIsUpdating(true);
        setError(null);

        try {
            // Check username availability jika username berubah
            if (username !== profile.username && username) {
                const isAvailable = await checkUsernameAvailable(username, user.id);
                if (!isAvailable) {
                    setError('Username is already taken');
                    setIsUpdating(false);
                    return;
                }
            }

            await updateProfile({
                username: username || null,
                display_name: displayName || null,
            });

            // Success feedback bisa ditambahkan disini
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update profile');
        } finally {
            setIsUpdating(false);
        }
    };

    if (loading) return <div>Loading profile...</div>;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="username">Username</Label>
                        <Input
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter username"
                        />
                    </div>

                    <div>
                        <Label htmlFor="display-name">Display Name</Label>
                        <Input
                            id="display-name"
                            value={displayName}
                            onChange={(e) => setDisplayName(e.target.value)}
                            placeholder="Enter display name"
                        />
                    </div>

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <Button type="submit" disabled={isUpdating}>
                        {isUpdating ? 'Updating...' : 'Update Profile'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}