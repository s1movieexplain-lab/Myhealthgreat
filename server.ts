/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry headers as per skill requirements
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
} catch (e) {
  console.error("Failed to initialize GoogleGenAI:", e);
}

// 🧘 API: AI Health Suggestion based on user profile and metrics
app.post('/api/gemini/suggest', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY || !ai) {
      return res.status(500).json({
        error: "Gemini API key is missing. Please set GEMINI_API_KEY in Settings > Secrets."
      });
    }

    const { profile, metrics, historySummary } = req.body;

    const systemInstruction = `You are HealthCare Daily Tracker's Premium AI Wellness Advisor. 
Create expert-level, actionable, encouraging, and highly specific physiological and psychological improvements.
Analyze the user's demographic profile (age, gender, height, weight, goals), current metrics (heart rate, SpO2, sleep, water, exercise, mood, stress), and recent score histories.
Structure your recommendation with:
1. Executive Health Quality Score Summary \& Daily Rating (Explain their score status).
2. Deep Dive Into Warning Signs or Victories (e.g., Dehydration, optimal SpO2, elevated stress, low sleep).
3. 3-4 Concrete Actionable Habit Suggestions for Today. Include specific numbers (e.g., "Drink 500ml now", "10-minute deep breathing session").
4. Personalized Grooming \& Personal Care Advice based on their lifestyle.
Keep suggestions warm, highly professional, direct, and formatted in clean markdown. Check for realistic goals (e.g. sleep duration, heart rate thresholds).`;

    const userPrompt = `
=== USER PROFILE ===
Name: ${profile?.name || 'Guest'}
Age: ${profile?.age || 30} years old
Gender: ${profile?.gender || 'Not specified'}
Height: ${profile?.height || 175} cm
Weight: ${profile?.weight || 70} kg
Goals: ${profile?.healthGoals?.join(', ') || 'General Wellness'}

=== TODAY'S CURRENT METRICS ===
Heart Rate (BPM): ${metrics?.heartRate || 'Not entered'} (Normal: 60-100)
Blood Oxygen (SpO2 %): ${metrics?.spo2 || 'Not entered'}% (Normal: 95-100)
Weight: ${metrics?.weight || 'Not entered'} kg
Water Intake: ${metrics?.waterIntake || 0} ml (Goal: ${metrics?.waterGoal || 2000} ml)
Sleep Hours: ${metrics?.sleepHours || 0} hours (Goal: ${metrics?.sleepGoal || 8} hours)
Daily Exercise Duration: ${metrics?.exerciseDuration || 0} mins (Goal: ${metrics?.exerciseGoal || 30} mins)
Stress Level (1-10): ${metrics?.stressLevel || 'Not entered'}
Mood Status: ${metrics?.mood || 'Not entered'}

=== RECENT SCORES & TREND ===
${historySummary || 'No historic records entered yet today.'}
`;

    // Modern SDK generateContent call as per gemini-api skill instructions
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    if (!response.text) {
      throw new Error("Empty response received from Gemini.");
    }

    res.json({ suggestion: response.text });
  } catch (error: any) {
    console.error('Gemini Suggest Error:', error);
    res.status(500).json({ error: error.message || 'An error occurred while generating suggestions.' });
  }
});

// 🔒 API: Google OAuth Flow Endpoints
app.get('/api/auth/google/url', (req, res) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.CLIENT_ID;
  if (!googleClientId) {
    return res.json({ simulated: true });
  }

  // Get origin from client-reported value or request header to support different domains
  const origin = (req.query.origin as string) || `${req.protocol}://${req.get('host')}`;
  const redirectUri = `${origin}/auth/callback`;

  const params = new URLSearchParams({
    client_id: googleClientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state: origin, // Pass target origin so callback can reconstruct redirect uri
    access_type: 'offline',
    prompt: 'select_account'
  });

  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  res.json({ url: authUrl });
});

app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const { code, state } = req.query;
  if (!code) {
    return res.status(400).send('Authentication code is missing');
  }

  const googleClientId = process.env.GOOGLE_CLIENT_ID || process.env.CLIENT_ID;
  const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || process.env.CLIENT_SECRET;

  if (!googleClientId || !googleClientSecret) {
    return res.status(500).send('Google OAuth credentials are not configured on the server. Please define CLIENT_ID and CLIENT_SECRET.');
  }

  const origin = (state as string) || `${req.protocol}://${req.get('host')}`;
  const redirectUri = `${origin}/auth/callback`;

  try {
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code: code as string,
        client_id: googleClientId,
        client_secret: googleClientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }).toString()
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Google token exchange failed:', errorText);
      throw new Error(`Token exchange failed with status: ${tokenResponse.status}`);
    }

    const tokens = await tokenResponse.json() as { access_token: string };

    const userinfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });

    if (!userinfoResponse.ok) {
      throw new Error(`Failed to fetch userprofile: ${userinfoResponse.status}`);
    }

    const profileData = await userinfoResponse.json() as { email: string, name?: string, given_name?: string, picture?: string };

    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Authentication Successful</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background-color: #f0f2ed; color: #2d3a2e; }
            .card { background: white; padding: 30px; border-radius: 24px; box-shadow: 0 4px 20px rgba(0,0,0,0.05); border: 1px solid #e2e8df; text-align: center; max-width: 400px; }
            .spinner { border: 4px solid #f0f2ed; border-top: 4px solid #7ba67e; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 20px; }
            @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
            h2 { margin: 0 0 10px; font-weight: 700; color: #2d3a2e; }
            p { margin: 0; color: #6d8263; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="spinner"></div>
            <h2>Connecting Account...</h2>
            <p>Delivering secure credentials to HealthCare Daily Tracker application. This window will close automatically.</p>
          </div>
          <script>
            try {
              const userData = {
                email: ${JSON.stringify(profileData.email)},
                name: ${JSON.stringify(profileData.name || profileData.given_name || 'Google User')},
                picture: ${JSON.stringify(profileData.picture || '')},
                isGuest: false
              };
              
              if (window.opener) {
                window.opener.postMessage({ 
                  type: 'OAUTH_AUTH_SUCCESS', 
                  user: userData 
                }, '*');
                window.close();
              } else {
                console.error("No opener window found to deliver authentication details");
                window.location.href = '/';
              }
            } catch (err) {
              console.error("Error sending user details to opener:", err);
              document.querySelector('h2').innerText = "Connection Failed";
              document.querySelector('p').innerText = err.message || "An unexpected error occurred.";
            }
          </script>
        </body>
      </html>
    `);
  } catch (err: any) {
    console.error('OAuth Callback Error:', err);
    res.status(500).send(`Authentication failed: ${err.message || err}`);
  }
});

// Serve static assets in development or build
if (process.env.NODE_ENV !== 'production') {
  // Imported dynamically to avoid build-time requirement of Vite in runtime server bundle
  import('vite').then(({ createServer: createViteServer }) => {
    createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    }).then((vite) => {
      app.use(vite.middlewares);
    });
  });
} else {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Listen to host 0.0.0.0 and port 3000 as required
app.listen(PORT, '0.0.0.0', () => {
  console.log(`[HealthCare Daily Tracker Server] listening on http://localhost:${PORT}`);
});
