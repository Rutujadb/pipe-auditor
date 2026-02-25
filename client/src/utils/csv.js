export function exportSbomCsv(sbom, repo) {
  if (!sbom || sbom.length === 0) return;

  const header = [
    'Action Name',
    'Version/SHA',
    'Pinned',
    'Risk Level',
    'Files',
    'Usage Count',
  ];

  const rows = sbom.map(e => [
    e.action,
    e.version,
    e.pinned ? 'Yes' : 'No',
    e.riskLevel,
    e.file,
    String(e.count ?? 1),
  ]);

  const lines = [header, ...rows].map(cols =>
    cols
      .map(c => {
        const v = c == null ? '' : String(c);
        if (v.includes(',') || v.includes('"') || v.includes('\n')) {
          return `"${v.replace(/"/g, '""')}"`;
        }
        return v;
      })
      .join(',')
  );

  const csv = lines.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeRepo = (repo || 'repository').replace(/[^\w.-]/g, '_');
  a.download = `${safeRepo}_sbom.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

