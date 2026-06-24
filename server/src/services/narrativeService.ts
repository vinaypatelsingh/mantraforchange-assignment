import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.join(__dirname, '../../.env') });

export interface NarrativeInput {
  month: string;
  attendancePercentage: number;
  participationPercentage: number;
  evidencePercentage: number;
  utilizationPercentage: number;
  milestonesCompleted: number;
  risks: string[];
}

export interface NarrativeOutput {
  report: string;
  source: 'ai' | 'template';
  sourceFacts: Record<string, string | number>;
}

/**
 * Template-based fallback narrative — always works, no external dependencies.
 */
export function generateTemplateNarrative(input: NarrativeInput): NarrativeOutput {
  const riskSummary =
    input.risks.length > 0
      ? ` Key risks identified include: ${input.risks.slice(0, 3).join('; ')}.`
      : '';

  const milestoneLine =
    input.milestonesCompleted === 1
      ? 'One milestone was completed'
      : `${input.milestonesCompleted} milestones were completed`;

  const report =
    `During ${input.month}, the program demonstrated measurable progress across key performance indicators. ` +
    `School participation reached ${input.participationPercentage}%, reflecting active engagement from partner schools. ` +
    `Student attendance was recorded at ${input.attendancePercentage}%, indicating sustained learner presence. ` +
    `Evidence submission stood at ${input.evidencePercentage}%, demonstrating documentation compliance by field teams. ` +
    `Grant utilization reached ${input.utilizationPercentage}% of the allocated budget. ` +
    `${milestoneLine} during the reporting period.` +
    riskSummary +
    ` Program leadership is advised to prioritize follow-up on identified gaps to maintain trajectory toward program goals.`;

  return {
    report,
    source: 'template',
    sourceFacts: buildSourceFacts(input),
  };
}

/**
 * AI-powered narrative using Gemini API.
 * Falls back to template if API key is missing or request fails.
 */
export async function generateAINarrative(input: NarrativeInput): Promise<NarrativeOutput> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return generateTemplateNarrative(input);
  }

  try {
    const { GoogleGenerativeAI } = await import('@google/generative-ai');
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const prompt = buildPrompt(input);
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    return {
      report: text.trim(),
      source: 'ai',
      sourceFacts: buildSourceFacts(input),
    };
  } catch (error) {
    console.warn('AI narrative generation failed, falling back to template:', error);
    return generateTemplateNarrative(input);
  }
}

function buildPrompt(input: NarrativeInput): string {
  return `You are a professional grant reporting writer for an education nonprofit.

Generate a concise, professional grant reporting summary paragraph (150-200 words) for the following verified program metrics.

IMPORTANT RULES:
- Use ONLY the facts provided below. Do NOT invent outcomes, locations, or achievements.
- Write in formal, third-person reporting language.
- Do not use bullet points. Write in flowing paragraphs.
- Ground every claim in the provided metrics.

VERIFIED FACTS FOR ${input.month}:
- School Participation: ${input.participationPercentage}%
- Student Attendance: ${input.attendancePercentage}%
- Evidence Submission: ${input.evidencePercentage}%
- Grant Utilization: ${input.utilizationPercentage}%
- Milestones Completed: ${input.milestonesCompleted}
- Identified Risks: ${input.risks.length > 0 ? input.risks.join('; ') : 'None reported'}

Generate the grant reporting summary now:`;
}

function buildSourceFacts(input: NarrativeInput): Record<string, string | number> {
  return {
    'Reporting Month': input.month,
    'Attendance %': input.attendancePercentage,
    'Participation %': input.participationPercentage,
    'Evidence Submission %': input.evidencePercentage,
    'Grant Utilization %': input.utilizationPercentage,
    'Milestones Completed': input.milestonesCompleted,
    'Identified Risks': input.risks.length,
  };
}
