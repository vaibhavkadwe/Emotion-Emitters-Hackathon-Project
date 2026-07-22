import React from 'react';
import { Download, Filter } from 'lucide-react';

export const ExportBar = ({ reportData }) => {
  const handleExport = () => {
    if (!reportData) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `as-commissioned-report-${reportData.generated_at}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="sticky bottom-4 md:bottom-8 mt-8 flex justify-center no-print z-10">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] shadow-lg rounded-full p-2 flex items-center gap-2">
        <button className="flex items-center gap-2 px-4 py-2 hover:bg-[var(--color-surface-sunken)] text-[var(--color-text-primary)] text-sm font-medium rounded-full transition-colors">
          <Filter size={16} /> Filter
        </button>
        <div className="w-px h-6 bg-[var(--color-border)]"></div>
        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-2 bg-[var(--color-accent)] hover:bg-[#9c5617] text-white text-sm font-medium rounded-full transition-colors shadow-sm focus-visible"
        >
          <Download size={16} /> Export QA Package (JSON)
        </button>
      </div>
    </div>
  );
};
