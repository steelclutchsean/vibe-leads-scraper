
import type { Lead } from '../types';

export const postLead = async (lead: Lead, webhookUrl: string): Promise<void> => {
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(lead),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Webhook request failed with status ${response.status}: ${errorBody}`);
  }
};
