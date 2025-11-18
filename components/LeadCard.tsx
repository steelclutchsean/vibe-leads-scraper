
import React, { useState } from 'react';
import type { Lead } from '../types';

interface LeadCardProps {
  lead: Lead;
  onPostToWebhook: (lead: Lead) => void;
  isPosted: boolean;
}

interface InfoItemProps {
    icon: React.ReactNode;
    label: string;
    value: string | number | undefined | null;
    href?: string;
}

const InfoItem = ({ icon, label, value, href }: InfoItemProps) => {
    if (!value) return null;
    const content = (
        <div className="flex items-start space-x-3">
            <span className="text-brand-light mt-1">{icon}</span>
            <div className="flex-1">
                <p className="text-xs text-brand-light">{label}</p>
                <p className="text-sm text-white">{value}</p>
            </div>
        </div>
    );

    if (href) {
        return <a href={href} target="_blank" rel="noopener noreferrer" className="hover:opacity-80 transition-opacity">{content}</a>
    }
    return content;
};


export const LeadCard: React.FC<LeadCardProps> = ({ lead, onPostToWebhook, isPosted }) => {
  const [isPosting, setIsPosting] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const handlePost = async () => {
    setIsPosting(true);
    await onPostToWebhook(lead);
    setIsPosting(false);
  };
  
  const scoreColor = lead['Quality Score'] >= 75 ? 'text-green-400' : lead['Quality Score'] >= 50 ? 'text-yellow-400' : 'text-red-400';

  return (
    <div className="bg-brand-secondary/80 backdrop-blur-sm rounded-xl shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:bg-brand-secondary border border-brand-accent/50">
        <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-4">
                <div className="flex-1">
                    <div className="flex items-center space-x-4">
                        <div className={`flex-shrink-0 flex items-center justify-center h-16 w-16 rounded-full border-2 ${scoreColor.replace('text-', 'border-')} bg-brand-primary`}>
                            <span className={`text-2xl font-bold ${scoreColor}`}>{lead['Quality Score']}</span>
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white">{lead['Company Name']}</h3>
                            <p className="text-md text-brand-light">{lead.Category}</p>
                        </div>
                    </div>
                    <p className="text-sm text-brand-light mt-4">{lead['Quality Reasoning']}</p>
                </div>
                <div className="flex flex-row sm:flex-col sm:items-end gap-2 mt-4 sm:mt-0">
                    <button
                        onClick={handlePost}
                        disabled={isPosted || isPosting}
                        className={`w-full sm:w-auto px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2
                        ${isPosted ? 'bg-green-500 text-white cursor-default' : 'bg-brand-accent hover:bg-opacity-80 text-white'}
                        ${isPosting ? 'bg-brand-accent/50 cursor-wait' : ''}`}
                    >
                        {isPosting ? (<svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>) :
                         isPosted ? (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>) :
                         (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M13 3a1 1 0 011 1v2.586l2.293-2.293a1 1 0 111.414 1.414L15.414 8H18a1 1 0 110 2h-2.586l2.293 2.293a1 1 0 11-1.414 1.414L14 11.414V14a1 1 0 11-2 0v-2.586l-2.293 2.293a1 1 0 11-1.414-1.414L10.586 10H8a1 1 0 110-2h2.586L8.293 5.707a1 1 0 011.414-1.414L12 6.586V4a1 1 0 011-1z" /></svg>)
                        }
                        <span>{isPosted ? 'Posted' : isPosting ? 'Posting...' : 'Post to Webhook'}</span>
                    </button>
                    <button
                        onClick={() => setShowDetails(!showDetails)}
                        className="w-full sm:w-auto px-4 py-2 text-sm font-semibold rounded-lg transition-colors duration-200 flex items-center justify-center space-x-2 bg-brand-primary hover:bg-brand-accent text-white border border-brand-accent">
                        <span>{showDetails ? 'Hide Details' : 'Show Details'}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 transform transition-transform ${showDetails ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
            {showDetails && (
                 <div className="mt-6 border-t border-brand-accent/50 pt-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                       <InfoItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>} label="Address" value={`${lead.Address}, ${lead.City}, ${lead.Country}`} />
                       <InfoItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>} label="Phone" value={lead.Phone} href={`tel:${lead.Phone}`} />
                       <InfoItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>} label="Email" value={lead.Email} href={`mailto:${lead.Email}`} />
                       <InfoItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6.974 6 7.5 6A1.5 1.5 0 019 7.5V8a2 2 0 004 0 2 2 0 011.523-1.943A5.977 5.977 0 0116 10c0 .34-.028.675-.083 1H15a2 2 0 00-2 2v2.197A5.973 5.973 0 0110 16a5.973 5.973 0 01-2.197-4.803V12a2 2 0 00-2-2h-1c-.34 0-.675-.028-1-.083a6.01 6.01 0 01-1.668-1.89z" clipRule="evenodd" /></svg>} label="Website" value={lead.Website} href={lead.Website} />
                       <InfoItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>} label="Rating" value={`${lead.Rating} / 5 (${lead['Review Count']} reviews)`} />
                       <InfoItem icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.414-1.415L11 9.586V6z" clipRule="evenodd" /></svg>} label="Hours" value={lead['Business Hours']} />
                    </div>
                 </div>
            )}
        </div>
    </div>
  );
};
