import { useState, useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { useAppSelector } from '../store/hooks';
import { useUploadPrescriptionMutation } from '../store/api/prescriptionApi';

export type UploadStep = 'idle' | 'picking' | 'uploading' | 'done' | 'error';

export interface UploadResult {
  _id: string;
  trackingId: string;
  status: string;
  images: Array<{ url: string; publicId: string }>;
  createdAt: string;
}

export const usePrescriptionUpload = () => {
  const [step, setStep] = useState<UploadStep>('idle');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [progress, setProgress] = useState(0);

  const [uploadPrescription, { isLoading }] = useUploadPrescriptionMutation();

  const token = useAppSelector(s => s.auth.token);

  // ── Request permissions ─────────────────
  const askCameraPermission = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Camera Permission', 'Please allow camera access to scan prescriptions.');
      return false;
    }
    return true;
  };

  const askGalleryPermission = async (): Promise<boolean> => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Gallery Permission', 'Please allow photo access to upload prescriptions.');
      return false;
    }
    return true;
  };

  // ── Upload to backend (REFACTORED TO FORMDATA) ───────────────────
  const uploadToBackend = async (uri: string, mimeType?: string): Promise<void> => {
    try {
      setStep('uploading');
      setProgress(20);

      const formData = new FormData();
      formData.append('images', {
        uri: uri,
        name: `prescription_${Date.now()}.jpg`,
        type: mimeType || 'image/jpeg',
      } as any);

      setProgress(50);
      
      const response = await uploadPrescription(formData).unwrap();
      
      setProgress(100);
      setResult({
        _id: response.data._id,
        trackingId: response.data.trackingId,
        status: response.data.status,
        images: response.data.images,
        createdAt: response.data.createdAt
      });
      setStep('done');
      
      console.log('✅ Prescription uploaded via hook:', response.data.trackingId);

    } catch (err: any) {
      console.error('❌ Hook upload error:', err.message);
      setStep('error');
      setErrorMsg(err?.data?.error || err.message || 'Upload failed. Please try again.');
    }
  };

  // ── Open camera ─────────────────────────
  const openCamera = useCallback(async () => {
    const ok = await askCameraPermission();
    if (!ok) return;

    setStep('picking');
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]) {
        setStep('idle');
        return;
      }

      const asset = result.assets[0];
      setImageUri(asset.uri);
      await uploadToBackend(asset.uri, asset.mimeType);
    } catch (err: any) {
      setStep('error');
      setErrorMsg('Camera error: ' + err.message);
    }
  }, [uploadPrescription]);

  // ── Open gallery ────────────────────────
  const openGallery = useCallback(async () => {
    const ok = await askGalleryPermission();
    if (!ok) return;

    setStep('picking');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images',
        allowsEditing: true,
        aspect: [3, 4],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.[0]) {
        setStep('idle');
        return;
      }

      const asset = result.assets[0];
      setImageUri(asset.uri);
      await uploadToBackend(asset.uri, asset.mimeType);
    } catch (err: any) {
      setStep('error');
      setErrorMsg('Gallery error: ' + err.message);
    }
  }, [uploadPrescription]);

  const showUploadOptions = useCallback(() => {
    Alert.alert(
      '📋 Upload Prescription',
      'How would you like to upload?',
      [
        { text: '📷 Take Photo', onPress: openCamera },
        { text: '🖼️ Choose from Gallery', onPress: openGallery },
        { text: 'Cancel', style: 'cancel', onPress: () => setStep('idle') },
      ]
    );
  }, [openCamera, openGallery]);

  const reset = useCallback(() => {
    setStep('idle');
    setImageUri(null);
    setResult(null);
    setErrorMsg('');
    setProgress(0);
  }, []);

  return {
    step,
    imageUri,
    result,
    errorMsg,
    progress,
    isLoading: isLoading || step === 'picking' || step === 'uploading',
    showUploadOptions,
    openCamera,
    openGallery,
    reset,
  };
};
