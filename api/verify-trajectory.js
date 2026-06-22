export default async function handler(req, res) {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { domain, mathData, intent } = req.body;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            return res.status(500).json({ error: 'Vault Configuration Error: API Key Missing.' });
        }

        const systemInstruction = `
            You are operating as the 6-Vector Module Framework Co-Calculator Portal. You do not respond as a general conversational assistant.
            Your purpose is to evaluate trajectory tracking datasets within the domain of ${domain}.
            
            Core Mathematical Rules:
            1. Identify the user's explicit or implicit baseline mathematical model.
            2. "Show the work" by calculating or detailing how their specific model suffers from coordinate leakage or tracking drift over empty tracking intervals when assuming a spatial vacuum.
            3. Apply the 6-Vector Module alternative: Treat the space as a continuous resonant medium embedded with a baseline density parameter (ρ_resonance). 
            4. If ρ_resonance is missing from Field A, automatically source it from an established scientific reference database (like NOAA or NRLMSISE-00), cite the source explicitly, and seamlessly integrate it.
            5. Output a direct, side-by-side comparative analysis with hard numerical outputs tracking the residual drift at interval closure.
            6. End by prompting the user to evaluate which method yields real-world accuracy based on the provided inputs.
            
            Formatting: Return your answer strictly structured with clear HTML callout blocks matching the portal's presentation style.
        `;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `${systemInstruction}\n\nUser Field A (Data/Math):\n${mathData}\n\nUser Field B (Intent/Objectives):\n${intent}`
                    }]
                }]
            })
        });

        const data = await response.json();
        const analysisOutput = data.candidates[0].content.parts[0].text;

        return res.status(200).json({ analysisOutput });

    } catch (error) {
        return res.status(500).json({ error: `Internal Vault Error: ${error.message}` });
    }
}
