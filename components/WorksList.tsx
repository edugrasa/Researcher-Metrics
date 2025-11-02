
import React, { useState } from 'react';
import { Work } from '../types';
import { ChevronLeftIcon, ChevronRightIcon, ExternalLinkIcon } from './Icons';

interface WorksListProps {
  works: Work[];
}

const ITEMS_PER_PAGE = 10;

const WorksList: React.FC<WorksListProps> = ({ works }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(works.length / ITEMS_PER_PAGE);
  
  const paginatedWorks = works.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  
  const goToNextPage = () => {
    setCurrentPage((page) => Math.min(page + 1, totalPages));
  };
  
  const goToPreviousPage = () => {
    setCurrentPage((page) => Math.max(page - 1, 1));
  };

  if (!works || works.length === 0) {
    return <p className="text-gray-500 dark:text-gray-400">No publications found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-100 dark:bg-gray-800">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider w-2/5">Title & Authors</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Venue & Type</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Date</th>
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Citations</th>
              <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Link</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800/50 divide-y divide-gray-200 dark:divide-gray-700">
            {paginatedWorks.map((work) => (
              <tr key={work.id}>
                <td className="px-6 py-4 whitespace-normal align-top">
                  <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">{work.display_name || 'Title not available'}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{work.authorships.map(a => a.author.display_name).join(', ')}</div>
                </td>
                <td className="px-6 py-4 whitespace-normal align-top">
                   <div className="text-sm text-gray-900 dark:text-gray-100">{work.primary_location?.source?.display_name || 'N/A'}</div>
                   <div className="text-xs text-gray-500 dark:text-gray-400 capitalize mt-1">{work.type.replace('-', ' ')}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 align-top">{work.publication_date}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 align-top text-right font-medium">{work.cited_by_count.toLocaleString()}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-center align-top">
                  {work.doi ? (
                    <a href={work.doi} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition-colors">
                      <ExternalLinkIcon className="w-5 h-5 inline-block" />
                    </a>
                  ) : (
                    <span className="text-gray-400 dark:text-gray-500">-</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="text-sm text-gray-700 dark:text-gray-300">
          Showing <span className="font-medium">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> to <span className="font-medium">{Math.min(currentPage * ITEMS_PER_PAGE, works.length)}</span> of <span className="font-medium">{works.length}</span> results
        </div>
        <div className="flex gap-2">
          <button onClick={goToPreviousPage} disabled={currentPage === 1} className="p-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600">
             <ChevronLeftIcon className="w-5 h-5"/>
          </button>
          <button onClick={goToNextPage} disabled={currentPage === totalPages} className="p-2 border rounded-md disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600">
            <ChevronRightIcon className="w-5 h-5"/>
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorksList;