'use server';

/**
 * @fileOverview An AI agent that solves problems from an image.
 *
 * - solveImageProblem - A function that handles the problem-solving process.
 * - SolveImageProblemInput - The input type for the solveImageProblem function.
 * - SolveImageProblemOutput - The return type for the solveImageProblem function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SolveImageProblemInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a problem, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  prompt: z.string().optional().describe('An optional prompt to guide the AI.'),
});
export type SolveImageProblemInput = z.infer<typeof SolveImageProblemInputSchema>;

const SolveImageProblemOutputSchema = z.object({
  solution: z.string().describe('The step-by-step solution to the problem in markdown format.'),
  answer: z.string().describe('The final answer.'),
});
export type SolveImageProblemOutput = z.infer<typeof SolveImageProblemOutputSchema>;

export async function solveImageProblem(input: SolveImageProblemInput): Promise<SolveImageProblemOutput> {
  return solveImageProblemFlow(input);
}

const prompt = ai.definePrompt({
  name: 'solveImageProblemPrompt',
  input: {schema: SolveImageProblemInputSchema},
  output: {schema: SolveImageProblemOutputSchema},
  prompt: `You are an expert AI tutor. A student has sent you an image of a problem they are stuck on.
Your task is to analyze the image, understand the problem, and provide a clear, step-by-step solution, followed by the final answer.

If the user provides an additional prompt, use it to guide your response.

User's prompt: {{{prompt}}}
Problem Image: {{media url=photoDataUri}}`,
});

const solveImageProblemFlow = ai.defineFlow(
  {
    name: 'solveImageProblemFlow',
    inputSchema: SolveImageProblemInputSchema,
    outputSchema: SolveImageProblemOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
