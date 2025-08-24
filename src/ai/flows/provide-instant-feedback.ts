'use server';

/**
 * @fileOverview An AI agent that provides instant feedback and explanations to students.
 *
 * - provideInstantFeedback - A function that handles the feedback process.
 * - ProvideInstantFeedbackInput - The input type for the provideInstantFeedback function.
 * - ProvideInstantFeedbackOutput - The return type for the provideInstantFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProvideInstantFeedbackInputSchema = z.object({
  question: z.string().describe('The question the student answered.'),
  answer: z.string().describe('The student\u2019s answer to the question.'),
  isCorrect: z.boolean().describe('Whether the student answered the question correctly.'),
  language: z.string().describe('The language for the feedback.'),
});
export type ProvideInstantFeedbackInput = z.infer<typeof ProvideInstantFeedbackInputSchema>;

const ProvideInstantFeedbackOutputSchema = z.object({
  feedback: z.string().describe('The feedback and explanation for the student\u2019s answer.'),
});
export type ProvideInstantFeedbackOutput = z.infer<typeof ProvideInstantFeedbackOutputSchema>;

export async function provideInstantFeedback(input: ProvideInstantFeedbackInput): Promise<ProvideInstantFeedbackOutput> {
  return provideInstantFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'provideInstantFeedbackPrompt',
  input: {schema: ProvideInstantFeedbackInputSchema},
  output: {schema: ProvideInstantFeedbackOutputSchema},
  prompt: `You are an AI tutor providing instant feedback to a student in the specified language.

  The student answered the following question:
  Question: {{{question}}}

  The student's answer was:
  Answer: {{{answer}}}

  The student's answer was {{#if isCorrect}}correct{{else}}incorrect{{/if}}.

  Provide feedback and an explanation to the student to help them understand the material better. Be encouraging and supportive in your response.
  Language: {{{language}}}
  `,
});

const provideInstantFeedbackFlow = ai.defineFlow(
  {
    name: 'provideInstantFeedbackFlow',
    inputSchema: ProvideInstantFeedbackInputSchema,
    outputSchema: ProvideInstantFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
