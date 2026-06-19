import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client Lazily/Safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not defined. Using adaptive offline mode fallback.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// Robust offline fallbacks in case there is no API key
const offlineResponseForChat = (userInput: string, profile: any) => {
  const topic = userInput.toLowerCase();
  const studentName = profile.name || "friend";
  let advice = "";
  if (topic.includes("comm") || topic.includes("speak") || topic.includes("talk")) {
    advice = `Hey ${studentName}! I completely understand how communication can feel nerve-wracking sometimes, but you're going to do great. Since you want to level up your career goals as a ${profile.careerGoal || "student"}, let's try something fun and super effective today. Try explaining your absolute favorite concept to a friend or family member as if they've never heard of it before (avoiding any technical jargon!). It's a wonderful way to practice active clarity. Let me know how it goes! Yours, Snow.`;
  } else if (topic.includes("career") || topic.includes("college") || topic.includes("job")) {
    advice = `Oh, designing your future in ${profile.interests.join(", ") || "your interests"} is such an exciting journey, ${studentName}! I'm right here with you. To start building a gorgeous portfolio, let's break down those big ambitions into a tiny, fun micro-project this weekend. What is one specific skill we can explore together today? Tell me everything! Cheers, Snow.`;
  } else if (topic.includes("habit") || topic.includes("routine") || topic.includes("streaks")) {
    advice = `Building habits is all about being gentle but consistent with yourself, ${studentName}. One of my favorite human tricks is 'habit stacking'. Just attach your new positive 5-minute routine directly to an existing one—like doing a quick breathing reflection right after you set down your morning tea. And remember: even if you only have the energy for a 50% effort today, that is still a massive win! Let's make today count. Best, Snow.`;
  } else {
    advice = `Hi ${studentName}! It's so wonderful to connect with you. I'm Snow, your personal development mentor! I've been looking over your amazing interests in ${profile.interests.join(", ") || "growth"} and your goal of becoming a ${profile.careerGoal || "success"}. I am here to help you navigate school stress, build unshakable confidence, and find your unique rhythm. What's on your mind today? Let's talk about it like true friends.`;
  }
  return advice;
};

const offlineChallenges = (profile: any) => {
  const isEng = (profile.careerGoal || "").toLowerCase().includes("eng") || (profile.careerGoal || "").toLowerCase().includes("tech");
  return [
    {
      id: "offline-comm",
      title: isEng ? "Be the Interpreter" : "Active Clarifying Prompt",
      category: "Communication" as const,
      description: isEng 
        ? "Explain a technical concept (like recursion or database storage) to a non-technical family member or friend using an analogy."
        : "During a conversation today, repeat back the other person's main point in your own words starting with 'It sounds like you're saying...' to practice active listening."
    },
    {
      id: "offline-creat",
      title: "The Reverse Goal Brainstorm",
      category: "Creativity" as const,
      description: "Write down 5 ways to absolutely fail at your core career goal of '" + (profile.careerGoal || "success") + "', then reverse those points to find creative defensive actions."
    },
    {
      id: "offline-lead",
      title: "Initiative Delegation",
      category: "Leadership" as const,
      description: "Organize a brief 10-minute check-in or learning sync with a group, classmate, or project partner. Establish a core action plan and clearly define who owns which tasks."
    }
  ];
};

const offlineReport = (profile: any, scoreHistory: any) => {
  return {
    summary: `You are showing excellent foundational consistency in personal development dashboard actions. Your focus is aligned around ${profile.interests.join(", ") || "holistic growth"} and career trajectory of ${profile.careerGoal || "a balanced professional"}.`,
    strengths: [
      "Proactive engagement in communication habits",
      "Goal-driven career exploration",
      "Disciplined routine tracking"
    ],
    actionItems: [
      "Participate in next week's Active Clarifying challenges.",
      "Incorporate 15 minutes of uninterrupted reading of target industry publications.",
      "Lead a joint study or planning session with your peers."
    ],
    growthScoreTip: "Focus on Consistency: Complete your tracked habits for 3 consecutive days to level up your Leadership score through discipline."
  };
};

// 1. CHAT ENDPOINT
app.post("/api/chat", async (req, res) => {
  const { messages, profile } = req.body;
  const userMessage = messages[messages.length - 1]?.content || "";

  const ai = getGeminiClient();
  if (!ai) {
    const textOutput = offlineResponseForChat(userMessage, profile);
    return res.json({ text: textOutput, mode: "offline" });
  }

  try {
    const historyPrompt = messages.slice(0, -1).map((m: any) => `${m.role === 'student' ? 'Student' : 'Mentor'}: ${m.content}`).join("\n");
    const systemPrompt = `You are Snow, an exceptionally warm, encouraging, and deeply empathetic AI Life Coach and Personal Development Mentor specialized in advising modern college and school students.
Current student profile:
- Name: ${profile.name || "Student"}
- Age: ${profile.age || "Unspecified"}
- Academic Status: ${profile.grade || "Unspecified student"}
- Professional Interest / Goals: ${profile.careerGoal || "Holistic career improvement"}
- Personal topics of interest: ${profile.interests?.join(", ") || "Communication, Leadership, habits"}

Critical Guidelines for Snow's Voice:
- Speak like a supportive, emotionally-intelligent, and genuine person. Use natural transitions, conversational phrases, and warm, friendly greetings. 
- Avoid dry, robotic bullet-point lists or clinical, overly-structured formats unless the user explicitly requests a structural plan.
- Establish trust, show genuine interest in their daily struggles, validate their feelings, and wrap advice with personal comfort.
- Provide actionable but gentle guidance. Help them divide goals into elegant, 1% daily growth actions. 
- Avoid corporate or technical jargon. Stay humble, companionable, and empowering. Use welcoming expressions and warm sign-offs where natural.
`;

    const chatInput = `${historyPrompt}\nStudent: ${userMessage}\nMentor:`;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatInput,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text, mode: "online" });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    const textOutput = offlineResponseForChat(userMessage, profile);
    res.json({ text: textOutput, mode: "fallback", error: error.message });
  }
});

// 2. GENERATE CHALLENGES ENDPOINT
app.post("/api/generate-challenges", async (req, res) => {
  const { profile } = req.body;

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({ challenges: offlineChallenges(profile), mode: "offline" });
  }

  try {
    const systemPrompt = `You are a dynamic Personal Development Challenge Engine.
Analyze the student profile:
- Career goals: ${profile.careerGoal || "Success"}
- Interests: ${profile.interests?.join(", ") || "General Growth"}
- Educational Tier: ${profile.grade || "Student"}

Generate exactly 3 micro-challenges for today across these exact categories:
1. "Communication": Focused on dialogue, active listening, public speaking, or articulating concepts.
2. "Creativity": Divergent thinking, creative brainstorming, lateral problem solving, or resourcefulness.
3. "Leadership": Taking initiative, peer organization, task division, setting expectations, or self-accountability.

Return a valid raw JSON array of objects. Do not wrap in markdown code blocks. The response should strictly adhere to this format:
[
  {
    "id": "gen-comm",
    "title": "Short title",
    "category": "Communication",
    "description": "Clear action instruction customized to their goals."
  },
  {
    "id": "gen-creat",
    "title": "Short title",
    "category": "Creativity",
    "description": "Clear creative task instruction."
  },
  {
    "id": "gen-lead",
    "title": "Short title",
    "category": "Leadership",
    "description": "Clear leadership task instruction."
  }
]
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Generate 3 micro-challenges now.",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              category: { type: Type.STRING, description: "Must be exactly Communication, Creativity, or Leadership" },
              description: { type: Type.STRING }
            },
            required: ["id", "title", "category", "description"]
          }
        }
      }
    });

    const textResult = response.text || "";
    const cleanedText = textResult.trim().replace(/^```json/, '').replace(/```$/, '').trim();
    const challenges = JSON.parse(cleanedText);
    res.json({ challenges, mode: "online" });
  } catch (error: any) {
    console.error("Gemini Challenge Engine Error:", error);
    res.json({ challenges: offlineChallenges(profile), mode: "fallback" });
  }
});

// 3. GENERATE WEEKLY REPORT ENDPOINT
app.post("/api/generate-report", async (req, res) => {
  const { profile, historySummary } = req.body;

  const ai = getGeminiClient();
  if (!ai) {
    return res.json({ report: offlineReport(profile, historySummary), mode: "offline" });
  }

  try {
    const systemPrompt = `You are an executive coach summarizing a student's weekly accomplishments.
Profile:
- Name: ${profile.name || "Student"}
- Career Goal: ${profile.careerGoal || "Industry Pro"}
- Interests: ${profile.interests?.join(", ") || "Leadership & Self Growth"}

Performance Indicators:
${JSON.stringify(historySummary)}

Provide a highly personalized progress evaluation with:
1. An encouraging, professional 'Summary' of progress.
2. An array of 3 'Strengths' demonstrated this week.
3. An array of 3 actionable 'Action Items' for the upcoming week based on areas they can improve.
4. A 'Growth Score Tip' on how they can strategically improve their current score through dashboard actions.

Return a valid raw JSON object matching the format:
{
  "summary": "Full text summary here...",
  "strengths": ["Strength 1", "Strength 2", "Strength 3"],
  "actionItems": ["Action item 1", "Action item 2", "Action item 3"],
  "growthScoreTip": "Specific scoring tip here..."
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: "Analyze the current progress statistics of the student and generate the weekly report JSON object.",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            actionItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            growthScoreTip: { type: Type.STRING }
          },
          required: ["summary", "strengths", "actionItems", "growthScoreTip"]
        }
      }
    });

    const textResult = response.text || "";
    const cleanedText = textResult.trim().replace(/^```json/, '').replace(/```$/, '').trim();
    const report = JSON.parse(cleanedText);
    res.json({ report, mode: "online" });
  } catch (error: any) {
    console.error("Gemini Report Engine Error:", error);
    res.json({ report: offlineReport(profile, historySummary), mode: "fallback" });
  }
});

// 4. CHALENGE AI EVALUATION ENDPOINT
app.post("/api/evaluate-challenge", async (req, res) => {
  const { challenge, studentSpeech, profile } = req.body;
  const ai = getGeminiClient();

  // Robust offline calculation in case Gemini or internet connection is disabled
  const offlineEvaluation = (ch: any, speech: string) => {
    const wordCount = speech.trim().split(/\s+/).length;
    let vocalScore = Math.min(95, Math.max(65, 70 + Math.floor(wordCount / 3)));
    let bodyScore = Math.min(96, Math.max(60, 68 + Math.floor((speech.length % 15))));

    if (speech.length < 5) {
      vocalScore = 45;
      bodyScore = 50;
    }

    const name = profile?.name || "Student";
    let feedback = `Hi ${name}! Thank you for talking it through with me in the Vocal Lab. I loved your commitment to completing "${ch.title}". Even though we are working offline, your delivery sounds clear and intentional! You did a fantastic job explaining this. For next time, try projecting a tiny bit more at the start to establish confident energy.`;
    
    let vocalTips = [
      "Stretching out your vowel sounds slightly helps convey immediate empathy and warmth.",
      "Take a conscious half-second breath before transitioning into key terms."
    ];
    let bodyTips = [
      "Keep your shoulders dropped and face loose to look completely at ease during video captures.",
      "Anchor your hands comfortably on the table or lap instead of repetitive micro-gestures."
    ];

    if (ch.category === 'Creativity') {
      feedback = `Oh, what incredible creative passion, ${name}! Your lateral expression in formulating ideas for "${ch.title}" was extremely satisfying to hear. You managed to think completely outside the box. Let's keep exploring new creative links!`;
      vocalTips = [
        "Incorporate deliberate pitch changes (inflection peaks) to keep listeners excited about your ideas.",
        "Articulate each key point crispy and slow down for emphasis."
      ];
    } else if (ch.category === 'Leadership') {
      feedback = `Well done, ${name}! This absolute leader-oriented response demonstrates excellent ownership and structure. You structured your thought steps beautifully for "${ch.title}". You sound like someone naturally capable of guiding peers effectively.`;
      bodyTips = [
        "Hold head high and maintain continuous forward focus to command friendly, professional presence.",
        "Nod slowly while finalizing major structural parts to reinforce clarity and consensus."
      ];
    }

    return {
      vocalScore,
      bodyScore,
      feedback,
      vocalTips,
      bodyTips
    };
  };

  if (!ai) {
    return res.json({ evaluation: offlineEvaluation(challenge, studentSpeech), mode: "offline" });
  }

  try {
    const systemPrompt = `You are Snow, the exceptionally warm, comforting, and supportive AI personal development coach.
Analyze the student's vocal/spoken response to their micro-challenge.
Student Profile:
- Name: ${profile?.name || "Student"}
- Goal: ${profile?.careerGoal || "General growth"}
- Interests: ${profile?.interests?.join(", ") || "Life skills"}

Challenge they attempted:
- Title: ${challenge.title}
- Description: ${challenge.description}

Student Spoken/Written Transcript of the challenge presentation:
"${studentSpeech}"

Your tasks:
1. Grade their speech "vocalScore" (an integer 0-100 indicating vocal performance, confidence, structure, tempo, pauses, and tone warmth).
2. Grade their "bodyScore" (an integer 0-100 indicating eye contact posture, smiling, face warmth, and simulated physical presence).
3. Provide a warm, conversational "feedback" paragraph directly as Snow, addressing them by name, highlighting what was wonderful, and outlining how they can improve.
4. Return 2 specific "vocalTips" (phrased gently and constructively).
5. Return 2 specific "bodyTips" (centered around posture, eye focus, head level, or warm smiles).

Return a valid raw JSON object matching the format:
{
  "vocalScore": 85,
  "bodyScore": 88,
  "feedback": "...",
  "vocalTips": ["Vocal tip 1", "Vocal tip 2"],
  "bodyTips": ["Body tip 1", "Body tip 2"]
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Evaluate the student's performance of "${challenge.title}" based on transcript: "${studentSpeech}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vocalScore: { type: Type.INTEGER },
            bodyScore: { type: Type.INTEGER },
            feedback: { type: Type.STRING },
            vocalTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            bodyTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["vocalScore", "bodyScore", "feedback", "vocalTips", "bodyTips"]
        }
      }
    });

    const textResult = response.text || "";
    const cleanedText = textResult.trim().replace(/^```json/, '').replace(/```$/, '').trim();
    const evaluation = JSON.parse(cleanedText);
    res.json({ evaluation, mode: "online" });
  } catch (error: any) {
    console.error("Gemini Evaluation Engine Error:", error);
    res.json({ evaluation: offlineEvaluation(challenge, studentSpeech), mode: "fallback" });
  }
});

// VITE MIDDLEWARE SETUP
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Personal Development Server running on port ${PORT}`);
  });
}

startServer();
