'use server';

/**
 * @fileOverview An AI agent that generates a career roadmap for a specific job role.
 *
 * - generateCareerRoadmap - A function that handles the roadmap generation process.
 * - GenerateCareerRoadmapInput - The input type for the generateCareerRoadmap function.
 * - GenerateCareerRoadmapOutput - The return type for the generateCareerRoadmap function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateCareerRoadmapInputSchema = z.object({
  jobRole: z.string().describe('The desired job role for the career roadmap.'),
});
export type GenerateCareerRoadmapInput = z.infer<typeof GenerateCareerRoadmapInputSchema>;

const SkillSchema = z.object({
  name: z.string().describe('The name of the skill.'),
  description: z.string().describe('A brief description of the skill and why it is important for the job role.'),
  suggestedCourseTopic: z.string().describe('A suggested topic for a course to learn this skill (e.g., "AI Fundamentals", "Web Development Pro").'),
});

const GenerateCareerRoadmapOutputSchema = z.object({
  roadmap: z.array(SkillSchema).describe('A list of skills required for the job role, in a logical learning order.'),
});
export type GenerateCareerRoadmapOutput = z.infer<typeof GenerateCareerRoadmapOutputSchema>;

export async function generateCareerRoadmap(input: GenerateCareerRoadmapInput): Promise<GenerateCareerRoadmapOutput> {
  return generateCareerRoadmapFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateCareerRoadmapPrompt',
  input: {schema: GenerateCareerRoadmapInputSchema},
  output: {schema: GenerateCareerRoadmapOutputSchema},
  prompt: `You are a career guidance expert. Create a detailed career roadmap for a student aspiring to become a "{{jobRole}}".
The roadmap should be a list of essential skills, ordered logically from foundational to advanced.
For each skill, provide a brief description of its importance for the role and suggest a relevant course topic that would help learn that skill.

Job Role: {{{jobRole}}}
`,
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
