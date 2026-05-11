import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ContractOptions } from '@/components/dashboard/ContractModal';

// French text helper for HTML
const formatFrenchText = (text: string): string => {
  if (!text) return text;
  
  // Replace common Arabic words with French equivalents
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
  
  // Remove any remaining Arabic characters but preserve parentheses and other symbols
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
    startDate: string;
    endDate: string;
    startPeriod: 'morning' | 'evening';
    endPeriod: 'morning' | 'evening';
    description: string;
  }>;
  pack: any;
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
    // Create a hidden container for the contract HTML
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.style.width = '210mm';
    container.style.height = '297mm';
    container.style.padding = '0';
    container.style.backgroundColor = 'white';
    container.style.fontFamily = 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
    container.style.fontSize = '16px';
    container.style.fontWeight = 'bold';
    container.style.color = '#1a1a1a';
    container.style.boxSizing = 'border-box';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    document.body.appendChild(container);

    const contractDate = new Date().toLocaleDateString('en-US');
    const contractNumber = Date.now();

    // Build HTML content with new layout
    let htmlContent = `
      <div dir="ltr" style="position: relative; height: 100%; width: 100%;">
      <!-- Top Image Section (15% height) -->
      <div style="height: 15%; width: 100%; overflow: hidden; position: relative;">
        <img src="/top.jpeg" alt="Header" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
      
      <!-- Center Content Section (70% height) -->
      <div style="height: 70%; width: 100%; padding: 15px; overflow-y: auto; background: white; display: flex; flex-direction: column;">
    `;

    // Customer Information Section
    if (options.includeCustomerInfo) {
      htmlContent += `
        <div style="padding: 0 20px;">
          <div style="height: 2px; background-color: #960018; margin: 8px 0;"></div>
          <h3 style="font-size: 14px; letter-spacing: 1px; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #960018; text-transform: uppercase;">INFORMATIONS CLIENT</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-top: 10px;">
            <div>
              <p><strong>Nom du client:</strong> ${reservationData.customerName}</p>
              <p><strong>Phone:</strong> ${reservationData.customerPhone}</p>
              <p><strong>Email:</strong> ${reservationData.customerEmail || 'N/A'}</p>
            </div>
            <div>
              <p><strong>Nom du marié:</strong> ${reservationData.groomName || '...'}</p>
              <p><strong>Nom de la mariée:</strong> ${reservationData.brideName || '...'}</p>
              <p><strong>Salle de réception:</strong> ${reservationData.hallName || '...'}</p>
            </div>
            <div>
              <p><strong>Lieu:</strong> ${reservationData.location || '...'}</p>
              ${reservationData.reservationType === 'multi_day' && reservationData.multiDayPeriods ? 
                `<p><strong>Type:</strong> Multi-jours</p>
                 <p><strong>Périodes:</strong></p>
                 <div style="font-size: 9px;">${reservationData.multiDayPeriods.map((period, index) => 
                   `${new Date(period.startDate).toLocaleDateString('fr-FR')} - ${new Date(period.endDate).toLocaleDateString('fr-FR')} (${period.startPeriod === 'morning' ? 'Matin' : 'Soir'} - ${period.endPeriod === 'morning' ? 'Matin' : 'Soir'})${period.description ? ' - ' + period.description : ''}`
                 ).join('<br>')}</div>` : 
                `<p><strong>La Date:</strong> ${reservationData.date || '...'}</p>
                 <p><strong>Période:</strong> ${reservationData.period === 'morning' ? 'Matin' : reservationData.period === 'evening' ? 'Soir' : '...'}</p>`
              }
            </div>
          </div>
        </div>
      `;
    }

    // Package Details Section
    if (options.includePackageDetails && reservationData.pack) {
      htmlContent += `
        <div style="padding: 0 20px; margin-top: 10px;">
          <h3 style="font-size: 14px; letter-spacing: 1px; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #960018; text-transform: uppercase;">DETAILS DU FORFAIT</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-top: 10px;">
            <div>
              <p><strong>Pack:</strong></p>
              <p>${reservationData.pack.name}</p>
            </div>
            <div>
              <p><strong>Type Photo:</strong></p>
              <p>${formatFrenchText(reservationData.typePhotographie?.name || 'N/A')}</p>
            </div>
            <div>
              <p><strong>Équipe:</strong></p>
              <p>
                ${reservationData.teamPreference === 'females' ? 'Féminine' :
                  reservationData.teamPreference === 'males' ? 'Masculine' :
                  reservationData.teamPreference === 'any' ? 'Peu importe' : reservationData.teamPreference}
              </p>
            </div>
          </div>
        </div>
      `;
    }

    // Additional Services Section
    if (options.includePackageDetails && reservationData.additionalItems && reservationData.additionalItems.length > 0) {
      htmlContent += `
        <div style="padding: 0 20px; margin-top: 10px;">
          <h3 style="font-size: 14px; letter-spacing: 1px; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #960018; text-transform: uppercase;">SERVICES ADDITIONNELS</h3>
          <div style="margin-top: 10px;">
            ${reservationData.additionalItems.map((item: any) => `
              <div style="margin: 5px 0; font-size: 10px; display: flex; justify-content: space-between;">
                <span><strong>${item.name}</strong> ${item.quantity > 1 ? `(x${item.quantity})` : ''}</span>
                <span>${item.price * item.quantity} DA</span>
              </div>
            `).join('')}
            <div style="margin-top: 10px; padding-top: 5px; border-top: 1px solid #ddd; font-size: 10px; font-weight: bold; display: flex; justify-content: space-between;">
              <span>Total Services Additionnels:</span>
              <span>${reservationData.additionalItems.reduce((total: number, item: any) => total + (item.price * item.quantity), 0)} DA</span>
            </div>
          </div>
        </div>
      `;
    }

    // Pricing Details Section
    if (options.includePricing) {
      htmlContent += `
        <div style="padding: 0 20px; margin-top: 10px;">
          <h3 style="font-size: 16px; letter-spacing: 1px; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #960018; text-transform: uppercase;">TARIFICATION</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 15px; margin-top: 10px;">
            <div>
              <p><strong>Prix Pack:</strong></p>
              <p>${reservationData.invoice.packPrice} DA</p>
            </div>
            <div>
              <p><strong>Charges Sup:</strong></p>
              <p>${reservationData.invoice.additionalCharges} DA</p>
            </div>
            <div>
              <p><strong>Remise:</strong></p>
              <p>${reservationData.invoice.discount} DA</p>
            </div>
            <div>
              <p><strong>Total:</strong></p>
              <p style="color: #960018; font-size: 18px;">${reservationData.invoice.totalPrice} DA</p>
            </div>
          </div>
        </div>
      `;
    }

    // Payment Schedule Section
    if (options.includePaymentSchedule) {
      htmlContent += `
        <div style="padding: 0 20px; margin-top: 10px;">
          <h3 style="font-size: 16px; letter-spacing: 1px; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #960018; text-transform: uppercase;">CALENDRIER DE PAIEMENT</h3>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 10px;">
            <div>
              <p><strong>Montant Payé:</strong></p>
              <p style="color: #28a745;">${reservationData.invoice.paidAmount} DA</p>
            </div>
            <div>
              <p><strong>Montant Restant:</strong></p>
              <p style="color: #dc3545;">${reservationData.invoice.remainingAmount} DA</p>
            </div>
          </div>
        </div>
      `;
    }

    // Terms and Conditions Section
    if (options.includeTerms) {
      htmlContent += `
        <div style="padding: 0 20px; margin-top: 10px;">
          <h3 style="font-size: 16px; letter-spacing: 1px; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #960018; text-transform: uppercase;">CONDITIONS GENERALES</h3>
          <div style="margin-top: 10px;">
            <div style="margin: 5px 0; font-size: 14px;">
              Le client a le droit d'annuler la réservation 48 heures avant la signature du contrat.
            </div>
            <div style="margin: 5px 0; font-size: 14px;">
              Le paiement n'est pas remboursable sauf en cas de décès (moitié du montant).
            </div>
            <div style="margin: 5px 0; font-size: 14px;">
              Le montant complet doit être payé au bureau.
            </div>
            <div style="margin: 5px 0; font-size: 14px;">
              50% à la réservation et 50% le jour du mariage.
            </div>
            <div style="margin: 5px 0; font-size: 14px;">
              Réception des albums et fichiers immédiatement dans 25 jours.
            </div>
            <div style="margin: 5px 0; font-size: 14px;">
              Note: Pour le service express, 5000 DA supplémentaires peuvent être ajoutés.
            </div>
          </div>
        </div>
      `;
    }

    
    // Additional Notes Section
    if (options.includeNotes && reservationData.notes) {
      htmlContent += `
        <div style="padding: 0 20px; margin-top: 10px;">
          <h3 style="font-size: 14px; letter-spacing: 1px; border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #960018; text-transform: uppercase;">NOTES SUPPLEMENTAIRES</h3>
          <div style="margin-top: 10px; font-size: 10px;">
            <p>${formatFrenchText(reservationData.notes)}</p>
          </div>
        </div>
      `;
    }

    // Signature Section - Only QR Code
    htmlContent += `
      <div style="margin-top: 10px; display: flex; justify-content: center;">
        <div style="text-align: center;">
          <img src="/qr.jpeg" alt="QR Code" style="width: 100px; height: 100px;" />
          <div style="font-size: 12px; margin-top: 4px;">Scannez pour les photos</div>
        </div>
      </div>
    `;

    // Close center content section
    htmlContent += `
      </div>
      
      <!-- Bottom Image Section (15% height - Fixed at bottom) -->
      <div style="position: absolute; bottom: 0; left: 0; height: 15%; width: 100%; overflow: hidden;">
        <img src="/bottom.jpeg" alt="Footer" style="width: 100%; height: 100%; object-fit: cover;" />
      </div>
      </div>
    `;

    // Set the HTML content
    container.innerHTML = htmlContent;

    // Convert HTML to canvas
    const canvas = await html2canvas(container, {
      scale: 2, // Higher quality
      useCORS: true,
      logging: false,
      width: 794, // A4 width in pixels at 96 DPI
      height: 1123 // A4 height in pixels at 96 DPI
    });

    // Convert canvas to PDF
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

    // Save the PDF
    const fileName = `contract_${reservationData.customerName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
    pdf.save(fileName);

    // Clean up
    document.body.removeChild(container);

  } catch (error) {
    console.error('Error generating HTML contract PDF:', error);
    throw error;
  }
};
