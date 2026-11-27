import QRCode from 'qrcode';

export const generateQRCode = async (url) => {
  try {
    return await QRCode.toDataURL(url, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 280,
      color: {
        dark: '#1e293b',
        light: '#ffffff',
      },
    });
  } catch (error) {
    console.error('QR Code generation failed:', error.message);
    return null;
  }
};
