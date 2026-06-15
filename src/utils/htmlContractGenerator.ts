import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ContractOptions } from '@/components/dashboard/ContractModal';

// French text helper for HTML
const formatFrenchText = (text: string): string => {
  if (!text) return text;
  
  const replacements: { [key: string]: string } = {
    'زفاف': 'Mariage',
    'تصوير': 'Photographie',
    'فريق نسائي': 'Équipe féminine',
    'فريق رجالي': 'Équipe masculine',
    'صباح': 'Matin',
    'مساء': 'Soir',
    'د.ج': 'DA',
    'صور': 'Photos',
    'ألبوم': 'Album',
    'فيديو': 'Vidéo',
    'طائرة': 'Drone',
    'موكب': 'Cortège',
    'إطار': 'Cadre',
    'عرض': 'Projection',
    'لا نهائي': 'Illimité',
    'على': 'sur',
    'مفتاح': 'USB'
  };
  
  let cleaned = text;
  Object.keys(replacements).forEach(arabic => {
    cleaned = cleaned.replace(new RegExp(arabic, 'g'), replacements[arabic]);
  });
  
  cleaned = cleaned.replace(/[\u0600-\u06FF]/g, '');
  
  return cleaned.trim() || text;
};

interface ContractData {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  date?: string;
  period?: string;
  reservationType?: 'single' | 'multi_day';
  multiDayPeriods?: Array<{
    date: string;
    period: 'morning' | 'evening';
    description: string;
  }>;
  pack?: any;
  packs?: any[];
  typePhotographie: any;
  teamPreference: string;
  notes?: string;
  location?: string;
  groomName?: string;
  brideName?: string;
  hallName?: string;
  additionalItems?: Array<{
    name: string;
    price: number;
    quantity: number;
    serviceId?: string;
  }>;
  manualCharges?: Array<{
    name: string;
    price: number;
  }>;
  invoice: {
    packPrice: number;
    additionalCharges: number;
    discount: number;
    totalPrice: number;
    paidAmount: number;
    remainingAmount: number;
  };
}

export const generateHTMLContractPDF = async (
  reservationData: ContractData,
  options: ContractOptions
): Promise<void> => {
  try {
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '210mm';
    container.style.height = '297mm';
    container.style.padding = '0';
    container.style.backgroundColor = 'white';
    container.style.fontFamily = 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
    container.style.fontSize = '16px'; // Increased base font size to make text bigger
    container.style.fontWeight = 'bold';
    container.style.color = '#1a1a1a';
    container.style.boxSizing = 'border-box';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    document.body.appendChild(container);

    // Build HTML content
    let htmlContent = `
      <div dir="ltr" style="position: relative; height: 100%; width: 100%; box-sizing: border-box;">
      <div style="height: 15%; width: 100%; overflow: hidden; position: relative;">
        <img src="/Group 463.png" alt="Header" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
      
      <div style="height: 70%; width: 100%; padding: 25px 30px; background: white; display: flex; flex-direction: column; justify-content: space-between; box-sizing: border-box;">
        
        <div style="display: flex; flex-direction: column; gap: 10px; width: 100%;">
    `;

    // Customer Information Section
    if (options.includeCustomerInfo) {
      htmlContent += `
        <div style="width: 100%;">
          <div style="height: 2px; background-color: #960018; margin-bottom: 8px;"></div>
          <h3 style="font-size: 15px; letter-spacing: 0.5px; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin: 0 0 6px 0; color: #960018; text-transform: uppercase;">INFORMATIONS CLIENT</h3>
          <div style="display: grid; grid-template-columns: 0.9fr 1.2fr 0.8fr; gap: 8px; font-size: 14px; line-height: 1.3;">
            <div>
              <p style="margin: 3px 0;"><strong>Nom de client:</strong> ${reservationData.customerName}</p>
              <p style="margin: 3px 0;"><strong>Phone:</strong> ${reservationData.customerPhone}</p>
              <p style="margin: 3px 0;"><strong>Email:</strong> ${reservationData.customerEmail || 'N/A'}</p>
            </div>
            <div>
              <p style="margin: 3px 0;"><strong>Nom du marié:</strong> ${reservationData.groomName || '...'}</p>
              <p style="margin: 3px 0;"><strong>Nom de la mariée:</strong> ${reservationData.brideName || '...'}</p>
              <p style="margin: 3px 0;"><strong>Salle des fêtes:</strong> ${reservationData.hallName || '...'}</p>
            </div>
            <div>
              <p style="margin: 3px 0;"><strong>Lieu:</strong> ${reservationData.location || '...'}</p>
              ${reservationData.reservationType === 'multi_day' && reservationData.multiDayPeriods ? 
                `<p style="margin: 3px 0;"><strong>Type:</strong> Multi-jours</p>
                 <div style="font-size: 12px; line-height: 1.4;">${reservationData.multiDayPeriods.map((period) => 
                   `${new Date(period.date).toLocaleDateString('fr-FR')} (${period.period === 'morning' ? 'Matin' : 'Soir'})${period.description ? ' - ' + period.description : ''}`
                 ).join('<br>')}</div>` : 
                `<p style="margin: 3px 0;"><strong>La Date:</strong> ${reservationData.date ? reservationData.date.split('T')[0] : '...'}</p>
                 <p style="margin: 3px 0;"><strong>Période:</strong> ${reservationData.period === 'morning' ? 'Matin' : reservationData.period === 'evening' ? 'Soir' : '...'}</p>`
              }
            </div>
          </div>
        </div>
      `;
    }

    // Package Details Section
    if (options.includePackageDetails && (reservationData.packs || reservationData.pack)) {
      const packs = reservationData.packs || (reservationData.pack ? [reservationData.pack] : []);
      const totalPackPrice = packs.reduce((sum: number, p: any) => sum + (p?.price || 0), 0);
      packSection = `
        <div style="margin-bottom: 20px;">
          <h3 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 8px; margin-bottom: 12px;">📦 Package Details</h3>
          <div style="padding: 12px; background: #f0fdf4; border-radius: 8px; border: 1px solid #bbf7d0;">
            ${packs.map((p: any, idx: number) => `
              <div style="display: flex; justify-content: space-between; align-items: center; ${idx > 0 ? 'border-top: 1px dashed #bbf7d0; padding-top: 8px; margin-top: 8px;' : ''}">
                <h4 style="margin: 0; color: #16a34a;">${p.name}</h4>
                <span style="font-size: 16px; font-weight: bold; color: #ea580c;">${p.price} DA</span>
              </div>
            `).join('')}
            ${packs.length > 1 ? `
              <div style="display: flex; justify-content: space-between; align-items: center; border-top: 2px solid #16a34a; padding-top: 8px; margin-top: 8px;">
                <strong>Total</strong>
                <span style="font-size: 18px; font-weight: bold; color: #ea580c;">${totalPackPrice} DA</span>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }

    // Additional Services Section
    if (options.includePackageDetails && reservationData.additionalItems && reservationData.additionalItems.length > 0) {
      const servicesList = reservationData.additionalItems
        .map((item: any) => `${item.name}${item.quantity > 1 ? ` (x${item.quantity})` : ''}`)
        .join(', ');
      htmlContent += `
        <div style="width: 100%;">
          <h3 style="font-size: 15px; letter-spacing: 0.5px; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin: 0 0 6px 0; color: #960018; text-transform: uppercase;">SERVICES ADDITIONNELS</h3>
          <p style="font-size: 14px; line-height: 1.3; margin: 0; color: #333;">${servicesList}</p>
        </div>
      `;
    }

    // Manual Charges Section
    if (reservationData.manualCharges && reservationData.manualCharges.length > 0) {
      const manualChargesList = reservationData.manualCharges
        .map((item: any) => `${item.name}: ${item.price} DA`)
        .join(', ');
      const manualChargesTotal = reservationData.manualCharges.reduce((total: number, item: any) => total + (item.price || 0), 0);
      htmlContent += `
        <div style="width: 100%;">
          <h3 style="font-size: 15px; letter-spacing: 0.5px; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin: 0 0 6px 0; color: #960018; text-transform: uppercase;">FRAIS MANUELS</h3>
          <p style="font-size: 14px; line-height: 1.3; margin: 0; color: #333;">${manualChargesList}</p>
          <p style="font-size: 14px; line-height: 1.3; margin: 4px 0 0 0; color: #555;"><strong>Total frais manuels: ${manualChargesTotal} DA</strong></p>
        </div>
      `;
    }

    // Combined Pricing & Payment Schedule Section
    if (options.includePricing || options.includePaymentSchedule) {
      htmlContent += `
        <div style="width: 100%;">
          <div style="height: 2px; background-color: #960018; margin-bottom: 8px;"></div>
          <h3 style="font-size: 15px; letter-spacing: 0.5px; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin: 0 0 6px 0; color: #960018; text-transform: uppercase;">TARIFICATION & PAIEMENT</h3>
          <div style="display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; font-size: 14px; line-height: 1.2;">
            <div>
              <p style="margin: 4px 0; color: #555;"><strong>Prix Pack:</strong></p>
              <p style="margin: 4px 0; color: #1a1a1a;">${reservationData.invoice.packPrice} DA</p>
            </div>
            <div>
              <p style="margin: 4px 0; color: #555;"><strong>Charges Sup:</strong></p>
              <p style="margin: 4px 0; color: #1a1a1a;">${reservationData.invoice.additionalCharges} DA</p>
            </div>
            <div>
              <p style="margin: 4px 0; color: #555;"><strong>Remise:</strong></p>
              <p style="margin: 4px 0; color: #1a1a1a;">${reservationData.invoice.discount} DA</p>
            </div>
            <div>
              <p style="margin: 4px 0; color: #960018;"><strong>Total:</strong></p>
              <p style="margin: 4px 0; color: #960018; font-size: 15px; font-weight: bold;">${reservationData.invoice.totalPrice} DA</p>
            </div>
            <div>
              <p style="margin: 4px 0; color: #28a745;"><strong> Payé:</strong></p>
              <p style="margin: 4px 0; color: #28a745; font-size: 15px; font-weight: bold;">${reservationData.invoice.paidAmount} DA</p>
            </div>
            <div>
              <p style="margin: 4px 0; color: #dc3545;"><strong> Le reste :</strong></p>
              <p style="margin: 4px 0; color: #dc3545; font-size: 15px; font-weight: bold;">${reservationData.invoice.totalPrice - reservationData.invoice.paidAmount} DA</p>
            </div>
          </div>
        </div>
      `;
    }

    // Terms and Conditions Section
    if (options.includeTerms) {
      htmlContent += `
        <div style="width: 100%;">
          <h3 style="font-size: 15px; letter-spacing: 0.5px; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin: 0 0 6px 0; color: #960018; text-transform: uppercase;">CONDITIONS GENERALES</h3>
          <div style="font-size: 13.5px; line-height: 1.7; color: #222;">
            <div style="margin: 4px 0;">• Le client a le droit d'annuler la réservation 48 heures avant la signature du contrat.</div>
            <div style="margin: 4px 0;">• Le versement n’est pas remboursable sauf en cas de décès (moitié du montant).</div>
            <div style="margin: 4px 0;">• Le montant complet doit être payé au bureau.</div>
            <div style="margin: 4px 0;">• 50% à la réservation et 50% le jour du mariage.</div>
            <div style="margin: 4px 0;">• Réception des albums et fichiers dans 25 jours.</div>
            <div style="margin: 4px 0; font-style: italic; color: #666;">Note: Pour le service express, 5000 DA supplémentaires peuvent être ajoutés.</div>
          </div>
        </div>
      `;
    }

    // Additional Notes Section
    if (options.includeNotes && reservationData.notes) {
      htmlContent += `
        <div style="width: 100%;">
          <h3 style="font-size: 15px; letter-spacing: 0.5px; border-bottom: 1px solid #ddd; padding-bottom: 2px; margin: 0 0 6px 0; color: #960018; text-transform: uppercase;">NOTES SUPPLEMENTAIRES</h3>
          <div style="font-size: 13.5px; line-height: 1.3; color: #444;">
            <p style="margin: 0;">${formatFrenchText(reservationData.notes)}</p>
          </div>
        </div>
      `;
    }

    // End of upper items wrapper
    htmlContent += `</div>`;


    // Close center content section
    htmlContent += `
      </div>
      
      <div style="position: absolute; bottom: 0; left: 0; height: 15%; width: 100%; overflow: hidden;">
        <img src="/Group 462.png" alt="Footer" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
      </div>
    `;

    container.innerHTML = htmlContent;

    const canvas = await html2canvas(container, {
      scale: 2, 
      useCORS: true,
      logging: false,
      width: 794, 
      height: 1123 
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    const imgWidth = 210;
    const pageHeight = 297;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = pageHeight;

    while (heightLeft > 0) {
      const position = heightLeft - pageHeight;
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= imgHeight;
    }

    const fileName = `contract_${reservationData.customerName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    pdf.save(fileName);

    document.body.removeChild(container);

  } catch (error) {
    console.error('Error generating HTML contract PDF:', error);
    throw error;
  }
};