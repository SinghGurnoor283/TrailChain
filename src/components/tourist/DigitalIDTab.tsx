import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import QRCode from 'qrcode';
import { QrCode, Copy, RefreshCw, Shield, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const DigitalIDTab: React.FC = () => {
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [qrToken, setQrToken] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(15);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  const generateQRToken = async () => {
    if (!user) return;

    setIsGenerating(true);
    try {
      // Generate a JWT-like token (simplified for demo)
      const tokenPayload = {
        user_id: user.id,
        full_name: profile?.full_name || 'Tourist',
        email: user.email,
        verification_status: profile?.verification_status || 'unverified',
        blockchain_id: profile?.blockchain_id_hash || '',
        issued_at: Date.now(),
        expires_at: Date.now() + (15 * 1000), // 15 seconds
      };

      const token = btoa(JSON.stringify(tokenPayload));
      
      // Store token in database
      const { error } = await supabase
        .from('qr_tokens')
        .insert({
          user_id: user.id,
          token: token,
          expires_at: new Date(tokenPayload.expires_at).toISOString()
        });

      if (error) {
        console.error('Error storing QR token:', error);
      }

      setQrToken(token);
      
      // Generate QR code
      const qrDataUrl = await QRCode.toDataURL(token, {
        errorCorrectionLevel: 'M',
        margin: 1,
        color: {
          dark: '#00F5D4', // Primary color
          light: '#1E1E1E'  // Card background
        },
        width: 200
      });
      
      setQrCodeUrl(qrDataUrl);
      setCountdown(15);
      
    } catch (error) {
      console.error('Error generating QR code:', error);
      toast({
        variant: "destructive",
        title: "QR Generation Failed",
        description: "Failed to generate QR code. Please try again.",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // Auto-refresh QR code every 15 seconds
  useEffect(() => {
    if (profile?.verification_status === 'verified') {
      generateQRToken();
      
      const interval = setInterval(() => {
        generateQRToken();
      }, 15000);

      return () => clearInterval(interval);
    }
  }, [user, profile]);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const copyBlockchainId = () => {
    if (profile?.blockchain_id_hash) {
      navigator.clipboard.writeText(profile.blockchain_id_hash);
      toast({
        title: "Copied!",
        description: "Blockchain ID copied to clipboard.",
      });
    }
  };

  const copyQRToken = () => {
    if (qrToken) {
      navigator.clipboard.writeText(qrToken);
      toast({
        title: "Token Copied!",
        description: "QR token copied to clipboard.",
      });
    }
  };

  if (profile?.verification_status !== 'verified') {
    return (
      <div className="space-y-4">
        <div className="text-center">
          <h2 className="text-xl font-bold text-foreground">Digital ID</h2>
          <p className="text-sm text-muted-foreground">
            Your decentralized adventure passport
          </p>
        </div>

        <Card className="border-border/50">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mx-auto">
              <Shield className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Identity Verification Required</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Complete identity verification to access your Digital ID and QR code features.
              </p>
            </div>
            <div className={`inline-flex px-3 py-1 rounded-lg text-sm font-medium ${
              profile?.verification_status === 'pending' 
                ? 'bg-warning/10 text-warning'
                : 'bg-muted text-muted-foreground'
            }`}>
              {profile?.verification_status === 'pending' ? 'Verification Pending' : 'Not Verified'}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-foreground">Digital ID</h2>
        <p className="text-sm text-muted-foreground">
          Your decentralized adventure passport
        </p>
      </div>

      {/* Digital ID Card */}
      <Card className="border-border/50 bg-gradient-to-br from-primary/5 to-primary/10">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto">
            <Shield className="w-8 h-8 text-primary-foreground" />
          </div>
          <CardTitle className="text-lg">Decentralized Adventure Passport</CardTitle>
          <div className="space-y-1">
            <p className="font-semibold text-foreground">{profile?.full_name}</p>
            <p className="text-sm text-muted-foreground">{profile?.email}</p>
            <div className="inline-flex px-2 py-1 bg-primary/10 text-primary rounded-lg text-xs font-medium">
              ✓ Verified Tourist
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* QR Code Section */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="w-5 h-5" />
            Live Verification QR
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-center">
            {qrCodeUrl ? (
              <div className="text-center space-y-3">
                <div className="p-4 bg-card rounded-2xl border border-border/50 inline-block">
                  <img 
                    src={qrCodeUrl} 
                    alt="Verification QR Code" 
                    className="w-40 h-40"
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Code refreshes in {countdown} seconds
                  </p>
                  <div className="w-32 h-1 bg-muted rounded-full mx-auto overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-1000 ease-linear"
                      style={{ width: `${(countdown / 15) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-40 h-40 bg-muted rounded-2xl flex items-center justify-center">
                  <QrCode className="w-16 h-16 text-muted-foreground" />
                </div>
                <Button 
                  onClick={generateQRToken} 
                  disabled={isGenerating}
                  className="w-full"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    'Generate QR Code'
                  )}
                </Button>
              </div>
            )}
          </div>

          {qrToken && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Current Token:</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyQRToken}
                  className="p-1"
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
              <div className="p-3 bg-muted rounded-2xl">
                <p className="text-xs font-mono text-muted-foreground break-all">
                  {qrToken.slice(0, 50)}...
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Blockchain ID Section */}
      <Card className="border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hash className="w-5 h-5" />
            Permanent Blockchain ID
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Your Unique Hash:</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={copyBlockchainId}
                className="p-1"
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>
            <div className="p-3 bg-muted rounded-2xl">
              <p className="text-xs font-mono text-primary break-all">
                {profile?.blockchain_id_hash || 'Loading...'}
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            This permanent ID is cryptographically secured and cannot be forged or duplicated.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};