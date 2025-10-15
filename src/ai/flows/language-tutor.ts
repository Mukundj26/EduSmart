
'use server';
/**
 * @fileOverview An AI agent for language tutoring (translation and grammar correction).
 *
 * - languageTutor - A function that handles the language tasks.
 * - LanguageTutorInput - The input type for the function.
 * - LanguageTutorOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LanguageTutorInputSchema = z.object({
  task: z.enum(['translate', 'correct']).describe("The task to perform: either 'translate' or 'correct' grammar."),
  text: z.string().describe('The input text.'),
  sourceLanguage: z.string().optional().describe("The source language for translation (e.g., 'English')."),
  targetLanguage: z.string().optional().describe("The target language for translation (e.g., 'Marathi', 'Hindi')."),
});
export type LanguageTutorInput = z.infer<typeof LanguageTutorInputSchema>;

const LanguageTutorOutputSchema = z.object({
  result: z.string().describe('The result of the task (translated text or corrected text).'),
  explanation: z.string().optional().describe('An explanation of the grammar corrections made.'),
});
export type LanguageTutorOutput = z.infer<typeof LanguageTutorOutputSchema>;

export async function languageTutor(input: LanguageTutorInput): Promise<LanguageTutorOutput> {
  return languageTutorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'languageTutorPrompt',
  input: {schema: LanguageTutorInputSchema},
  output: {schema: LanguageTutorOutputSchema},
  prompt: `You are a language tutor. Perform the requested task on the given text.

  Task: {{{task}}}
  Text: {{{text}}}

  {{#if sourceLanguage}}
  Source Language: {{{sourceLanguage}}}
  {{/if}}
  {{#if targetLanguage}}
  Target Language: {{{targetLanguage}}}
  {{/if}}

  If the task is 'translate', provide the translated text in the 'result' field.
  If the task is 'correct', provide the corrected text in the 'result' field and a brief explanation of the corrections in the 'explanation' field.`,
});

const languageTutorFlow = ai.defineFlow(
  {
    name: 'languageTutorFlow',
    inputSchema: LanguageTutorInputSchema,
    outputSchema: LanguageTutorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
