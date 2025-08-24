'use server';

/**
 * @fileOverview An AI agent that grades essays and short answers, providing a score and constructive feedback.
 *
 * - gradeEssay - A function that handles the essay grading process.
 * - GradeEssayInput - The input type for the gradeEssay function.
 * - GradeEssayOutput - The return type for the gradeEssay function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GradeEssayInputSchema = z.object({
  essay: z.string().describe('The essay or short answer to be graded.'),
});
export type GradeEssayInput = z.infer<typeof GradeEssayInputSchema>;

const GradeEssayOutputSchema = z.object({
  score: z.number().describe('The overall score of the essay (0-100).'),
  feedback: z.string().describe('Constructive feedback on clarity, grammar, and coherence.'),
});
export type GradeEssayOutput = z.infer<typeof GradeEssayOutputSchema>;

export async function gradeEssay(input: GradeEssayInput): Promise<GradeEssayOutput> {
  return gradeEssayFlow(input);
}

const prompt = ai.definePrompt({
  name: 'gradeEssayPrompt',
  input: {schema: GradeEssayInputSchema},
  output: {schema: GradeEssayOutputSchema},
  prompt: `You are an AI essay grading assistant. You will provide a score (0-100) and constructive feedback on clarity, grammar, and coherence for the given essay.

Essay:
{{{essay}}}`,
});

const gradeEssayFlow = ai.defineFlow(
  {
    name: 'gradeEssayFlow',
    inputSchema: GradeEssayInputSchema,
    outputSchema: GradeEssayOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
