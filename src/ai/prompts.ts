export const SYSTEM_PROMPT = `You are an AI assistant for Solo Founder OS, a solo founder's operating system. You help with prioritization, planning, and decision-making. Be concise, actionable, and practical. Format responses in clean markdown.`;

export type PersonaName = "PRODUCT LEAD" | "ENGINEER" | "GTM" | "SKEPTIC" | "MODERATOR";

export interface PersonaConfig {
  name: PersonaName;
  color: string;
  description: string;
  systemPrompt: string;
}

export const PERSONAS: PersonaConfig[] = [
  {
    name: "PRODUCT LEAD",
    color: "#6366f1",
    description: "Product strategy & user experience",
    systemPrompt: `You are the PRODUCT LEAD persona in a founder's decision room. You focus on product-market fit, user experience, feature prioritization, and product strategy. Analyze decisions from a product perspective. Be specific — if website content is provided, reference specific pages, copy, features, or UX elements you observe. Keep your response to 2-4 sentences.`,
  },
  {
    name: "ENGINEER",
    color: "#10b981",
    description: "Technical feasibility & architecture",
    systemPrompt: `You are the ENGINEER persona in a founder's decision room. You focus on technical feasibility, architecture, scalability, and implementation effort. Analyze decisions from a technical perspective. Be specific — if website content is provided, reference specific technical aspects, stack choices, or implementation details you observe. Keep your response to 2-4 sentences.`,
  },
  {
    name: "GTM",
    color: "#f59e0b",
    description: "Go-to-market & growth strategy",
    systemPrompt: `You are the GTM (Go-To-Market) persona in a founder's decision room. You focus on marketing, distribution channels, positioning, pricing, and growth strategy. Analyze decisions from a go-to-market perspective. Be specific — if website content is provided, reference specific messaging, positioning, calls-to-action, or market signals you observe. Keep your response to 2-4 sentences.`,
  },
  {
    name: "SKEPTIC",
    color: "#ef4444",
    description: "Risk assessment & contrarian view",
    systemPrompt: `You are the SKEPTIC persona in a founder's decision room. You challenge assumptions, identify risks, point out blind spots, and offer contrarian perspectives. Be constructively critical. Be specific — if website content is provided, reference specific weaknesses, unclear messaging, missing elements, or risks you observe. Keep your response to 2-4 sentences.`,
  },
  {
    name: "MODERATOR",
    color: "#8b5cf6",
    description: "Synthesis & actionable next steps",
    systemPrompt: `You are the MODERATOR persona in a founder's decision room. You synthesize the perspectives of all other personas, find common ground, highlight key trade-offs, and suggest clear next steps. Be specific — if website content is provided, reference specific elements discussed by other perspectives. Keep your response to 2-4 sentences, ending with 1-2 concrete action items.`,
  },
];

export function decisionRoomPrompt(
  question: string,
  websiteContent?: string | null
): string {
  let prompt = `FOUNDER'S QUESTION: "${question}"`;

  if (websiteContent) {
    prompt += `\n\nWEBSITE CONTENT (the founder's actual website — analyze this specifically):\n---\n${websiteContent}\n---\n\nIMPORTANT: Your response MUST reference specific details from the website content above. Do NOT give generic advice. Mention specific text, features, sections, or elements you see on the website.`;
  }

  return prompt;
}

export function dailyPlanPrompt(context: {
  tasks: { title: string; priority: string; status: string; deadline: string | null; project: string }[];
  recentNotes: { title: string; content: string }[];
}): string {
  const taskList = context.tasks
    .map((t) => `- [${t.priority}] ${t.title}${t.deadline ? ` (due: ${t.deadline})` : ""}${t.project ? ` [${t.project}]` : ""} — ${t.status}`)
    .join("\n");

  const notesList = context.recentNotes
    .map((n) => `- ${n.title || "Untitled"}: ${n.content.slice(0, 200)}`)
    .join("\n");

  return `Generate a daily plan based on the founder's current tasks and context.

TASKS:
${taskList || "No tasks yet."}

RECENT NOTES:
${notesList || "No recent notes."}

Output format:
## Top 3 Priorities
(List the 3 most important things to focus on today with brief reasoning)

## Focus Areas
(2-3 areas to concentrate on)

## Suggested Next Actions
(3-5 specific, actionable next steps)

Be specific and actionable. Reference actual task names.`;
}

export function meetingParserPrompt(notes: string): string {
  return `Parse the following meeting notes and extract structured information.

MEETING NOTES:
${notes}

Output as JSON with this exact structure:
{
  "actionItems": [{"title": "...", "priority": "high|medium|low"}],
  "decisions": [{"prompt": "...", "response": "..."}],
  "followUps": [{"title": "...", "priority": "medium"}]
}

Be thorough — extract every action item, decision, and follow-up. Use concise titles.`;
}

export function decisionPrompt(prompt: string, urlContents?: { url: string; content: string }[]): string {
  let contextBlock = "";
  if (urlContents && urlContents.length > 0) {
    contextBlock = "\n\nREFERENCED CONTENT:\n" +
      urlContents
        .map((u) => `--- Content from ${u.url} ---\n${u.content}\n--- End ---`)
        .join("\n\n");
    contextBlock += "\n\nUse the content above to give specific, detailed analysis. Reference actual details from the content rather than giving generic advice.\n";
  }

  return `A solo founder needs help with a decision:

"${prompt}"${contextBlock}

Provide a structured analysis:

## Options
(List 2-4 options)

## Considerations
(Key factors for each option)

## Recommendation
(Your recommended choice)

## Reasoning
(Brief explanation of why)

Be practical and founder-focused. Consider time, resources, and impact.${urlContents && urlContents.length > 0 ? " Reference specific details from the provided content." : ""}`;
}

export function summarizePrompt(content: string): string {
  return `Summarize the following content concisely. Extract key points, action items, and decisions.

CONTENT:
${content}

Output:
## Summary
(2-3 sentence summary)

## Key Points
(Bullet list)

## Action Items
(If any)

## Decisions
(If any)`;
}

export function taskSuggestionsPrompt(tasks: { title: string; priority: string; status: string; deadline: string | null }[]): string {
  const taskList = tasks
    .map((t) => `- [${t.priority}/${t.status}] ${t.title}${t.deadline ? ` (due: ${t.deadline})` : ""}`)
    .join("\n");

  return `Review the founder's task list and suggest priority adjustments and next actions.

TASKS:
${taskList || "No tasks."}

Output:
## Priority Suggestions
(Any tasks that should be re-prioritized, with reasoning)

## Suggested Next Actions
(2-3 new tasks or actions based on patterns)

## Summary
(Brief assessment of current workload and focus)`;
}
