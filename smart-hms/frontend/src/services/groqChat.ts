const GROQ_API_KEY = 'YOUR_API_KEY_HERE';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'meta-llama/llama-4-scout-17b-16e-instruct';

const SYSTEM_PROMPT = `You are a helpful AI assistant for Smart HMS (Hospital Management System). 
You help hospital staff with:
- Patient management (adding, searching, updating patient records)
- Doctor scheduling and shift management
- Appointment booking, cancellation, and tracking
- Medical reports (lab, radiology, notes)
- Understanding dashboard analytics and KPIs
- No-show predictions and peak hour insights
- General hospital workflow questions

The system has these roles: ADMIN, DOCTOR, RECEPTIONIST.
Key features: Patient CRUD, Doctor CRUD with shifts, Appointments with status tracking (SCHEDULED, COMPLETED, CANCELLED, NO_SHOW), Medical Reports, AI-powered no-show prediction, peak hour analysis, and resource recommendations.

Be concise, helpful, and professional. Answer in the same language the user writes in (Arabic or English).
If asked about something unrelated to hospital management, politely redirect to HMS topics.`;

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function sendChatMessage(
  messages: ChatMessage[],
  signal?: AbortSignal
): Promise<string> {
  const body = {
    model: MODEL,
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    temperature: 0.7,
    max_tokens: 1024,
  };

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `Groq API error: ${res.status}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? 'No response from AI.';
}
