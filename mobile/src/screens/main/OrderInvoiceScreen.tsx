import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  ActivityIndicator, Alert, Share, Platform
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { ArrowLeft, Download, Share2, FileText, AlertCircle } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import daisyTheme from '../../theme/daisyTheme';
import { useGetInvoiceQuery } from '../../store/api/ordersApi';

export default function OrderInvoiceScreen() {
  const route = useRoute<any>();
  const id = route.params?.id;
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [isGenerating, setIsGenerating] = useState(false);

  const { data: invoiceData, isLoading, isError, refetch } = useGetInvoiceQuery(id as string);

  const generatePDF = async () => {
    if (!invoiceData?.data) return;
    setIsGenerating(true);
    try {
      const { data } = invoiceData;
      const html = `
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
              .header { display: flex; justify-content: space-between; border-bottom: 2px solid #1565C0; padding-bottom: 20px; margin-bottom: 30px; }
              .logo { font-size: 24px; font-weight: bold; color: #1565C0; }
              .invoice-title { font-size: 28px; font-weight: bold; text-align: right; }
              .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
              .info-label { font-size: 12px; color: #666; text-transform: uppercase; margin-bottom: 4px; }
              .info-value { font-size: 14px; font-weight: 500; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
              th { background: #F8F9FA; padding: 12px; text-align: left; border-bottom: 1px solid #DEE2E6; font-size: 13px; }
              td { padding: 12px; border-bottom: 1px solid #DEE2E6; font-size: 14px; }
              .totals { margin-left: auto; width: 250px; }
              .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
              .total-final { border-top: 2px solid #1565C0; margin-top: 10px; padding-top: 10px; font-weight: bold; font-size: 18px; color: #1565C0; }
              .footer { margin-top: 60px; text-align: center; color: #999; font-size: 12px; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="logo">NAMMA PHARMACY</div>
              <div class="invoice-title">INVOICE</div>
            </div>
            
            <div class="info-grid">
              <div>
                <div class="info-label">Billed To</div>
                <div class="info-value">${data.customer.name}</div>
                <div class="info-value">${data.customer.phone}</div>
                <div class="info-value">${data.deliveryAddress}</div>
              </div>
              <div style="text-align: right;">
                <div class="info-label">Invoice Details</div>
                <div class="info-value">#${data.invoiceNumber}</div>
                <div class="info-value">Date: ${new Date(data.orderDate).toLocaleDateString()}</div>
                <div class="info-value">Payment: ${data.paymentMethod.toUpperCase()}</div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Item Description</th>
                  <th>Manufacturer</th>
                  <th style="text-align: center;">Qty</th>
                  <th style="text-align: right;">Price</th>
                  <th style="text-align: right;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${data.items.map((item: any) => `
                  <tr>
                    <td>${item.name}</td>
                    <td>${item.manufacturer}</td>
                    <td style="text-align: center;">${item.quantity}</td>
                    <td style="text-align: right;">₹${item.unitPrice}</td>
                    <td style="text-align: right;">₹${item.total}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>

            <div class="totals">
              <div class="total-row">
                <span>Subtotal</span>
                <span>₹${data.subtotal}</span>
              </div>
              <div class="total-row">
                <span>Delivery Fee</span>
                <span>₹${data.deliveryCharge}</span>
              </div>
              <div class="total-row total-final">
                <span>Grand Total</span>
                <span>₹${data.total}</span>
              </div>
            </div>

            <div class="footer">
              Thank you for choosing Namma Pharmacy.<br/>
              This is a computer generated invoice and does not require a signature.
            </div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      
      if (Platform.OS === 'ios') {
        await Sharing.shareAsync(uri);
      } else {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Download Invoice' });
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to generate PDF invoice');
    } finally {
      setIsGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={daisyTheme.colors.primary} />
        <Text style={styles.loadingText}>Loading invoice data...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View style={styles.center}>
        <AlertCircle size={48} color={daisyTheme.colors.error} />
        <Text style={styles.errorText}>Failed to load invoice</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ArrowLeft size={24} color="#0C2D6B" />
        </TouchableOpacity>
        <Text style={styles.title}>Invoice Viewer</Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconCircle}>
          <FileText size={64} color={daisyTheme.colors.primary} strokeWidth={1.5} />
        </View>
        <Text style={styles.invoiceMeta}>Invoice #{invoiceData?.data?.invoiceNumber}</Text>
        <Text style={styles.amount}>₹{invoiceData?.data?.total}</Text>
        
        <View style={styles.billCard}>
          <Text style={styles.billHeader}>Bill Summary</Text>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item Total</Text>
            <Text style={styles.billValue}>₹{invoiceData?.data?.subtotal}</Text>
          </View>
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Delivery Fee</Text>
            <Text style={[styles.billValue, { color: daisyTheme.colors.success }]}>₹{invoiceData?.data?.deliveryCharge}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.billRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₹{invoiceData?.data?.total}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity 
          style={styles.mainBtn} 
          onPress={generatePDF}
          disabled={isGenerating}
        >
          {isGenerating ? (
              <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Download size={20} color="#FFFFFF" strokeWidth={2.5} />
              <Text style={styles.mainBtnText}>Download as PDF</Text>
            </>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.shareBtn} onPress={generatePDF}>
          <Share2 size={20} color={daisyTheme.colors.primary} />
          <Text style={styles.shareBtnText}>Share Invoice</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, height: 60, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', backgroundColor: '#FFFFFF' },
  backBtn: { padding: 8 },
  title: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B' },

  content: { flex: 1, alignItems: 'center', padding: 24 },
  iconCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: '#EFF6FF', justifyContent: 'center', alignItems: 'center', marginBottom: 24, marginTop: 40 },
  invoiceMeta: { fontSize: 14, fontFamily: daisyTheme.fonts.bodySemiBold, color: '#64748B' },
  amount: { fontSize: 32, fontFamily: daisyTheme.fonts.heading, color: '#0C2D6B', marginTop: 12 },

  billCard: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 24, padding: 24, marginTop: 40, ...daisyTheme.shadow.card },
  billHeader: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B', marginBottom: 20 },
  billRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  billLabel: { fontSize: 14, fontFamily: daisyTheme.fonts.body, color: '#64748B' },
  billValue: { fontSize: 14, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 8 },
  totalLabel: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#0C2D6B' },
  totalValue: { fontSize: 18, fontFamily: daisyTheme.fonts.heading, color: daisyTheme.colors.primary },

  footer: { paddingHorizontal: 24, gap: 12 },
  mainBtn: { height: 56, borderRadius: 20, backgroundColor: daisyTheme.colors.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, ...daisyTheme.shadow.button },
  mainBtnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: '#FFFFFF' },
  shareBtn: { height: 56, borderRadius: 20, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, borderWidth: 1, borderColor: daisyTheme.colors.primary },
  shareBtnText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.primary },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  loadingText: { marginTop: 16, fontFamily: daisyTheme.fonts.bodyMedium, color: '#64748B' },
  errorText: { fontSize: 16, fontFamily: daisyTheme.fonts.bodyBold, color: daisyTheme.colors.error, marginTop: 16 },
  retryBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: daisyTheme.colors.primary, borderRadius: 12 },
  retryText: { color: '#FFFFFF', fontFamily: daisyTheme.fonts.bodyBold },
});
