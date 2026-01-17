#!/usr/bin/env node
/**
 * CLI Lead Scraper
 *
 * Usage:
 *   npm run scrape -- --type "plumbers" --city "New York" --country "USA" --batch 50
 *   npm run scrape -- --type "dentists" --city "Los Angeles" --country "USA" --batch 20 --output leads.json
 *   npm run scrape -- --type "lawyers" --city "Chicago" --country "USA" --webhook https://your-webhook.com
 */

import { scrapeLeads } from './services/geminiService';
import { postToWebhook } from './services/webhookService';
import { WEBHOOK_URL } from './constants';
import { Lead } from './types';
import * as fs from 'fs';
import * as path from 'path';

interface CliOptions {
  type: string;
  city: string;
  country: string;
  batch: number;
  output?: string;
  webhook?: string;
  autopost?: boolean;
}

function parseArgs(): CliOptions {
  const args = process.argv.slice(2);
  const options: Partial<CliOptions> = {
    type: 'plumbers',
    city: 'New York',
    country: 'USA',
    batch: 50
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    const nextArg = args[i + 1];

    switch (arg) {
      case '--type':
      case '-t':
        options.type = nextArg;
        i++;
        break;
      case '--city':
      case '-c':
        options.city = nextArg;
        i++;
        break;
      case '--country':
        options.country = nextArg;
        i++;
        break;
      case '--batch':
      case '-b':
        options.batch = parseInt(nextArg, 10);
        i++;
        break;
      case '--output':
      case '-o':
        options.output = nextArg;
        i++;
        break;
      case '--webhook':
      case '-w':
        options.webhook = nextArg;
        i++;
        break;
      case '--autopost':
        options.autopost = true;
        break;
      case '--help':
      case '-h':
        showHelp();
        process.exit(0);
    }
  }

  return options as CliOptions;
}

function showHelp() {
  console.log(`
🔍 Gemini Lead Scraper CLI

Usage:
  npm run scrape -- [options]

Options:
  -t, --type <type>       Business type to search (default: "plumbers")
  -c, --city <city>       City to search in (default: "New York")
  --country <country>     Country to search in (default: "USA")
  -b, --batch <number>    Number of leads to scrape (default: 50, max: 50)
  -o, --output <file>     Save results to JSON file (default: no file output)
  -w, --webhook <url>     Custom webhook URL (default: from constants.ts)
  --autopost              Automatically post all leads to webhook
  -h, --help              Show this help message

Examples:
  npm run scrape -- --type "dentists" --city "Los Angeles" --country "USA"
  npm run scrape -- -t "lawyers" -c "Chicago" -b 20 -o leads.json
  npm run scrape -- -t "restaurants" -c "Miami" --autopost
  npm run scrape -- -t "gyms" -c "Austin" -w https://custom-webhook.com
  `);
}

async function main() {
  const options = parseArgs();

  console.log('🚀 Starting Gemini Lead Scraper...\n');
  console.log('Search Parameters:');
  console.log(`  Business Type: ${options.type}`);
  console.log(`  City: ${options.city}`);
  console.log(`  Country: ${options.country}`);
  console.log(`  Batch Size: ${options.batch}`);
  console.log('');

  try {
    // Scrape leads
    console.log('🔍 Scraping leads with Gemini AI...');
    const result = await scrapeLeads(
      options.type,
      options.city,
      options.country,
      options.batch
    );

    const { leads, sources } = result;

    console.log(`\n✅ Successfully scraped ${leads.length} leads!\n`);

    // Display summary
    displayLeadsSummary(leads);

    // Display sources
    if (sources.length > 0) {
      console.log('\n📚 Grounding Sources:');
      sources.slice(0, 5).forEach((source, index) => {
        console.log(`  ${index + 1}. ${source.title}`);
        console.log(`     ${source.uri}`);
      });
      if (sources.length > 5) {
        console.log(`  ... and ${sources.length - 5} more sources`);
      }
    }

    // Save to file if requested
    if (options.output) {
      const outputPath = path.resolve(options.output);
      fs.writeFileSync(outputPath, JSON.stringify({ leads, sources }, null, 2));
      console.log(`\n💾 Results saved to: ${outputPath}`);
    }

    // Post to webhook if requested
    if (options.autopost) {
      const webhookUrl = options.webhook || WEBHOOK_URL;
      console.log(`\n📤 Posting leads to webhook: ${webhookUrl}`);

      for (let i = 0; i < leads.length; i++) {
        const lead = leads[i];
        try {
          await postToWebhook(lead, webhookUrl);
          console.log(`  ✓ Posted lead ${i + 1}/${leads.length}: ${lead.companyName}`);
        } catch (error) {
          console.error(`  ✗ Failed to post lead ${i + 1}: ${lead.companyName}`, error);
        }
      }
      console.log('\n✅ Finished posting leads to webhook');
    }

    console.log('\n🎉 Done!');
  } catch (error) {
    console.error('\n❌ Error scraping leads:', error);
    process.exit(1);
  }
}

function displayLeadsSummary(leads: Lead[]) {
  console.log('📊 Leads Summary:');
  console.log('─'.repeat(80));

  leads.forEach((lead, index) => {
    const qualityEmoji = lead.qualityScore >= 75 ? '🟢' : lead.qualityScore >= 50 ? '🟡' : '🔴';
    console.log(`\n${index + 1}. ${qualityEmoji} ${lead.companyName}`);
    console.log(`   Quality Score: ${lead.qualityScore}/100`);
    console.log(`   Category: ${lead.category || 'N/A'}`);
    console.log(`   Rating: ${'⭐'.repeat(Math.round(lead.rating || 0))} (${lead.rating?.toFixed(1) || 'N/A'}) - ${lead.reviewCount || 0} reviews`);
    console.log(`   Phone: ${lead.phone || 'N/A'}`);
    console.log(`   Email: ${lead.email || 'N/A'}`);
    console.log(`   Website: ${lead.website || 'N/A'}`);
    console.log(`   Address: ${lead.address || 'N/A'}`);
  });

  console.log('\n' + '─'.repeat(80));

  const avgQuality = leads.reduce((sum, lead) => sum + (lead.qualityScore || 0), 0) / leads.length;
  const avgRating = leads.reduce((sum, lead) => sum + (lead.rating || 0), 0) / leads.length;
  const withEmail = leads.filter(l => l.email).length;
  const withPhone = leads.filter(l => l.phone).length;
  const withWebsite = leads.filter(l => l.website).length;

  console.log(`\nAverage Quality Score: ${avgQuality.toFixed(1)}/100`);
  console.log(`Average Rating: ${avgRating.toFixed(1)}/5.0`);
  console.log(`Leads with Email: ${withEmail}/${leads.length} (${((withEmail/leads.length)*100).toFixed(0)}%)`);
  console.log(`Leads with Phone: ${withPhone}/${leads.length} (${((withPhone/leads.length)*100).toFixed(0)}%)`);
  console.log(`Leads with Website: ${withWebsite}/${leads.length} (${((withWebsite/leads.length)*100).toFixed(0)}%)`);
}

// Run the CLI
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
