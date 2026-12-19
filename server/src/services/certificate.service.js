import PDFDocument from 'pdfkit';
import { uploadToCloudinary } from './cloudinary.service.js';

/**
 * Generate a PDF certificate in landscape mode and return the PDF buffer
 */
export const generateCertificatePDFBuffer = ({
  studentName,
  courseTitle,
  instructorName,
  certificateId,
  issueDate
}) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        layout: 'landscape',
        size: 'A4',
        margin: 40
      });

      const buffers = [];
      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Background Border
      doc
        .lineWidth(4)
        .strokeColor('#4F46E5')
        .rect(20, 20, doc.page.width - 40, doc.page.height - 40)
        .stroke();

      doc
        .lineWidth(1)
        .strokeColor('#A5B4FC')
        .rect(26, 26, doc.page.width - 52, doc.page.height - 52)
        .stroke();

      // Certificate Header
      doc.moveDown(2);
      doc
        .font('Helvetica-Bold')
        .fontSize(32)
        .fillColor('#1E1B4B')
        .text('CERTIFICATE OF COMPLETION', { align: 'center', tracking: 2 });

      doc.moveDown(0.5);
      doc
        .font('Helvetica')
        .fontSize(14)
        .fillColor('#6B7280')
        .text('THIS IS PROUDLY PRESENTED TO', { align: 'center', tracking: 1.5 });

      // Student Name
      doc.moveDown(1);
      doc
        .font('Helvetica-Bold')
        .fontSize(28)
        .fillColor('#4338CA')
        .text(studentName.toUpperCase(), { align: 'center' });

      // Divider line
      const lineY = doc.y + 5;
      doc
        .moveTo(doc.page.width / 2 - 150, lineY)
        .lineTo(doc.page.width / 2 + 150, lineY)
        .lineWidth(2)
        .strokeColor('#4F46E5')
        .stroke();

      // Description
      doc.moveDown(1.5);
      doc
        .font('Helvetica')
        .fontSize(13)
        .fillColor('#4B5563')
        .text(
          'for successfully demonstrating proficiency and completing all curriculum requirements of the certified course',
          { align: 'center' }
        );

      // Course Title
      doc.moveDown(0.5);
      doc
        .font('Helvetica-Bold')
        .fontSize(22)
        .fillColor('#111827')
        .text(`"${courseTitle}"`, { align: 'center' });

      // Footer Signatures & Metadata
      const bottomY = doc.page.height - 130;

      // Instructor Column
      doc
        .font('Helvetica-Bold')
        .fontSize(13)
        .fillColor('#1F2937')
        .text(instructorName, 80, bottomY, { width: 220, align: 'center' });

      doc
        .moveTo(80, bottomY + 18)
        .lineTo(300, bottomY + 18)
        .lineWidth(1)
        .strokeColor('#9CA3AF')
        .stroke();

      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#6B7280')
        .text('Authorized Instructor', 80, bottomY + 24, { width: 220, align: 'center' });

      // Issue Date & Certificate ID Column
      const formattedDate = issueDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      doc
        .font('Helvetica-Bold')
        .fontSize(13)
        .fillColor('#1F2937')
        .text(formattedDate, doc.page.width - 300, bottomY, { width: 220, align: 'center' });

      doc
        .moveTo(doc.page.width - 300, bottomY + 18)
        .lineTo(doc.page.width - 80, bottomY + 18)
        .lineWidth(1)
        .strokeColor('#9CA3AF')
        .stroke();

      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#6B7280')
        .text(`Certificate ID: ${certificateId}`, doc.page.width - 300, bottomY + 24, {
          width: 220,
          align: 'center'
        });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

/**
 * Creates the certificate PDF and uploads it to Cloudinary
 */
export const issueCertificate = async (options) => {
  const pdfBuffer = await generateCertificatePDFBuffer(options);
  const uploadResult = await uploadToCloudinary(pdfBuffer, {
    folder: 'lms_certificates',
    resource_type: 'raw',
    format: 'pdf',
    public_id: `cert_${options.certificateId}`
  });
  return uploadResult.secure_url;
};
