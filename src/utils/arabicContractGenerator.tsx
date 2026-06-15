import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font, pdf } from '@react-pdf/renderer';
import { ContractOptions } from '@/components/dashboard/ContractModal';

// Register Arabic font (you'll need to add an Arabic font file to public/fonts/)
Font.register({
  family: 'Arabic',
  src: '/fonts/arabic-font.ttf', // You'll need to add this font file
});

// Fallback to built-in fonts if Arabic font not available
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 20,
    fontSize: 12,
    fontFamily: 'Helvetica'
  },
  header: {
    marginBottom: 20,
    borderBottom: '1 solid #E5E7EB',
    paddingBottom: 10
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#29629B',
    textAlign: 'center'
  },
  subtitle: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 2
  },
  section: {
    marginBottom: 15
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#374151'
  },
  row: {
    flexDirection: 'row',
    marginBottom: 5,
    borderBottom: '1 solid #F3F4F6',
    paddingBottom: 3
  },
  label: {
    width: '40%',
    fontWeight: 'bold',
    color: '#4B5563'
  },
  value: {
    width: '60%',
    color: '#1F2937'
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    fontSize: 10,
    color: '#9CA3AF',
    textAlign: 'center'
  },
  signatureSection: {
    marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  signatureLine: {
    width: 200,
    height: 1,
    backgroundColor: '#374151',
    marginBottom: 5
  },
  signatureText: {
    fontSize: 10,
    color: '#6B7280'
  }
});

// Helper function to convert Arabic text to English for PDF
const convertArabicToEnglish = (text: string): string => {
  const arabicToEnglish: { [key: string]: string } = {
    'صباح': 'Morning',
    'مساء': 'Evening',
    'صور': 'Photos',
    'ألبوم': 'Album',
    'فيديو': 'Video',
    'طائرة': 'Drone',
    'موكب': 'Motorcade',
    'إطار': 'Frame',
    'عرض': 'Show',
    'لا نهائي': 'Unlimited',
    'على': 'on',
    'مفتاح': 'USB'
  };
  
  let result = text;
  Object.keys(arabicToEnglish).forEach(arabic => {
    result = result.replace(new RegExp(arabic, 'g'), arabicToEnglish[arabic]);
  });
  
  // Remove remaining Arabic characters
  result = result.replace(/[\u0600-\u06FF]/g, '');
  
  return result.trim() || text;
};

interface ContractData {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  date: string;
  period: string;
  pack: any;
  typePhotographie: any;
  teamPreference: string;
  notes?: string;
  invoice: {
    packPrice: number;
    additionalCharges: number;
    discount: number;
    totalPrice: number;
    paidAmount: number;
    remainingAmount: number;
  };
}

// Create the PDF document component
const ContractDocument: React.FC<{ data: ContractData; options: ContractOptions }> = ({ data, options }) => {
  const contractDate = new Date().toLocaleDateString('en-US');
  const contractNumber = Date.now();

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Konica Photography</Text>
          <Text style={styles.title}>Photography Service Agreement</Text>
          <Text style={styles.subtitle}>Agreement between Konica Photography and Client</Text>
          <Text style={styles.subtitle}>Contract #: {contractNumber} | Date: {contractDate}</Text>
        </View>

        {/* Customer Information */}
        {options.includeCustomerInfo && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Customer Information</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Customer Name:</Text>
              <Text style={styles.value}>{data.customerName}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Phone:</Text>
              <Text style={styles.value}>{data.customerPhone}</Text>
            </View>
            {data.customerEmail && (
              <View style={styles.row}>
                <Text style={styles.label}>Email:</Text>
                <Text style={styles.value}>{data.customerEmail}</Text>
              </View>
            )}
          </View>
        )}

        {/* Cancellation Policy */}
        {options.includeCancellationPolicy && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Cancellation Policy</Text>
            <Text style={{ fontSize: 10, marginBottom: 3 }}>• Cancellation 7+ days before: Full refund of paid amount.</Text>
            <Text style={{ fontSize: 10, marginBottom: 3 }}>• Cancellation 3-7 days before: 50% refund of paid amount.</Text>
            <Text style={{ fontSize: 10, marginBottom: 3 }}>• Cancellation less than 3 days: No refund.</Text>
            <Text style={{ fontSize: 10 }}>• In case of force majeure, rescheduling will be arranged.</Text>
          </View>
        )}

        {/* Additional Notes */}
        {options.includeNotes && data.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Notes</Text>
            <Text style={{ fontSize: 11 }}>{convertArabicToEnglish(data.notes)}</Text>
          </View>
        )}

        {/* Signature Section */}
        <View style={styles.signatureSection}>
          <View>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureText}>Company Signature</Text>
          </View>
          <View>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureText}>Client Signature</Text>
          </View>
        </View>

        {/* Footer */}
        <Text style={styles.footer}>Konica Photography | www.konica-dz.com | contact@konica-dz.com</Text>
      </Page>
    </Document>
  );
};

export const generateArabicContractPDF = async (
  reservationData: any,
  options: ContractOptions
): Promise<void> => {
  try {
    const data: ContractData = {
      customerName: reservationData.customerName,
      customerPhone: reservationData.customerPhone,
      customerEmail: reservationData.customerEmail,
      date: reservationData.date,
      period: reservationData.period,
      pack: reservationData.pack,
      packs: reservationData.packs,
      typePhotographie: reservationData.typePhotographie,
      teamPreference: reservationData.teamPreference,
      notes: reservationData.notes,
      invoice: reservationData.invoice
    };

    const blob = await pdf(<ContractDocument data={data} options={options} />).toBlob();
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `contract_${reservationData.customerName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error('Error generating Arabic contract PDF:', error);
    throw error;
  }
};
