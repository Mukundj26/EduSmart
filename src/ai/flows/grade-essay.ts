
'use server';
/**
 * @fileOverview An AI agent that grades essays.
 *
 * - gradeEssay - A function that handles the essay grading process.
 * - GradeEssayInput - The input type for the function.
 * - GradeEssayOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GradeEssayInputSchema = z.object({
  essay: z.string().describe('The essay to be graded.'),
});
export type GradeEssayInput = z.infer<typeof GradeEssayInputSchema>;

const GradeEssayOutputSchema = z.object({
  score: z.number().min(0).max(100).describe('The overall score of the essay (0-100).'),
  feedbackSummary: z.string().describe('A summary of the feedback.'),
  strengths: z.array(z.string()).describe('A list of strengths of the essay.'),
  improvements: z.array(z.string()).describe('A list of areas for improvement.'),
  enhancedVersion: z.string().describe('A rewritten, "enhanced" version of the original essay.'),
});
export type GradeEssayOutput = z.infer<typeof GradeEssayOutputSchema>;

export async function gradeEssay(input: GradeEssayInput): Promise<GradeEssayOutput> {
  return gradeEssayFlow(input);
}

const prompt = ai.definePrompt({
  name: 'gradeEssayPrompt',
  input: {schema: GradeEssayInputSchema},
  output: {schema: GradeEssayOutputSchema},
  prompt: `You are an AI writing assistant. Evaluate the following essay.
  Provide a comprehensive evaluation including:
  1. An overall score from 0 to 100.
  2. A summary of the feedback.
  3. A list of strengths.
  4. A list of areas for improvement.
  5. A completely rewritten, "enhanced" version of the essay.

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
