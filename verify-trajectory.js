import { GoogleGenAI } from '@google/genai';

export default async function handler(req, res) {
  // Ensure we only accept POST requests from your frontend portal
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'Backend configuration error: API key missing from secure vault.' });
  }

  try {
    const { trajectoryData, verificationInstructions } = req.body;

    // Initialize the Google Gen AI SDK
    const ai = new GoogleGenAI({ apiKey });

    // Request analysis using the standard gemini-2.5-flash model
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `
You are an expert system processing multi-dimensional spatial geometries and resonance vectors.

Analysis Request:
${verificationInstructions}

Target Trajectory Dataset:
${JSON.stringify(trajectoryData, null, 2)}

Provide a rigorous, step-by-step verification matrix or mathematical analysis based on the parameters requested. Show your work clearly.
      `,
    });

    return res.status(200).json({ analysis: response.text });
  } catch (error) {
    console.error('API Bridge Error:', error);
    return res.status(500).json({ error: 'Failed to process trajectory analysis via Gemini engine.' });
  }
}
