/**
 * Format a number as Indian Rupee currency (₹).
 * Uses the Indian numbering system (en-IN).
 */
export function formatCurrency(amount, showDecimals = false) {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(num);
}

/**
 * Format a number using Indian grouping (e.g. 1,24,500).
 */
export function formatNumber(value) {
  const num = Number(value) || 0;
  return new Intl.NumberFormat('en-IN').format(num);
}

/**
 * Format an ISO or readable date string consistently.
 */
export function formatDate(dateStr, includeTime = false) {
  if (!dateStr) return '—';
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  const options = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  };
  return date.toLocaleDateString('en-IN', options);
}

/**
 * Export an array of objects as a downloadable CSV file.
 */
export function exportToCSV(filename, rows, columns) {
  if (!rows || rows.length === 0) return;

  const headers = columns
    ? columns.map((c) => `"${String(c.label).replace(/"/g, '""')}"`)
    : Object.keys(rows[0]).map((k) => `"${String(k).replace(/"/g, '""')}"`);

  const keys = columns ? columns.map((c) => c.key) : Object.keys(rows[0]);

  const csvLines = [
    headers.join(','),
    ...rows.map((row) =>
      keys
        .map((key) => {
          const val = row[key] ?? '';
          return `"${String(val).replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ];

  const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Mask a bank account number showing only last 4 digits.
 */
export function maskAccountNumber(accountNo) {
  if (!accountNo) return '•••• 0000';
  const str = String(accountNo).replace(/\s+/g, '');
  if (str.length <= 4) return str;
  return `•••• •••• ${str.slice(-4)}`;
}
