import PDFDocument from 'pdfkit';
import type { BidDocument } from '../types.js';

export function generatePdf(bid: BidDocument): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'LETTER', margin: 50 });
    const chunks: Buffer[] = [];

    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Company Header
    doc.fontSize(18).font('Helvetica-Bold').text(bid.contractor.company_name, { align: 'center' });
    doc.fontSize(10).font('Helvetica');
    doc.text(`License #${bid.contractor.license_number}`, { align: 'center' });
    doc.text(`${bid.contractor.phone} | ${bid.contractor.email}`, { align: 'center' });
    doc.text(bid.contractor.address, { align: 'center' });
    doc.moveDown(0.5);

    // Divider
    doc.moveTo(50, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);

    // Bid Proposal Title
    doc.fontSize(16).font('Helvetica-Bold').text('BID PROPOSAL', { align: 'center' });
    doc.moveDown(0.3);

    // Bid info
    doc.fontSize(10).font('Helvetica');
    doc.text(`Bid #: ${bid.bid_number}`, { align: 'right' });
    doc.text(`Date: ${bid.bid_date}`, { align: 'right' });
    doc.text(`Valid Until: ${bid.valid_until}`, { align: 'right' });
    doc.moveDown();

    // Client info
    doc.fontSize(12).font('Helvetica-Bold').text('Client');
    doc.fontSize(10).font('Helvetica');
    doc.text(bid.client.name);
    doc.text(bid.client.property_address);
    doc.moveDown();

    // Project info
    doc.fontSize(14).font('Helvetica-Bold').text(bid.project.title);
    doc.fontSize(10).font('Helvetica');
    doc.text(bid.project.description);
    doc.text(`Location: ${bid.project.location}`);
    doc.text(`Square Footage: ${bid.project.square_footage} sq ft`);
    doc.text(
      `Timeline: ${bid.project.estimated_start} to ${bid.project.estimated_completion} (${bid.project.estimated_duration_weeks} weeks)`
    );
    doc.moveDown();

    // Scope of work
    doc.fontSize(12).font('Helvetica-Bold').text('Scope of Work');
    doc.fontSize(10).font('Helvetica');
    for (const item of bid.scope_of_work) {
      doc.text(`• ${item}`);
    }
    doc.moveDown();

    // Line items table
    doc.fontSize(12).font('Helvetica-Bold').text('Line Items');
    doc.moveDown(0.3);

    // Table header
    doc.fontSize(9).font('Helvetica-Bold');
    const tableTop = doc.y;
    doc.text('Category', 50, tableTop, { width: 80 });
    doc.text('Description', 135, tableTop, { width: 180 });
    doc.text('Qty', 320, tableTop, { width: 40, align: 'right' });
    doc.text('Unit', 365, tableTop, { width: 40 });
    doc.text('Unit Cost', 410, tableTop, { width: 60, align: 'right' });
    doc.text('Total', 475, tableTop, { width: 80, align: 'right' });
    doc.moveDown();

    // Draw header line
    doc.moveTo(50, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.3);

    // Table rows
    doc.font('Helvetica').fontSize(8);
    for (const item of bid.line_items) {
      const rowTop = doc.y;

      // Check for page break
      if (rowTop > 700) {
        doc.addPage();
      }

      doc.text(item.category, 50, doc.y, { width: 80 });
      const descY = doc.y - doc.currentLineHeight();
      doc.text(item.description, 135, descY, { width: 180 });
      doc.text(String(item.quantity), 320, descY, { width: 40, align: 'right' });
      doc.text(item.unit, 365, descY, { width: 40 });
      doc.text(`$${item.unit_cost.toLocaleString()}`, 410, descY, { width: 60, align: 'right' });
      doc.text(`$${item.total.toLocaleString()}`, 475, descY, { width: 80, align: 'right' });
      doc.moveDown(0.3);
    }

    // Cost summary
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(555, doc.y).stroke();
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica');
    doc.text(`Materials: $${bid.cost_summary.subtotal_materials.toLocaleString()}`, { align: 'right' });
    doc.text(`Labor: $${bid.cost_summary.subtotal_labor.toLocaleString()}`, { align: 'right' });
    doc.text(`Permits: $${bid.cost_summary.subtotal_permits.toLocaleString()}`, { align: 'right' });
    doc.text(
      `Contingency (${bid.cost_summary.contingency_percent}%): $${bid.cost_summary.contingency_amount.toLocaleString()}`,
      { align: 'right' }
    );
    doc.font('Helvetica-Bold');
    doc.text(`TOTAL: $${bid.cost_summary.total.toLocaleString()}`, { align: 'right' });
    doc.moveDown();

    // Payment schedule
    doc.fontSize(12).font('Helvetica-Bold').text('Payment Schedule');
    doc.fontSize(10).font('Helvetica');
    for (const pm of bid.payment_schedule) {
      doc.text(`• ${pm.milestone} (${pm.percent}%): $${pm.amount.toLocaleString()} — ${pm.due}`);
    }
    doc.moveDown();

    // Alaska considerations
    if (bid.alaska_considerations.length > 0) {
      doc.fontSize(12).font('Helvetica-Bold').text('Alaska-Specific Considerations');
      doc.fontSize(10).font('Helvetica');
      for (const note of bid.alaska_considerations) {
        doc.text(`• ${note}`);
      }
      doc.moveDown();
    }

    // Terms
    doc.fontSize(12).font('Helvetica-Bold').text('Terms & Conditions');
    doc.fontSize(10).font('Helvetica');
    for (const term of bid.terms_and_conditions) {
      doc.text(`• ${term}`);
    }
    doc.moveDown();

    // Warranty
    doc.fontSize(12).font('Helvetica-Bold').text('Warranty');
    doc.fontSize(10).font('Helvetica');
    doc.text(`Workmanship: ${bid.warranty.workmanship_years} year(s)`);
    doc.text(`Materials: ${bid.warranty.materials}`);
    doc.moveDown(2);

    // Signature lines
    doc.fontSize(10).font('Helvetica');
    doc.text('_____________________________          _____________');
    doc.text('Client Signature                                        Date');
    doc.moveDown();
    doc.text('_____________________________          _____________');
    doc.text('Contractor Signature                                  Date');

    doc.end();
  });
}
