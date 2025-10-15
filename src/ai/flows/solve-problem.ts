
'use server';
/**
 * @fileOverview An AI agent that solves problems from text or an image.
 *
 * - solveProblem - A function that handles the problem solving process.
 * - SolveProblemInput - The input type for the solveProblem function.
 * - SolveProblemOutput - The return type for the solveProblem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SolveProblemInputSchema = z.object({
  problemText: z.string().optional().describe('The problem described in text.'),
  photoDataUri: z.string().optional().describe("A photo of a problem, as a data URI."),
});
export type SolveProblemInput = z.infer<typeof SolveProblemInputSchema>;

const SolveProblemOutputSchema = z.object({
    solution: z.string().describe('The step-by-step solution to the problem in markdown format.'),
    answer: z.string().describe('The final answer.'),
});
export type SolveProblemOutput = z.infer<typeof SolveProblemOutputSchema>;

export async function solveProblem(input: SolveProblemInput): Promise<SolveProblemOutput> {
  return solveProblemFlow(input);
}

const prompt = ai.definePrompt({
  name: 'solveProblemPrompt',
  input: {schema: SolveProblemInputSchema},
  output: {schema: SolveProblemOutputSchema},
  prompt: `You are an expert AI tutor. A student needs help with a problem.
  Analyze the problem from the provided text or image and provide a clear, step-by-step solution, followed by the final answer.

  {{#if problemText}}
  Problem Text: {{{problemText}}}
  {{/if}}
  
  {{#if photoDataUri}}
  Problem Image: {{media url=photoDataUri}}
  {{/if}}
  `,
});

const solveProblemFlow = ai.defineFlow(
  {
    name: 'solveProblemFlow',
    inputSchema: SolveProblemInputSchema,
    outputSchema: SolveProblemOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
