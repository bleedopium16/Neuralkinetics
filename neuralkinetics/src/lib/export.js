import { jsPDF } from 'jspdf';

/**
 * Turn any AI result object into readable plain text.
 * Walks the object and formats keys/values nicely.
 */
export function resultToText(featureLabel, result) {
  const lines = [`${featureLabel}`, '='.repeat(featureLabel.length), ''];

  const render = (val, indent = '') => {
    if (Array.isArray(val)) {
      val.forEach((item) => {
        if (typeof item === 'object' && item !== null) {
          Object.entries(item).forEach(([k, v]) => lines.push(`${indent}${k}: ${v}`));
          lines.push('');
        } else {
          lines.push(`${indent}• ${item}`);
        }
      });
    } else if (typeof val === 'object' && val !== null) {
      Object.entries(val).forEach(([k, v]) => {
        lines.push(`${indent}${k.toUpperCase()}:`);
        render(v, indent + '  ');
        lines.push('');
      });
    } else {
      lines.push(`${indent}${val}`);
    }
  };

  render(result);
  return lines.join('\n');
}

/** Download the result as a .txt file. */
export function exportTxt(featureLabel, result) {
  const text = resultToText(featureLabel, result);
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug(featureLabel)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Download the result as a formatted .pdf file. */
export function exportPdf(featureLabel, result) {
  const text = resultToText(featureLabel, result);
  const pdf = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  const width = pdf.internal.pageSize.getWidth() - margin * 2;
  const pageHeight = pdf.internal.pageSize.getHeight() - margin;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(15);
  pdf.text(featureLabel, margin, margin);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10.5);
  const bodyLines = pdf.splitTextToSize(text.split('\n').slice(2).join('\n'), width);

  let y = margin + 26;
  bodyLines.forEach((line) => {
    if (y > pageHeight) { pdf.addPage(); y = margin; }
    pdf.text(line, margin, y);
    y += 15;
  });

  pdf.save(`${slug(featureLabel)}.pdf`);
}

function slug(s) {
  return (s || 'result').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
