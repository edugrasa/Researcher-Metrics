import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import WorksList from './WorksList';
import { StatCard } from './StatCard';
import { ErrorIcon, UserIcon, BookOpenIcon, JournalIcon, StarIcon, ChevronDownIcon, DownloadIcon, QuoteIcon } from './Icons';

interface ResearcherCardProps {
  analysis: AnalysisResult;
}

const ResearcherCard: React.FC<ResearcherCardProps> = ({ analysis }) => {
  const [isWorksVisible, setIsWorksVisible] = useState(false);

  if (analysis.error) {
    return (
      <div className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-red-200 dark:border-red-800">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-red-100 dark:bg-red-900 rounded-full">
            <ErrorIcon className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{analysis.researcherName}</h2>
            <p className="text-red-600 dark:text-red-400">{analysis.error}</p>
          </div>
        </div>
      </div>
    );
  }
  
  const handleExport = () => {
    if (!analysis.works || !analysis.researcherName) return;

    const formatCell = (value: any): string => {
      const stringValue = String(value ?? '').replace(/"/g, '""'); // Escape double quotes
      // Enclose in quotes if it contains a comma, double quote, or newline
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue}"`;
      }
      return stringValue;
    };

    const headers = ['Title', 'Authors', 'Venue', 'Type', 'Publication Date', 'Citations', 'DOI URL'];
    const csvRows = [headers.join(',')];

    analysis.works.forEach(work => {
      const authors = work.authorships.map(a => a.author.display_name).join('; ');
      const row = [
        formatCell(work.display_name),
        formatCell(authors),
        formatCell(work.primary_location?.source?.display_name),
        formatCell(work.type),
        formatCell(work.publication_date),
        formatCell(work.cited_by_count),
        formatCell(work.doi)
      ];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    const fileName = `${analysis.researcherName.replace(/\s+/g, '_')}_publications.csv`;
    link.setAttribute('download', fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };


  return (
    <article className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg transition-shadow hover:shadow-xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
            <UserIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{analysis.researcherName}</h2>
            <p className="text-gray-500 dark:text-gray-400">h-index: <span className="font-semibold text-gray-700 dark:text-gray-200">{analysis.hIndex ?? 'N/A'}</span></p>
          </div>
        </div>
         {analysis.works && analysis.works.length > 0 && (
          <button
            onClick={() => setIsWorksVisible(!isWorksVisible)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/50 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-800"
          >
            <span>{isWorksVisible ? 'Hide' : 'Show'} Publications</span>
            <ChevronDownIcon className={`w-5 h-5 transition-transform ${isWorksVisible ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      <div className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
        <StatCard 
          icon={<BookOpenIcon className="w-7 h-7" />}
          label="Total Publications"
          value={analysis.works?.length ?? 0}
          color="blue"
        />
        <StatCard 
          icon={<QuoteIcon className="w-7 h-7" />}
          label="Total Citations"
          value={(analysis.totalCitations ?? 0).toLocaleString()}
          color="red"
        />
        <StatCard 
          icon={<JournalIcon className="w-7 h-7" />}
          label="Journal Publications"
          value={analysis.totalJournalPublications ?? 0}
          color="green"
        />
        <StatCard 
          icon={<StarIcon className="w-7 h-7" />}
          label="Q1 Journal Publications"
          value={analysis.totalQ1JournalPublications ?? 0}
          color="yellow"
        />
        <StatCard 
          icon={<UserIcon className="w-7 h-7" />}
          label="H-Index"
          value={analysis.hIndex ?? 0}
          color="purple"
        />
      </div>

      {isWorksVisible && analysis.works && (
         <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Publications List</h3>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/50 rounded-md hover:bg-green-100 dark:hover:bg-green-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 dark:focus:ring-offset-gray-800"
                >
                    <DownloadIcon className="w-4 h-4" />
                    <span>Export CSV</span>
                </button>
           </div>
           <WorksList works={analysis.works} />
         </div>
      )}
    </article>
  );
};

export default ResearcherCard;