
'use server';
/**
 * @fileOverview An AI agent that determines the next difficulty level.
 *
 * - dynamicallyAdjustDifficulty - A function that handles the logic.
 * - DynamicallyAdjustDifficultyInput - The input type for the function.
 * - DynamicallyAdjustDifficultyOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DynamicallyAdjustDifficultyInputSchema = z.object({
  currentDifficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty of the last question.'),
  wasCorrect: z.boolean().describe('Whether the user answered correctly.'),
  timeTaken: z.number().describe('Time in seconds the user took to answer.'),
});
export type DynamicallyAdjustDifficultyInput = z.infer<typeof DynamicallyAdjustDifficultyInputSchema>;

const DynamicallyAdjustDifficultyOutputSchema = z.object({
  nextDifficulty: z.enum(['easy', 'medium', 'hard']).describe('The suggested difficulty for the next question.'),
  performanceSummary: z.string().describe('A brief summary of the performance for the next prompt.'),
});
export type DynamicallyAdjustDifficultyOutput = z.infer<typeof DynamicallyAdjustDifficultyOutputSchema>;

export async function dynamicallyAdjustDifficulty(input: DynamicallyAdjustDifficultyInput): Promise<DynamicallyAdjustDifficultyOutput> {
  return dynamicallyAdjustDifficultyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'dynamicallyAdjustDifficultyPrompt',
  input: {schema: DynamicallyAdjustDifficultyInputSchema},
  output: {schema: DynamicallyAdjustDifficultyOutputSchema},
  prompt: `You are an adaptive learning algorithm.
  Current difficulty: {{currentDifficulty}}
  Answer was correct: {{wasCorrect}}
  Time taken: {{timeTaken}} seconds.

  Determine the difficulty for the next question ('easy', 'medium', 'hard') and a brief performance summary.
  - If correct and fast (e.g., < 10s for easy, < 20s for medium), increase difficulty.
  - If correct but slow, keep difficulty the same.
  - If incorrect, decrease difficulty.
  `,
});

const dynamicallyAdjustDifficultyFlow = ai.defineFlow(
  {
    name: 'dynamicallyAdjustDifficultyFlow',
    inputSchema: DynamicallyAdjustDifficultyInputSchema,
    outputSchema: DynamicallyAdjustDifficultyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
