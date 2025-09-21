import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, LogOut, Settings } from 'lucide-react';

export const TouristHeader: React.FC = () => {
  const { profile, signOut } = useAuth();

  return (
    <header className="bg-card border-b border-border px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-2xl flex items-center justify-center">
            <Shield className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-lg text-foreground">TrekSafe</h1>
            <p className="text-xs text-muted-foreground">
              Welcome, {profile?.full_name}
            </p>
          </div>
        </div>

        {/* User Actions */}
        <div className="flex items-center gap-2">
          {/* Verification Status */}
          {profile && (
            <div className={`px-2 py-1 rounded-lg text-xs font-medium ${
              profile.verification_status === 'verified' 
                ? 'bg-primary/10 text-primary'
                : profile.verification_status === 'pending'
                ? 'bg-warning/10 text-warning'
                : 'bg-muted text-muted-foreground'
            }`}>
              {profile.verification_status === 'verified' && '✓ Verified'}
              {profile.verification_status === 'pending' && '⏳ Pending'}
              {profile.verification_status === 'unverified' && '❌ Unverified'}
            </div>
          )}
          
          {/* Sign Out */}
          <Button
            variant="ghost"
            size="sm"
            onClick={signOut}
            className="p-2"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};