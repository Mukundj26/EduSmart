
'use server';
/**
 * @fileOverview An AI agent that generates a career roadmap.
 *
 * - generateCareerRoadmap - A function that handles the roadmap generation.
 * - GenerateCareerRoadmapInput - The input type for the function.
 * - GenerateCareerRoadmapOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCareerRoadmapInputSchema = z.object({
  jobRole: z.string().describe('The desired job role.'),
});
export type GenerateCareerRoadmapInput = z.infer<typeof GenerateCareerRoadmapInputSchema>;

const GenerateCareerRoadmapOutputSchema = z.object({
  skills: z.array(z.object({
    name: z.string().describe('The name of the skill.'),
    description: z.string().describe('A detailed description of the skill.'),
  })).describe('A list of 8-10 essential skills.'),
  courses: z.array(z.object({
    title: z.string().describe('The title of the online course.'),
    provider: z.string().describe('The course provider (e.g., Coursera, Udemy).'),
    url: z.string().url().describe('The URL to the course.'),
  })).describe('A curated list of 3-5 real online courses.'),
});
export type GenerateCareerRoadmapOutput = z.infer<typeof GenerateCareerRoadmapOutputSchema>;

export async function generateCareerRoadmap(input: GenerateCareerRoadmapInput): Promise<GenerateCareerRoadmapOutput> {
  return generateCareerRoadmapFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCareerRoadmapPrompt',
  input: {schema: GenerateCareerRoadmapInputSchema},
  output: {schema: GenerateCareerRoadmapOutputSchema},
  prompt: `You are a career guidance expert. Create a detailed learning roadmap for a student aspiring to become a "{{jobRole}}".
  The roadmap should include a list of 8-10 essential skills with detailed descriptions, and a curated list of 3-5 real online courses from providers like Coursera or Udemy with their URLs.`,
});

const generateCareerRoadmapFlow = ai.defineFlow(
  {
    name: 'generateCareerRoadmapFlow',
    inputSchema: GenerateCareerRoadmapInputSchema,
    outputSchema: GenerateCareerRoadmapOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
