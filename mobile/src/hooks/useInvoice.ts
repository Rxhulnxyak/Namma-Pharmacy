import { useState } from 'react';
import { Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import {
  downloadInvoiceFromBackend,
  generateInvoiceOnDevice,
  InvoiceData,
} from '../utils/invoiceGenerator';

export const useInvoice = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  // Method A: Download from backend
  const downloadFromBackend = async (orderId: string, trackingId: string) => {
    setIsGenerating(true);
    try {
      await downloadInvoiceFromBackend(orderId, trackingId);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      console.error('Backend invoice failed:', error.message);
      Alert.alert(
        'Download Failed',
        'Could not download from server.\nError: ' + (error.message || 'Unknown'),
        [{ text: 'OK' }]
      );
    } finally {
      setIsGenerating(false);
    }
  };

  // Method B: Generate on device (fallback / offline)
  const generateOnDevice = async (data: InvoiceData) => {
    setIsGenerating(true);
    try {
      await generateInvoiceOnDevice(data);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error: any) {
      console.error('On-device invoice failed:', error.message);
      Alert.alert('Error', 'Failed to generate invoice. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Smart method: tries backend first, falls back to on-device generation
  const generateInvoiceSmart = async (
    order: any,
    method: 'backend' | 'ondevice' | 'auto' = 'auto'
  ) => {
    setIsGenerating(true);

    const trackingId = order.trackingId ||
      `ORD-${order._id.slice(-8).toUpperCase()}`;

    const invoiceData: InvoiceData = {
      orderId:         order._id,
      trackingId,
      invoiceNo:       `NXP-${new Date().getFullYear()}-${order._id.slice(-6).toUpperCase()}`,
      date:            new Date(order.createdAt).toLocaleDateString('en-IN', {
                         day: 'numeric', month: 'long', year: 'numeric'
                       }),
      customerName:    order.user?.name || order.shippingAddress?.name || 'Customer',
      customerPhone:   order.user?.phone || order.shippingAddress?.phone || '',
      customerEmail:   order.user?.email || '',
      deliveryAddress: order.shippingAddress
        ? `${order.shippingAddress.addressLine1}, ${order.shippingAddress.city}`
        : 'Not Specified',
      paymentMethod:   order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment',
      paymentStatus:   order.paymentStatus === 'paid' ? 'Paid' : 'Pending',
      items:           (order.items || []).map((item: any) => ({
                         name:        item.name || item.medicine?.name || 'Medicine',
                         quantity:    item.quantity,
                         price:       item.price,
                         discountPct: item.discountPct || 0,
                       })),
      subtotal:        order.subtotal || 0,
      deliveryCharge:  order.deliveryCharge || order.deliveryFee || 0,
      taxRate:         18,
      taxAmount:       order.tax || 0,
      totalAmount:     order.total || 0,
      couponCode:      order.couponCode || undefined,
      couponDiscount:  order.couponDiscount || undefined,
    };

    // If 'ondevice' explicitly requested, skip backend entirely
    if (method === 'ondevice') {
      try {
        await generateInvoiceOnDevice(invoiceData);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (err: any) {
        console.error('On-device invoice error:', err.message);
        Alert.alert('Error', 'Failed to generate invoice. Please try again.');
      } finally {
        setIsGenerating(false);
      }
      return;
    }

    // Try backend ('backend' or 'auto')
    let backendSkipped = false;
    try {
      console.log('📄 Attempting backend invoice download...');
      await downloadInvoiceFromBackend(order._id, trackingId);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setIsGenerating(false);
      return; // success — done
    } catch (backendErr: any) {
      const errMsg: string = backendErr?.message || '';
      console.warn('⚠️ Backend invoice failed:', errMsg);

      if (method === 'auto') {
        // Any backend failure (incl. 503 PDF renderer unavailable) → fall back on-device
        console.log('🔄 Falling back to on-device invoice generation...');
        backendSkipped = true;
      } else {
        // 'backend' mode explicitly chosen — show the error
        Alert.alert(
          'Download Failed',
          'Could not download from server.\n' + errMsg,
          [{ text: 'OK' }]
        );
        setIsGenerating(false);
        return;
      }
    }

    // On-device fallback (only reached when method === 'auto' and backend failed)
    if (backendSkipped) {
      try {
        await generateInvoiceOnDevice(invoiceData);
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch (deviceErr: any) {
        console.error('❌ On-device invoice also failed:', deviceErr.message);
        Alert.alert(
          'Invoice Error',
          'Could not generate the invoice. Please check your connection and try again.',
          [{ text: 'OK' }]
        );
      } finally {
        setIsGenerating(false);
      }
    }
  };

  return { isGenerating, downloadFromBackend, generateOnDevice, generateInvoiceSmart };
};
