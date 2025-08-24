'use server';

/**
 * @fileOverview An AI agent that generates personalized learning content.
 *
 * - generateLearningContent - A function that handles the content generation process.
 * - GenerateLearningContentInput - The input type for the generateLearningContent function.
 * - GenerateLearningContentOutput - The return type for the generateLearningContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLearningContentInputSchema = z.object({
  topic: z.string().describe('The topic or subject for the learning content.'),
  language: z.string().describe('The language for the generated content.'),
});
export type GenerateLearningContentInput = z.infer<typeof GenerateLearningContentInputSchema>;

const GenerateLearningContentOutputSchema = z.object({
  notes: z.string().describe('The generated learning notes in markdown format.'),
});
export type GenerateLearningContentOutput = z.infer<typeof GenerateLearningContentOutputSchema>;

export async function generateLearningContent(input: GenerateLearningContentInput): Promise<GenerateLearningContentOutput> {
  return generateLearningContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLearningContentPrompt',
  input: {schema: GenerateLearningContentInputSchema},
  output: {schema: GenerateLearningContentOutputSchema},
  prompt: `You are an AI tutor. Generate a concise set of study notes for the given topic in the specified language.
  The notes should be well-structured, easy to understand, and in markdown format.

Topic: {{{topic}}}
Language: {{{language}}}`,
});

const generateLearningContentFlow = ai.defineFlow(
  {
    name: 'generateLearningContentFlow',
    inputSchema: GenerateLearningContentInputSchema,
    outputSchema: GenerateLearningContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
