// Logo utility for PDF generation
export const addLogoToPDF = (doc: any, x: number, y: number, width: number = 40, height: number = 20) => {
  // Create a simple logo using rectangles and text
  try {
    // Background rectangle
    doc.setFillColor(41, 98, 155); // Dark blue
    doc.rect(x, y, width, height, 'F');
    
    // Add text "KONICA"
    doc.setTextColor(255, 255, 255); // White
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('KONICA', x + 5, y + height / 2 + 4);
    
    return true;
  } catch (error) {
    console.log('Error adding logo:', error);
    return false;
  }
};

export const addCompanyHeader = (doc: any, x: number, y: number, companyName: string = 'Konica Photography') => {
  try {
    doc.setTextColor(60, 60, 60); // Dark gray
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(companyName, x, y);
    return true;
  } catch (error) {
    console.log('Error adding company header:', error);
    return false;
  }
};

export const addFooter = (doc: any, pageWidth: number, y: number) => {
  try {
    doc.setTextColor(60, 60, 60); // Dark gray
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text('Konica Photography | www.konica-dz.com | contact@konica-dz.com', pageWidth / 2, y, { align: 'center' });
    return true;
  } catch (error) {
    console.log('Error adding footer:', error);
    return false;
  }
};
