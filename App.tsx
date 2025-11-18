
import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './components/Header';
import { SearchForm } from './components/SearchForm';
import { LeadList } from './components/LeadList';
import { scrapeLeads } from './services/geminiService';
import { postLead } from './services/webhookService';
import { WEBHOOK_URL } from './constants';
import type { Lead, Source } from './types';

type SortOption = 'score' | 'rating' | 'reviews';

const App: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [sources, setSources] = useState<Source[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [postedLeads, setPostedLeads] = useState<Set<number>>(new Set());
  const [sortOption, setSortOption] = useState<SortOption>('score');

  // Sort leads whenever the list or sort option changes
  const getSortedLeads = useCallback(() => {
    return [...leads].sort((a, b) => {
      if (sortOption === 'rating') {
        return (Number(b.Rating) || 0) - (Number(a.Rating) || 0);
      }
      if (sortOption === 'reviews') {
        return (Number(b['Review Count']) || 0) - (Number(a['Review Count']) || 0);
      }
      // Default: Quality Score
      return b['Quality Score'] - a['Quality Score'];
    });
  }, [leads, sortOption]);

  const handleSearch = useCallback(async (businessType: string, city: string, country: string, batchSize: number) => {
    if (leads.length >= 500) {
        setError("Maximum limit of 500 leads reached. Please clear results to start over.");
        return;
    }

    setIsLoading(true);
    setError(null);
    // Note: We do NOT clear leads here, we append to support pagination/accumulation
    
    try {
      const { leads: newLeads, sources: newSources } = await scrapeLeads(businessType, city, country, batchSize);
      
      // Re-index lead numbers to ensure uniqueness across batches for React keys and tracking
      const startingIndex = leads.length + 1;
      const processedLeads = newLeads.map((lead, index) => ({
        ...lead,
        'Lead Number': startingIndex + index
      }));

      setLeads(prev => [...prev, ...processedLeads]);
      setSources(prev => [...prev, ...newSources]);

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred while scraping leads.');
    } finally {
      setIsLoading(false);
    }
  }, [leads.length]);

  const handlePostToWebhook = useCallback(async (lead: Lead) => {
    try {
      await postLead(lead, WEBHOOK_URL);
      setPostedLeads(prev => new Set(prev).add(lead['Lead Number']));
    } catch (err) {
      console.error(err);
      alert(err instanceof Error ? `Failed to post lead: ${err.message}` : 'An unknown error occurred.');
    }
  }, []);

  const handleClear = () => {
      setLeads([]);
      setSources([]);
      setPostedLeads(new Set());
      setError(null);
  };

  const sortedLeads = getSortedLeads();

  return (
    <div className="min-h-screen bg-brand-primary font-sans">
      <Header />
      <main className="container mx-auto p-4 md:p-8">
        <section className="bg-brand-secondary rounded-xl shadow-2xl p-6 md:p-8 mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Find Commercial Leads (Google Maps)</h2>
          <p className="text-brand-light mb-6">
            Enter a business type and location. You can manually post results to the webhook. 
            Results accumulate (max 500).
          </p>
          <SearchForm onSearch={handleSearch} isLoading={isLoading} />
        </section>
        
        {isLoading && (
          <div className="flex justify-center items-center py-10">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-light"></div>
            <p className="ml-4 text-white text-lg">Gemini is finding leads on Maps...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-900 border border-red-600 text-red-200 px-4 py-3 rounded-lg relative text-center mb-6" role="alert">
            <strong className="font-bold">Error:</strong>
            <span className="block sm:inline ml-2">{error}</span>
          </div>
        )}

        {leads.length > 0 && (
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 bg-brand-secondary/30 p-4 rounded-lg border border-brand-accent/20">
                <div className="text-white font-semibold mb-4 md:mb-0">
                    Total Leads: {leads.length} / 500
                </div>
                <div className="flex space-x-4 items-center">
                    <label className="text-brand-light text-sm">Sort by:</label>
                    <select 
                        value={sortOption}
                        onChange={(e) => setSortOption(e.target.value as SortOption)}
                        className="bg-brand-primary text-white border border-brand-accent rounded px-3 py-1 text-sm focus:outline-none focus:border-brand-light"
                    >
                        <option value="score">Quality Score</option>
                        <option value="rating">Star Rating</option>
                        <option value="reviews">Review Count</option>
                    </select>
                    <button 
                        onClick={handleClear}
                        className="text-red-400 hover:text-red-300 text-sm underline"
                    >
                        Clear Results
                    </button>
                </div>
            </div>
        )}

        {leads.length > 0 && (
          <>
            <LeadList leads={sortedLeads} onPostToWebhook={handlePostToWebhook} postedLeads={postedLeads} />
            
            {sources.length > 0 && (
              <div className="mt-8 p-6 bg-brand-secondary/50 rounded-xl border border-brand-accent/30">
                <h4 className="text-lg font-semibold text-white mb-3">Grounding Sources (Google Maps & Web)</h4>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {sources.slice(0, 10).map((source, idx) => (
                    <li key={idx} className="text-sm truncate">
                      <a 
                        href={source.uri} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-brand-light hover:text-white transition-colors flex items-center"
                      >
                        <svg className="h-4 w-4 mr-2 flex-shrink-0 text-green-400" fill="currentColor" viewBox="0 0 24 24">
                           <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                        </svg>
                        <span className="truncate" title={source.title}>{source.title}</span>
                      </a>
                    </li>
                  ))}
                  {sources.length > 10 && <li className="text-brand-light text-xs italic">...and {sources.length - 10} more sources</li>}
                </ul>
              </div>
            )}
          </>
        )}
        
        {!isLoading && !error && leads.length === 0 && (
            <div className="text-center py-16 px-6 bg-brand-secondary rounded-xl shadow-2xl">
                <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-brand-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <h3 className="mt-2 text-xl font-medium text-white">Ready to Find Leads</h3>
                <p className="mt-1 text-brand-light">Enter details to scrape Google Maps.</p>
            </div>
        )}

      </main>
    </div>
  );
};

export default App;
