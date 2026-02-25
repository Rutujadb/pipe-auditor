import jsPDF from 'jspdf';
import 'jspdf-autotable';

export function exportScanPdf({ scan, user }) {
  if (!scan) return;

  const doc = new jsPDF();

  const primary = '#0070D2';

  // Header bar
  doc.setFillColor(primary);
  doc.rect(0, 0, 210, 28, 'F');

  doc.setTextColor('#ffffff');
  doc.setFontSize(18);
  doc.text('Pipe Auditor', 14, 16);
  doc.setFontSize(11);
  doc.text('Product Security Report', 14, 23);

  doc.setTextColor('#000000');
  let y = 36;

  doc.setFontSize(12);
  doc.text(`Repository: ${scan.repo}`, 14, y);
  y += 6;
  doc.text(`Scan date: ${scan.scannedAt || new Date().toISOString()}`, 14, y);
  y += 6;
  if (user) {
    doc.text(`Requested by: ${user.displayName || user.username}`, 14, y);
    y += 6;
  }

  y += 4;
  doc.setFontSize(14);
  doc.text('Executive Summary', 14, y);
  y += 6;

  const summaryLines = [
    `Overall security score: ${scan.score}/100.`,
    `Findings: ${scan.findings?.length || 0} total (Critical: ${
      scan.severityCounts?.CRITICAL || 0
    }, High: ${scan.severityCounts?.HIGH || 0}, Medium: ${
      scan.severityCounts?.MEDIUM || 0
    }, Low: ${scan.severityCounts?.LOW || 0}).`,
    'Use this report to prioritize remediation of high-impact misconfigurations in your GitHub Actions workflows.',
  ];
  doc.setFontSize(11);
  summaryLines.forEach(line => {
    const split = doc.splitTextToSize(line, 180);
    doc.text(split, 14, y);
    y += split.length * 5;
  });

  y += 4;
  doc.setFontSize(13);
  doc.text('Findings', 14, y);
  y += 4;

  const findingsRows =
    scan.findings?.map(f => [
      f.severity,
      f.ruleId,
      f.file || '',
      f.line || '',
      f.title || '',
    ]) || [];

  doc.autoTable({
    startY: y,
    head: [['Severity', 'Rule', 'File', 'Line', 'Title']],
    body: findingsRows,
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 1.2 },
    headStyles: { fillColor: primary, textColor: '#ffffff' },
  });

  let afterTableY = doc.lastAutoTable.finalY + 6;

  doc.setFontSize(13);
  doc.text('Remediation Checklist', 14, afterTableY);
  afterTableY += 4;

  const uniqueRules = Array.from(
    new Set((scan.findings || []).map(f => f.ruleId).filter(Boolean))
  );

  const checklistLines =
    uniqueRules.length === 0
      ? ['No findings were detected. Maintain monitoring of workflow changes.']
      : uniqueRules.map(ruleId => `Review and remediate all ${ruleId} findings.`);

  doc.setFontSize(10);
  checklistLines.forEach(line => {
    const split = doc.splitTextToSize(`• ${line}`, 180);
    doc.text(split, 16, afterTableY);
    afterTableY += split.length * 5;
  });

  doc.save(`${scan.repo.replace(/[^\w.-]/g, '_') || 'scan'}_security_report.pdf`);
}

