import { GoogleGenAI, Type } from '@google/genai';
import type { Lead, Source } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We define the schema to inject into the prompt text.
const leadSchema = {
  type: Type.OBJECT,
  properties: {
    'Generated Date': { type: Type.STRING, description: "The date of generation in YYYY-MM-DD format." },
    'Search City': { type: Type.STRING, description: "The city provided in the search query." },
    'Search Country': { type: Type.STRING, description: "The country provided in the search query." },
    'Lead Number': { type: Type.INTEGER, description: "A unique sequential number for the lead in this batch, starting from 1." },
    'Company Name': { type: Type.STRING },
    'Category': { type: Type.STRING },
    'Description': { type: Type.STRING },
    'Address': { type: Type.STRING },
    'City': { type: Type.STRING },
    'Country': { type: Type.STRING },
    'Phone': { type: Type.STRING },
    'Email': { type: Type.STRING },
    'Website': { type: Type.STRING },
    'LinkedIn': { type: Type.STRING },
    'Facebook': { type: Type.STRING },
    'Instagram': { type: Type.STRING },
    'Rating': { type: Type.NUMBER, description: "The average star rating from Google Maps, or 0 if not available." },
    'Review Count': { type: Type.INTEGER, description: "The total number of reviews from Google Maps, or 0 if not available." },
    'Business Hours': { type: Type.STRING, description: "The business's opening hours." },
    'Quality Score': { type: Type.INTEGER, description: "An AI-generated score from 1-100 based on data completeness." },
    'Quality Reasoning': { type: Type.STRING, description: "A brief AI-generated explanation for the quality score." },
    'Status': { type: Type.STRING, description: "The status of the lead, should be 'New'." },
    'Contacted': { type: Type.BOOLEAN, description: "Whether the lead has been contacted, should be false." },
    'Notes': { type: Type.STRING, description: "Any notes, should be an empty string." },
  },
  required: [
    'Generated Date', 'Search City', 'Search Country', 'Lead Number', 'Company Name', 'Category', 'Description', 
    'Address', 'City', 'Country', 'Phone', 'Email', 'Website', 'Quality Score', 'Quality Reasoning', 'Status', 'Contacted'
  ],
};

export const scrapeLeads = async (businessType: string, city: string, country: string, batchSize: number = 50): Promise<{ leads: Lead[], sources: Source[] }> => {
  // Clamp batch size to 50 to avoid output token limits which cause invalid JSON
  const safeBatchSize = Math.min(batchSize, 50);
  const today = new Date().toISOString().split('T')[0];

  const prompt = `
    Act as an expert AI lead generation assistant. Your task is to find commercial business leads using Google Maps data.
    Find ${safeBatchSize} distinct "${businessType}" located in "${city}, ${country}".
    
    Focus on Google Business Profiles (Maps) to ensure location accuracy, accurate Ratings, and Review Counts.

    For each business, extract:
    Company Name, Category, Description, Address, City, Country, Phone, Email, Website, LinkedIn, Facebook, Instagram, Rating, Review Count, and Business Hours.
    
    Based on the information you find, you MUST generate a 'Quality Score' from 1-100. High scores (80+) require a Website, Phone Number, and a high Rating/Review Count.
    
    IMPORTANT: 
    - Return ONLY a valid JSON array. 
    - Do NOT use Markdown code blocks (no \`\`\`json).
    - Do NOT include any introductory or concluding text.
    - Ensure the JSON is valid and strictly adheres to the schema below.

    Schema:
    ${JSON.stringify(leadSchema, null, 2)}

    Static fields to fill:
    - 'Generated Date': "${today}"
    - 'Search City': "${city}"
    - 'Search Country': "${country}"
    - 'Status': "New"
    - 'Contacted': false
    - 'Notes': ""
    
    Constraints:
    - Keep 'Description' concise (max 15 words) to save space.
    - 'Lead Number' must start at 1 and increment.
    - Use 0 for missing numeric values.
    - Use "" (empty string) for missing string values.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" }
        ]
      },
    });

    let jsonText = response.text;

    if (!jsonText) {
      console.warn("Gemini returned empty text. This might be due to safety filters or no results found by the tool.");
      return { leads: [], sources: [] };
    }
    
    // Cleaning: Remove any potential markdown wrapping manually
    jsonText = jsonText.replace(/```json/gi, '').replace(/```/g, '').trim();

    // Extract JSON Array
    const start = jsonText.indexOf('[');
    const end = jsonText.lastIndexOf(']');
    
    if (start !== -1 && end !== -1 && end > start) {
        jsonText = jsonText.substring(start, end + 1);
    } else {
        console.warn("Could not find valid JSON array brackets. Raw response start:", jsonText.substring(0, 100));
        // We return empty here to avoid crashing the app, allowing the user to try again or try different keywords
        return { leads: [], sources: [] };
    }

    let leads: Lead[];
    try {
      leads = JSON.parse(jsonText);
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError);
      console.log("Malformed JSON Text:", jsonText);
      throw new Error("Failed to parse the generated content as JSON. Please try reducing the batch size or refining the search terms.");
    }

    // Extract sources from grounding metadata
    const sources: Source[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
        chunks.forEach(chunk => {
            if (chunk.web?.uri) {
                 sources.push({
                    title: chunk.web.title || 'Web Source',
                    uri: chunk.web.uri
                });
            }
            // @ts-ignore - Dynamic map properties
            if (chunk.maps?.uri) {
                 sources.push({
                    // @ts-ignore
                    title: chunk.maps.title || 'Google Maps',
                    // @ts-ignore
                    uri: chunk.maps.uri
                });
            }
        });
    }

    return { leads, sources };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw error; 
  }
};
