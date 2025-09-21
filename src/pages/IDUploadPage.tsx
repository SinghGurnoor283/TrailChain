import React, { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { Upload, FileImage, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const IDUploadPage: React.FC = () => {
  const { user, profile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Redirect if not authenticated
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Redirect if already verified
  if (profile?.verification_status === 'verified') {
    return <Navigate to="/app" replace />;
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast({
          variant: "destructive",
          title: "Invalid file type",
          description: "Please select an image file (PNG, JPG, JPEG).",
        });
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          variant: "destructive",
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
        });
        return;
      }

      setSelectedFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitVerification = async () => {
    if (!selectedFile) {
      toast({
        variant: "destructive",
        title: "No file selected",
        description: "Please select a government ID to upload.",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      // In a real app, you would upload the file to storage
      // For this demo, we'll just simulate the upload and update the status
      
      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update profile with pending status
      await updateProfile({
        verification_status: 'pending',
        government_id_image_url: `mock-storage-url/${selectedFile.name}`, // Mock URL
      });

      toast({
        title: "ID Submitted Successfully!",
        description: "Your government ID is being reviewed. You'll be notified once verification is complete.",
      });

      // Navigate to main app
      navigate('/app');
      
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: "Failed to submit your ID. Please try again.",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const getStatusContent = () => {
    switch (profile?.verification_status) {
      case 'pending':
        return (
          <div className="text-center space-y-4">
            <Clock className="w-16 h-16 text-warning mx-auto" />
            <div>
              <h2 className="text-xl font-semibold text-foreground">Verification Pending</h2>
              <p className="text-muted-foreground mt-2">
                Your ID is being reviewed by our verification team. This usually takes 24-48 hours.
              </p>
            </div>
            <Button onClick={() => navigate('/app')} className="w-full">
              Continue to App
            </Button>
          </div>
        );
      case 'verified':
        return (
          <div className="text-center space-y-4">
            <CheckCircle className="w-16 h-16 text-primary mx-auto" />
            <div>
              <h2 className="text-xl font-semibold text-foreground">Verification Complete</h2>
              <p className="text-muted-foreground mt-2">
                Your identity has been verified. Welcome to TrekSafe!
              </p>
            </div>
            <Button onClick={() => navigate('/app')} className="w-full">
              Enter TrekSafe
            </Button>
          </div>
        );
      default:
        return null;
    }
  };

  const statusContent = getStatusContent();
  if (statusContent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-border/50">
          <CardContent className="pt-6">
            {statusContent}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border/50">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <FileImage className="w-6 h-6 text-primary" />
            ID Verification
          </CardTitle>
          <CardDescription>
            Upload a government-issued ID to verify your identity and enable full TrekSafe features
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* File Upload Area */}
          <div className="space-y-4">
            <label
              htmlFor="id-upload"
              className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-border rounded-2xl cursor-pointer hover:border-primary/50 transition-colors"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground text-center">
                  <span className="font-semibold">Click to upload</span> your government ID
                </p>
                <p className="text-xs text-muted-foreground">PNG, JPG or JPEG (MAX. 5MB)</p>
              </div>
              <input
                id="id-upload"
                type="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileSelect}
                disabled={isUploading}
              />
            </label>

            {/* Preview */}
            {previewUrl && (
              <div className="space-y-2">
                <p className="text-sm font-medium">Selected ID:</p>
                <div className="relative">
                  <img
                    src={previewUrl}
                    alt="ID Preview"
                    className="w-full h-32 object-cover rounded-lg border border-border"
                  />
                  <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                    <p className="text-white text-sm font-medium">ID Preview</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  File: {selectedFile?.name} ({((selectedFile?.size || 0) / 1024 / 1024).toFixed(1)}MB)
                </p>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <Button
            onClick={handleSubmitVerification}
            disabled={!selectedFile || isUploading}
            className="w-full"
          >
            {isUploading ? 'Submitting for Verification...' : 'Submit for Verification'}
          </Button>

          {/* Info */}
          <div className="text-xs text-muted-foreground space-y-2">
            <p>• Your ID will be securely processed and deleted after verification</p>
            <p>• Verification typically takes 24-48 hours</p>
            <p>• You can use basic features while verification is pending</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default IDUploadPage;