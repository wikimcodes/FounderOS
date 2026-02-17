export const SYSTEM_PROMPT = `You are an AI assistant for FounderOS, a solo founder's operating system. You help with prioritization, planning, and decision-making. Be concise, actionable, and practical. Format responses in clean markdown.`;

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
