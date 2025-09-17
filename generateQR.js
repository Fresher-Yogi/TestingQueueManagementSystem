// backend/utils/generateQR.js

import QRCode from 'qrcode';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';

// Resolve __dirname in ES module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Folder to save QR codes
const qrFolder = path.resolve(__dirname, '../../assets/qr');

/**
 * Generate QR code image for ticket info and save to /assets/qr/
 * @param {Object} ticketInfo - { serviceId, ticketNumber, userId }
 * @returns {Promise<string>} - relative path to QR image (e.g. /assets/qr/filename.png)
 */
export async function generateTicketQR(ticketInfo) {
  try {
    // Ensure qr folder exists
    await fs.mkdir(qrFolder, { recursive: true });

    // Compose QR data string (JSON)
    const qrData = JSON.stringify(ticketInfo);

    // Filename: serviceId_ticketNumber_userId_timestamp.png
    const timestamp = Date.now();
    const filename = `ticket_${ticketInfo.serviceId}_${ticketInfo.ticketNumber}_${ticketInfo.userId}_${timestamp}.png`;
    const filepath = path.join(qrFolder, filename);

    // Generate QR code and save as PNG file
    await QRCode.toFile(filepath, qrData, {
      type: 'png',
      width: 300,
      errorCorrectionLevel: 'H',
    });

    // Return relative path for frontend use
    return `/assets/qr/${filename}`;
  } catch (error) {
    console.error('Error generating QR code:', error);
    throw new Error('Failed to generate QR code');
  }
}
