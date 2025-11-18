
import React from 'react';
import { LeadCard } from './LeadCard';
import type { Lead } from '../types';

interface LeadListProps {
  leads: Lead[];
  onPostToWebhook: (lead: Lead) => void;
  postedLeads: Set<number>;
}

export const LeadList: React.FC<LeadListProps> = ({ leads, onPostToWebhook, postedLeads }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-white">
        Found {leads.length} Lead{leads.length !== 1 ? 's' : ''}
      </h3>
      {leads.map((lead) => (
        <LeadCard
          key={lead['Lead Number']}
          lead={lead}
          onPostToWebhook={onPostToWebhook}
          isPosted={postedLeads.has(lead['Lead Number'])}
        />
      ))}
    </div>
  );
};
