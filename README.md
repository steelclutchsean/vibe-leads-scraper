# 🔍 Gemini Lead Scraper

An intelligent lead scraping tool powered by Google's Gemini AI with Google Maps integration. Search for business leads, extract structured contact information, and export to webhooks or JSON files.

## ✨ Features

- **AI-Powered Search**: Uses Gemini 2.5 Flash with Google Maps grounding to find real businesses
- **Rich Data Extraction**: Captures 27+ fields including contact info, ratings, business hours, and more
- **Quality Scoring**: Each lead gets an AI-generated quality score (1-100) with reasoning
- **Dual Interface**:
  - 🖥️ Web UI for interactive searching and manual posting
  - ⌨️ CLI for automation and batch processing
- **Webhook Integration**: Auto-post leads to N8N or custom webhooks
- **Export Options**: Save results to JSON files
- **Smart Sorting**: Sort leads by quality score, rating, or review count

## 📋 Prerequisites

- **Node.js** (v18 or higher recommended)
- **Gemini API Key** - Get yours at [Google AI Studio](https://aistudio.google.com/app/apikey)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure API Key

Edit `.env.local` and add your Gemini API key:

```bash
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Run the Application

**Web UI (Interactive):**
```bash
npm run dev
```
Then open [http://localhost:3000](http://localhost:3000) in your browser.

**CLI (Command Line):**
```bash
npm run scrape -- --type "plumbers" --city "New York" --country "USA" --batch 50
```

## 💻 CLI Usage

### Basic Commands

```bash
# Scrape plumbers in New York (default)
npm run scrape

# Search for dentists in Los Angeles
npm run scrape -- --type "dentists" --city "Los Angeles" --country "USA"

# Scrape 20 lawyers and save to file
npm run scrape -- -t "lawyers" -c "Chicago" -b 20 -o leads.json

# Auto-post results to webhook
npm run scrape -- -t "restaurants" -c "Miami" --autopost

# Use custom webhook URL
npm run scrape -- -t "gyms" -c "Austin" -w https://your-webhook.com
```

### CLI Options

| Option | Alias | Description | Default |
|--------|-------|-------------|---------|
| `--type` | `-t` | Business type to search | `plumbers` |
| `--city` | `-c` | City to search in | `New York` |
| `--country` | | Country to search in | `USA` |
| `--batch` | `-b` | Number of leads (max 50) | `50` |
| `--output` | `-o` | Save to JSON file | (no file) |
| `--webhook` | `-w` | Custom webhook URL | (from config) |
| `--autopost` | | Auto-post to webhook | `false` |
| `--help` | `-h` | Show help message | - |

## 🌐 Web UI Features

1. **Search Form**: Enter business type, city, country, and batch size
2. **Results Display**: View leads with quality scores, ratings, and contact info
3. **Sorting Options**: Sort by quality score, star rating, or review count
4. **Individual Posting**: Post leads to webhook one at a time with status tracking
5. **Expandable Details**: Click "Show Details" to see full lead information
6. **Source Attribution**: View grounding sources from Google Maps and web search

## 📊 Lead Data Structure

Each lead includes:

### Business Information
- Company Name
- Category
- Description
- Address (full, city, country)

### Contact Details
- Phone Number
- Email Address
- Website URL
- Social Media (LinkedIn, Facebook, Instagram)

### Ratings & Reviews
- Star Rating (0-5)
- Review Count
- Business Hours

### Quality Metrics
- Quality Score (1-100)
- Quality Reasoning (AI explanation)
- Generated Date
- Lead Number & Status

## 🔗 Webhook Integration

The default webhook is configured in `constants.ts`:
```typescript
export const WEBHOOK_URL = 'https://steelclutch.app.n8n.cloud/webhook/commercial-leads';
```

To use a custom webhook:
- **Web UI**: Leads are posted to the default webhook
- **CLI**: Use `--webhook` flag to specify custom URL

Leads are sent as JSON POST requests with the full lead object.

## 📁 Project Structure

```
vibe-leads-scraper/
├── components/          # React components for web UI
│   ├── Header.tsx
│   ├── SearchForm.tsx
│   ├── LeadList.tsx
│   └── LeadCard.tsx
├── services/           # Core scraping logic
│   ├── geminiService.ts   # Gemini AI integration
│   └── webhookService.ts  # Webhook posting
├── App.tsx             # Main web application
├── cli.ts              # Command-line interface
├── types.ts            # TypeScript type definitions
├── constants.ts        # Configuration constants
└── .env.local         # API key configuration
```

## 🛠️ Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📝 Example Output

```
🚀 Starting Gemini Lead Scraper...

Search Parameters:
  Business Type: dentists
  City: Los Angeles
  Country: USA
  Batch Size: 20

🔍 Scraping leads with Gemini AI...

✅ Successfully scraped 20 leads!

📊 Leads Summary:
────────────────────────────────────────────────────────────────────────────────

1. 🟢 Smile Dental Care
   Quality Score: 85/100
   Category: Dental Clinic
   Rating: ⭐⭐⭐⭐⭐ (4.8) - 342 reviews
   Phone: (310) 555-0123
   Email: info@smiledentalcare.com
   Website: https://smiledentalcare.com
   Address: 123 Main St, Los Angeles, CA 90012

...

Average Quality Score: 78.5/100
Average Rating: 4.6/5.0
Leads with Email: 15/20 (75%)
Leads with Phone: 20/20 (100%)
Leads with Website: 18/20 (90%)

🎉 Done!
```

## 🔐 Security Notes

- Never commit your `.env.local` file with real API keys
- The `.gitignore` is configured to exclude environment files
- API key is only used server-side (in CLI) or client-side (in web UI) - be aware of the security implications

## 📚 Resources

- [View in AI Studio](https://ai.studio/apps/drive/1_7ZF42AwWoJUXdoboLjDRGVGKUei6YO8)
- [Get Gemini API Key](https://aistudio.google.com/app/apikey)
- [Gemini API Documentation](https://ai.google.dev/docs)
- [Google Maps Platform](https://developers.google.com/maps)

## 📄 License

This project was created with Google AI Studio.

---

**Happy Lead Scraping! 🎯**
