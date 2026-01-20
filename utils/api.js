// Groq API integration
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.1-70b-versatile';

// Process text with Groq API
export async function processWithOpenAI(text, settings, apiKey) {
  const prompt = generatePrompt(text, settings);
  
  const response = await fetch(GROQ_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: 'You are a text simplification assistant. Always return HTML-formatted content with appropriate semantic tags (p, h1-h6, ul, ol, li). Never include markdown or backticks.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error?.message || 'Groq API error');
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// Generate prompt based on settings
function generatePrompt(text, settings) {
  const { simplificationLevel = 'MID', readingMode = 'General' } = settings;
  
  let prompt = `Simplify this text for accessibility:\n\n${text}\n\n`;
  
  // Add level instructions
  switch(simplificationLevel) {
    case 'LOW':
      prompt += 'Instructions: Rephrase complex sentences, expand contractions. Keep original structure.';
      break;
    case 'MID':
      prompt += 'Instructions: Simplify vocabulary and restructure paragraphs for clarity.';
      break;
    case 'HIGH':
      prompt += 'Instructions: Convert to elementary reading level. Use bullet points where appropriate.';
      break;
  }
  
  // Add reading mode instructions
  switch(readingMode) {
    case 'Focus/Attention':
      prompt += ' Use short paragraphs, bullet points, and bold key terms with <strong> tags.';
      break;
    case 'Processing':
      prompt += ' Use very short sentences, numbered lists, and remove idioms.';
      break;
    default:
      prompt += ' Provide balanced simplification.';
  }
  
  return prompt + '\n\nReturn only HTML content:';
}

// Check if URL should be processed
export function shouldProcessURL(url) {
  const blockedDomains = [
    'chrome://',
    'chrome-extension://',
    'https://chrome.google.com/webstore'
  ];
  
  return !blockedDomains.some(domain => url.startsWith(domain));
}