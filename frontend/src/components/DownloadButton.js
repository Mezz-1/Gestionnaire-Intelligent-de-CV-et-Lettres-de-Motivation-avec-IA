import React from 'react';

const DownloadButton = ({ content, fileName = "document" }) => {
  if (!content) return null;

  const handleDownloadPDF = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>${fileName}</title>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; line-height: 1.5; }
            .header { border-bottom: 2px solid #2563eb; margin-bottom: 20px; padding-bottom: 10px; }
            h1 { color: #1e40af; margin: 0; font-size: 24px; }
            pre { white-space: pre-wrap; font-family: inherit; font-size: 11pt; }
            .footer { margin-top: 30px; font-size: 10px; color: #999; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header"><h1>CV AI Manager - Document Officiel</h1></div>
          <pre>${content}</pre>
          <div class="footer">Généré le ${new Date().toLocaleDateString()}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => { printWindow.print(); printWindow.close(); }, 250);
  };

  return (
    <button onClick={handleDownloadPDF} className="mt-4 flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-all shadow-md">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
      Exporter en PDF
    </button>
  );
};

export default DownloadButton;