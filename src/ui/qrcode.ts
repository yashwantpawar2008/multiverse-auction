import QRCode from 'qrcode';

export async function generateJoinQR(url: string): Promise<string> {
  try {
    return await QRCode.toDataURL(url, {
      width: 220,
      margin: 1,
      color: { dark: '#020617', light: '#f8fafc' }
    });
  } catch {
    return '';
  }
}
