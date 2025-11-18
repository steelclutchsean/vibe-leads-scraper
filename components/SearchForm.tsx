
import React, { useState } from 'react';

interface SearchFormProps {
  onSearch: (businessType: string, city: string, country: string, batchSize: number) => void;
  isLoading: boolean;
}

export const SearchForm: React.FC<SearchFormProps> = ({ onSearch, isLoading }) => {
  const [businessType, setBusinessType] = useState('plumbers');
  const [city, setCity] = useState('New York');
  const [country, setCountry] = useState('USA');
  const [batchSize, setBatchSize] = useState(50);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (businessType.trim() && city.trim() && country.trim()) {
      onSearch(businessType, city, country, batchSize);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
      <div className="md:col-span-1">
        <label htmlFor="businessType" className="block text-sm font-medium text-brand-light">Business Type</label>
        <input
          type="text"
          id="businessType"
          value={businessType}
          onChange={(e) => setBusinessType(e.target.value)}
          placeholder="e.g., restaurants, plumbers"
          className="mt-1 block w-full bg-brand-primary border border-brand-accent rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-light focus:border-brand-light sm:text-sm"
          disabled={isLoading}
        />
      </div>
      <div className="md:col-span-1">
        <label htmlFor="city" className="block text-sm font-medium text-brand-light">City</label>
        <input
          type="text"
          id="city"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="e.g., San Francisco"
          className="mt-1 block w-full bg-brand-primary border border-brand-accent rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-light focus:border-brand-light sm:text-sm"
          disabled={isLoading}
        />
      </div>
      <div className="md:col-span-1">
        <div className="flex space-x-2">
            <div className="flex-1">
                <label htmlFor="country" className="block text-sm font-medium text-brand-light">Country</label>
                <input
                type="text"
                id="country"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g., USA"
                className="mt-1 block w-full bg-brand-primary border border-brand-accent rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-light focus:border-brand-light sm:text-sm"
                disabled={isLoading}
                />
            </div>
            <div className="w-24">
                <label htmlFor="batchSize" className="block text-sm font-medium text-brand-light" title="Max results per request">Results</label>
                <input
                type="number"
                id="batchSize"
                value={batchSize}
                min={1}
                max={50}
                onChange={(e) => setBatchSize(Number(e.target.value))}
                className="mt-1 block w-full bg-brand-primary border border-brand-accent rounded-md shadow-sm py-2 px-3 text-white focus:outline-none focus:ring-brand-light focus:border-brand-light sm:text-sm"
                disabled={isLoading}
                />
            </div>
        </div>
      </div>
      <button
        type="submit"
        disabled={isLoading}
        className="md:col-span-1 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-accent hover:bg-opacity-80 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-light focus:ring-offset-brand-primary disabled:bg-brand-accent/50 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Scraping...
          </>
        ) : (
          'Find Leads'
        )}
      </button>
    </form>
  );
};
