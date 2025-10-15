
'use server';
/**
 * @fileOverview An AI agent that generates a practice question.
 *
 * - generatePracticeQuestion - A function that handles the question generation.
 * - GeneratePracticeQuestionInput - The input type for the function.
 * - GeneratePracticeQuestionOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GeneratePracticeQuestionInputSchema = z.object({
  subject: z.string().describe('The subject for the practice question.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('The current difficulty level.'),
  previousPerformance: z.string().optional().describe('A summary of performance on previous questions (e.g., "correct, fast", "incorrect").'),
});
export type GeneratePracticeQuestionInput = z.infer<typeof GeneratePracticeQuestionInputSchema>;

const GeneratePracticeQuestionOutputSchema = z.object({
  question: z.string().describe('The generated multiple-choice question.'),
  options: z.array(z.string()).describe('An array of 4 possible answers.'),
  correctAnswer: z.string().describe('The correct answer from the options.'),
  difficulty: z.enum(['easy', 'medium', 'hard']).describe('The difficulty of the generated question.'),
});
export type GeneratePracticeQuestionOutput = z.infer<typeof GeneratePracticeQuestionOutputSchema>;

export async function generatePracticeQuestion(input: GeneratePracticeQuestionInput): Promise<GeneratePracticeQuestionOutput> {
  return generatePracticeQuestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generatePracticeQuestionPrompt',
  input: {schema: GeneratePracticeQuestionInputSchema},
  output: {schema: GeneratePracticeQuestionOutputSchema},
  prompt: `You are an adaptive learning AI. Generate a single multiple-choice question about {{{subject}}}.
  Adjust the difficulty based on the provided performance on the last question. Current difficulty is {{difficulty}}. Last performance: {{previousPerformance}}.
  Provide the question, 4 options, the correct answer, and the new difficulty level.`,
});

const generatePracticeQuestionFlow = ai.defineFlow(
  {
    name: 'generatePracticeQuestionFlow',
    inputSchema: GeneratePracticeQuestionInputSchema,
    outputSchema: GeneratePracticeQuestionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
