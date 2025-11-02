import React, { useState, useEffect, useCallback } from 'react';
import { AnalysisResult, Work } from './types';
import { findAuthor, fetchAllWorks } from './services/openAlexService';
import ResearcherCard from './components/ResearcherCard';
import { LoadingSpinner, ErrorIcon, ScienceIcon } from './components/Icons';

const initialResearcherNames = ["Albert Einstein", "Marie Curie", "Isaac Newton"];

let q1IssnSetPromise: Promise<Set<string>> | null = null;

const getQ1IssnSet = (): Promise<Set<string>> => {
    if (!q1IssnSetPromise) {
        q1IssnSetPromise = new Promise(async (resolve) => {
            try {
                const response = await fetch('/Computer Science, Q1 Journal List.csv');
                if (!response.ok) {
                    throw new Error(`Failed to fetch CSV: ${response.statusText}`);
                }
                const text = await response.text();
                const issns = text.split('\n')
                                  .map(line => line.trim())
                                  .filter(line => line !== '');
                
                resolve(new Set(issns));
            } catch (e) {
                console.error("Failed to load or parse Q1 journal list", e);
                resolve(new Set()); // Resolve with empty set on failure
            }
        });
    }
    return q1IssnSetPromise;
};


const App: React.FC = () => {
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [researcherNames, setResearcherNames] = useState<string[]>(initialResearcherNames);
  const [inputValue, setInputValue] = useState(initialResearcherNames.join(', '));

  const analyzeResearchers = useCallback(async (names: string[]) => {
    setIsLoading(true);
    setError(null);
    setAnalyses([]);

    try {
      const q1Issns = await getQ1IssnSet();
      const results: AnalysisResult[] = [];
      
      for (const name of names) {
        if (!name.trim()) continue;

        const author = await findAuthor(name.trim());
        if (!author) {
          results.push({
            researcherName: name,
            error: 'Author not found.',
          });
          continue;
        }

        const works = await fetchAllWorks(author.id);
        
        const sortedWorks = works.sort((a, b) => b.cited_by_count - a.cited_by_count);
        
        let journalCount = 0;
        let q1JournalCount = 0;

        sortedWorks.forEach((work: Work) => {
          const isJournal = work.primary_location?.source?.type === 'journal';

          if (isJournal) {
            journalCount++;
            
            let isQ1 = false;
            const issnL = work.primary_location?.source?.issn_l;
            if (issnL && q1Issns.has(issnL)) {
              isQ1 = true;
            }
            
            const issns = work.primary_location?.source?.issn;
            if (!isQ1 && issns) {
              for (const issn of issns) {
                if (q1Issns.has(issn)) {
                  isQ1 = true;
                  break;
                }
              }
            }
            
            if (isQ1) {
              q1JournalCount++;
            }
          }
        });

        const totalCitations = works.reduce((sum, work) => sum + work.cited_by_count, 0);
        
        results.push({
          researcherName: author.display_name,
          hIndex: author.summary_stats.h_index,
          works: sortedWorks,
          totalJournalPublications: journalCount,
          totalQ1JournalPublications: q1JournalCount,
          totalCitations: totalCitations,
        });
      }
      setAnalyses(results);
    } catch (err) {
      setError('An unexpected error occurred while fetching data. Please check your network connection and try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    analyzeResearchers(researcherNames);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnalyzeClick = () => {
    const names = inputValue.split(',').map(name => name.trim()).filter(Boolean);
    setResearcherNames(names);
    analyzeResearchers(names);
  };
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <div className="flex justify-center items-center gap-4">
            <ScienceIcon className="w-12 h-12 text-blue-500" />
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 dark:text-white tracking-tight">
              OpenAlex Researcher Analyzer
            </h1>
          </div>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Enter comma-separated researcher names to fetch and analyze their publication metrics from the OpenAlex API.
          </p>
        </header>

        <div className="mb-8 p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md">
          <label htmlFor="researcher-input" className="block text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
            Researcher Names
          </label>
          <div className="flex flex-col sm:flex-row gap-4">
            <input
              id="researcher-input"
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="e.g., Albert Einstein, Marie Curie"
              className="flex-grow w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out"
            />
            <button
              onClick={handleAnalyzeClick}
              disabled={isLoading}
              className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white font-semibold rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed dark:disabled:bg-blue-800 transition-colors duration-200 flex items-center justify-center"
            >
              {isLoading && <LoadingSpinner className="w-5 h-5 mr-2" />}
              {isLoading ? 'Analyzing...' : 'Analyze'}
            </button>
          </div>
        </div>

        <main>
          {isLoading && analyses.length === 0 && (
            <div className="flex flex-col items-center justify-center text-center p-10 bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <LoadingSpinner className="w-12 h-12 text-blue-500" />
              <p className="mt-4 text-lg font-semibold text-gray-600 dark:text-gray-300">Fetching researcher data...</p>
            </div>
          )}

          {error && (
            <div className="flex flex-col items-center justify-center text-center p-10 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-500/30 rounded-xl shadow-md">
              <ErrorIcon className="w-12 h-12 text-red-500" />
              <p className="mt-4 text-lg font-semibold text-red-700 dark:text-red-300">Error</p>
              <p className="text-gray-600 dark:text-gray-400">{error}</p>
            </div>
          )}
          
          {!isLoading && !error && (
            <div className="space-y-8">
              {analyses.map((analysis, index) => (
                <ResearcherCard key={index} analysis={analysis} />
              ))}
            </div>
          )}
        </main>

        <footer className="text-center mt-12 text-sm text-gray-500 dark:text-gray-400">
          <p>Powered by the <a href="https://openalex.org/" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">OpenAlex API</a>. Built with React & Tailwind CSS.</p>
        </footer>
      </div>
    </div>
  );
};

export default App;