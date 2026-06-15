import jsPDF from 'jspdf';
import { ContractOptions } from '@/components/dashboard/ContractModal';
import { addLogoToPDF, addCompanyHeader, addFooter } from './logoUtils';

// English text support function for PDF (to avoid Arabic rendering issues)
const addEnglishText = (doc: any, text: string, x: number, y: number, fontSize: number = 12, isBold: boolean = false) => {
  try {
    doc.setFontSize(fontSize);
    doc.setFont('helvetica', isBold ? 'bold' : 'normal');
    doc.setTextColor(60, 60, 60);
    
    // Clean Arabic characters from text
    const cleanText = text.replace(/[\u0600-\u06FF]/g, (char) => {
      // Arabic to English mapping for common words
      const arabicToEnglish: { [key: string]: string } = {
        'تصوير': 'Photography',
        'زفاف': 'Wedding',
        'فريق نسائي': 'Female Team',
        'فريق رجالي': 'Male Team',
        'صباح': 'Morning',
        'مساء': 'Evening',
        'د.ج': 'DA',
        'صور': 'Photos',
        'ألبوم': 'Album',
        'فيديو': 'Video',
        'طائرة': 'Drone'
      };
      return arabicToEnglish[char] || '';
    });
    
    // Split text if too long
    const lines = doc.splitTextToSize(cleanText, 170); // 170 is approximate content width
    lines.forEach((line: string, index: number) => {
      doc.text(line, x, y + (index * 7)); // 7 is line height
    });
    
    return lines.length * 7; // Return total height used
  } catch (error) {
    console.error('Error adding text:', error);
    return 0;
  }
};

// Helper function to clean Arabic text from data
const cleanArabicText = (text: string): string => {
  if (!text) return text;
  
  // Replace common Arabic words with English equivalents
  const replacements: { [key: string]: string } = {
    'زفاف': 'Wedding',
    'تصوير': 'Photography',
    'فريق نسائي': 'Female Team',
    'فريق رجالي': 'Male Team',
    'صباح': 'Morning',
    'مساء': 'Evening',
    'د.ج': 'DA',
    'ألبوم': 'Album',
    'فيديو': 'Video',
    'طائرة': 'Drone',
    'موكب': 'Motorcade',
    'إطار': 'Frame',
    'عرض': 'Show',
    'لا نهائي': 'Unlimited',
    'على': 'on',
    'مفتاح': 'USB',
    'صور': 'Photos'
  };
  
  let cleaned = text;
  Object.keys(replacements).forEach(arabic => {
    cleaned = cleaned.replace(new RegExp(arabic, 'g'), replacements[arabic]);
  });
  
  // Remove any remaining Arabic characters
  cleaned = cleaned.replace(/[\u0600-\u06FF]/g, '');
  
  return cleaned.trim();
};

interface ReservationData {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  date: string;
  period: string;
  reservationType?: 'single' | 'multi_day';
  multiDayPeriods?: Array<{
    date: string;
    period: 'morning' | 'evening';
    description: string;
  }>;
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

export const generateContractPDF = async (
  reservationData: ReservationData,
  options: ContractOptions
): Promise<void> => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Set font to support Arabic (using built-in fonts as fallback)
  doc.setFont('helvetica');
  
  // Colors (minimal color scheme)
  const primaryColor = [41, 98, 155]; // Dark blue
  const textColor = [60, 60, 60]; // Dark gray
  const lightGray = [245, 245, 245]; // Light background
  
  let yPosition = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;

  // Add logo and company header
  const logoAdded = addLogoToPDF(doc, margin, yPosition - 5, 30, 15);
  if (logoAdded) {
    addCompanyHeader(doc, margin + 40, yPosition);
    yPosition += 25;
  } else {
    // Fallback to text only
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Konica Photography', margin, yPosition, 18, true) + 10;
  }

  // Contract title
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  yPosition += addEnglishText(doc, 'Photography Service Agreement', margin, yPosition, 20, true) + 8;

  // Contract subtitle
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  yPosition += addEnglishText(doc, 'Agreement between Konica Photography and Client', margin, yPosition, 14) + 6;
  yPosition += 10;

  // Contract number and date
  const contractDate = new Date().toLocaleDateString('en-US');
  yPosition += addEnglishText(doc, `Contract #: #${Date.now()} | Date: ${contractDate}`, margin, yPosition, 10) + 10;

  // Customer Information Section
  if (options.includeCustomerInfo) {
    // Section header
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Customer Information', margin, yPosition, 12, true) + 8;
    yPosition += 5;

    // Customer details
    const customerInfo = [
      `Customer Name: ${reservationData.customerName}`,
      `Phone: ${reservationData.customerPhone}`,
      `Email: ${reservationData.customerEmail || 'Not provided'}`,
      ...(reservationData.reservationType === 'multi_day' && reservationData.multiDayPeriods
        ? reservationData.multiDayPeriods.map((p, i) =>
            `Period ${i + 1}: ${p.date} (${p.period === 'morning' ? 'Morning' : 'Evening'})${p.description ? ' - ' + p.description : ''}`
          )
        : [
            `Reservation Date: ${reservationData.date}`,
            `Period: ${reservationData.period === 'morning' ? 'Morning' : 'Evening'}`
          ]
      )
    ];
    
    customerInfo.forEach(info => {
      yPosition += addEnglishText(doc, info, margin, yPosition, 11);
    });
    yPosition += 10;
  }

  // Package Details Section
  const packs = reservationData.packs || (reservationData.pack ? [reservationData.pack] : []);
  if (options.includePackageDetails && packs.length > 0) {
    // Section header
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Package Details', margin, yPosition, 12, true) + 8;
    yPosition += 5;

    // Package details - list all packs
    const totalPackPrice = packs.reduce((sum: number, p: any) => sum + (p?.price || 0), 0);
    packs.forEach((pack: any, idx: number) => {
      yPosition += addEnglishText(doc, `${idx + 1}. ${cleanArabicText(pack.name)} - ${pack.price || 0} DA`, margin, yPosition, 11);
    });
    if (packs.length > 1) {
      yPosition += addEnglishText(doc, `Total Packages: ${totalPackPrice} DA`, margin, yPosition, 11, true);
    }

    const packageInfo = [
      `Photography Type: ${cleanArabicText(reservationData.typePhotographie?.name || 'Not specified')}`,
      `Team Preference: ${getTeamPreferenceText(reservationData.teamPreference)}`
    ];
    
    packageInfo.forEach(info => {
      yPosition += addEnglishText(doc, info, margin, yPosition, 11);
    });

    // Package features from first pack (for backward compat)
    const firstPack = packs[0];
    if (firstPack.features && firstPack.features.length > 0) {
      yPosition += 5;
      yPosition += addEnglishText(doc, 'Package Features:', margin, yPosition, 11, true);
      firstPack.features.forEach((feature: string) => {
        yPosition += addEnglishText(doc, `• ${cleanArabicText(feature)}`, margin, yPosition, 10);
      });
    }
    yPosition += 10;
  }

  // Pricing Section
  if (options.includePricing) {
    // Section header
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Pricing Details', margin, yPosition, 12, true) + 8;
    yPosition += 5;

    const pricingInfo = [
      `Package Price: ${reservationData.invoice.packPrice} DA`,
      `Additional Charges: ${reservationData.invoice.additionalCharges} DA`,
      `Discount: ${reservationData.invoice.discount} DA`,
      `Total: ${reservationData.invoice.totalPrice} DA`,
      `Paid Amount: ${reservationData.invoice.paidAmount} DA`,
      `Remaining Amount: ${reservationData.invoice.remainingAmount} DA`
    ];
    
    pricingInfo.forEach(info => {
      yPosition += addEnglishText(doc, info, margin, yPosition, 11);
    });
    yPosition += 10;
  }

  // Payment Schedule Section
  if (options.includePaymentSchedule) {
    // Section header
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Payment Schedule', margin, yPosition, 12, true) + 8;
    yPosition += 5;

    const paymentInfo = [
      `First Payment: ${reservationData.invoice.paidAmount} DA (Paid)`,
      `Remaining Amount: ${reservationData.invoice.remainingAmount} DA (Due on photography day)`
    ];
    
    paymentInfo.forEach(info => {
      yPosition += addEnglishText(doc, info, margin, yPosition, 11);
    });
    yPosition += 10;
  }

  // Terms and Conditions Section
  if (options.includeTerms) {
    // Section header
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Terms and Conditions', margin, yPosition, 12, true) + 8;
    yPosition += 5;

    const terms = [
      '1. Client agrees to pay the remaining amount in full on the photography day.',
      '2. Client agrees to arrive at the specified time without delay.',
      '3. Company is not responsible for any delay caused by the client.',
      '4. Final photos will be delivered within 15-30 days.',
      '5. Company retains publishing and commercial usage rights for the photos.',
      '6. Client may use photos for personal purposes only.'
    ];
    
    terms.forEach(term => {
      yPosition += addEnglishText(doc, term, margin, yPosition, 10);
    });
    yPosition += 10;
  }

  // Cancellation Policy Section
  if (options.includeCancellationPolicy) {
    // Section header
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Cancellation Policy', margin, yPosition, 12, true) + 8;
    yPosition += 5;

    const cancellationPolicy = [
      '• Cancellation 7+ days before: Full refund of paid amount.',
      '• Cancellation 3-7 days before: 50% refund of paid amount.',
      '• Cancellation less than 3 days: No refund.',
      '• In case of force majeure, rescheduling will be arranged.'
    ];
    
    cancellationPolicy.forEach(policy => {
      yPosition += addEnglishText(doc, policy, margin, yPosition, 10);
    });
    yPosition += 10;
  }

  // Additional Notes Section
  if (options.includeNotes && reservationData.notes) {
    // Section header
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(margin, yPosition - 5, contentWidth, 8, 'F');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    yPosition += addEnglishText(doc, 'Additional Notes', margin, yPosition, 12, true) + 8;
    yPosition += 5;

    yPosition += addEnglishText(doc, cleanArabicText(reservationData.notes), margin, yPosition, 11);
    yPosition += 10;
  }

  // Signature section
  yPosition += 20;
  
  // Signature line for company
  doc.setDrawColor(textColor[0], textColor[1], textColor[2]);
  doc.line(margin, yPosition, margin + 60, yPosition);
  yPosition += addEnglishText(doc, 'Company Signature', margin, yPosition, 10) + 15;
  
  // Signature line for client (on the same line but to the right)
  const clientSignatureX = pageWidth - margin - 60;
  doc.line(clientSignatureX, yPosition - 15, clientSignatureX + 60, yPosition - 15);
  doc.text('توقيع العميل', clientSignatureX + 10, yPosition);

  // Footer
  const footerY = doc.internal.pageSize.getHeight() - 20;
  addFooter(doc, pageWidth, footerY);

  // Save the PDF
  const fileName = `contract_${reservationData.customerName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
  doc.save(fileName);
};

// Helper function to get team preference text
function getTeamPreferenceText(preference: string): string {
  switch (preference) {
    case 'females':
      return 'فريق نسائي';
    case 'males':
      return 'فريق رجالي';
    case 'any':
      return 'لا يهم';
    default:
      return preference;
  }
}
