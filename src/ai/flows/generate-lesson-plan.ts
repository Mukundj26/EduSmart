
'use server';
/**
 * @fileOverview An AI agent that generates a personalized lesson plan.
 *
 * - generateLessonPlan - A function that handles the lesson plan generation process.
 * - GenerateLessonPlanInput - The input type for the generateLessonPlan function.
 * - GenerateLessonPlanOutput - The return type for the generateLessonPlan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateLessonPlanInputSchema = z.object({
  topic: z.string().describe('The topic for the lesson plan.'),
});
export type GenerateLessonPlanInput = z.infer<typeof GenerateLessonPlanInputSchema>;

const GenerateLessonPlanOutputSchema = z.object({
  introduction: z.string().describe('A brief introduction to the topic.'),
  keyConcepts: z.array(z.object({
    concept: z.string().describe('The key concept.'),
    explanation: z.string().describe('A detailed explanation of the concept.'),
  })).describe('A list of key concepts.'),
  exampleProblem: z.object({
    problem: z.string().describe('An example problem.'),
    solution: z.string().describe('The step-by-step solution to the example problem.'),
  }).describe('An example problem with a solution.'),
  practiceProblems: z.array(z.object({
    problem: z.string().describe('A practice problem.'),
    answer: z.string().describe('The final answer to the practice problem.'),
  })).describe('A list of practice problems.'),
});
export type GenerateLessonPlanOutput = z.infer<typeof GenerateLessonPlanOutputSchema>;

export async function generateLessonPlan(input: GenerateLessonPlanInput): Promise<GenerateLessonPlanOutput> {
  return generateLessonPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLessonPlanPrompt',
  input: {schema: GenerateLessonPlanInputSchema},
  output: {schema: GenerateLessonPlanOutputSchema},
  prompt: `You are an expert AI Tutor. Create a comprehensive lesson plan for the topic: {{{topic}}}.
  The lesson plan should include an introduction, a list of key concepts with explanations, a step-by-step example problem, and several practice problems with answers.`,
});

const generateLessonPlanFlow = ai.defineFlow(
  {
    name: 'generateLessonPlanFlow',
    inputSchema: GenerateLessonPlanInputSchema,
    outputSchema: GenerateLessonPlanOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
