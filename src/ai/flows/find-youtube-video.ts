'use server';

/**
 * @fileOverview An AI agent that finds a relevant YouTube video for a given topic.
 *
 * - findYoutubeVideo - A function that handles the video finding process.
 * - FindYoutubeVideoInput - The input type for the findYoutubeVideo function.
 * - FindYoutubeVideoOutput - The return type for the findYoutubeVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FindYoutubeVideoInputSchema = z.object({
  topic: z.string().describe('The topic for the educational video.'),
  excludeIds: z.array(z.string()).optional().describe('A list of YouTube video IDs to exclude from the search results.'),
});
export type FindYoutubeVideoInput = z.infer<typeof FindYoutubeVideoInputSchema>;

const FindYoutubeVideoOutputSchema = z.object({
  videoId: z
    .string()
    .describe('The YouTube video ID. Should be a string of 11 characters. For example, "dQw4w9WgXcQ". If no relevant video is found, return an empty string.'),
});
export type FindYoutubeVideoOutput = z.infer<typeof FindYoutubeVideoOutputSchema>;

export async function findYoutubeVideo(input: FindYoutubeVideoInput): Promise<FindYoutubeVideoOutput> {
  return findYoutubeVideoFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findYoutubeVideoPrompt',
  input: {schema: FindYoutubeVideoInputSchema},
  output: {schema: FindYoutubeVideoOutputSchema},
  prompt: `You are an expert at finding educational content on YouTube.
Your task is to find the most relevant, high-quality, and concise educational YouTube video for the given topic.
Return only the 11-character video ID. If no relevant video is found, return an empty string.

{{#if excludeIds}}
Please do not return any of the following video IDs:
{{#each excludeIds}}
- {{this}}
{{/each}}
{{/if}}

Topic: {{{topic}}}
`,
});

const findYoutubeVideoFlow = ai.defineFlow(
  {
    name: 'findYoutubeVideoFlow',
    inputSchema: FindYoutubeVideoInputSchema,
    outputSchema: FindYoutubeVideoOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
