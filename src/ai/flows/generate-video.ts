'use server';

/**
 * @fileOverview An AI agent that generates a short educational video.
 *
 * - generateVideo - A function that handles the video generation process.
 * - GenerateVideoInput - The input type for the generateVideo function.
 * - GenerateVideoOutput - The return type for the generateVideo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {Readable} from 'stream';
import * as fs from 'fs/promises';

const GenerateVideoInputSchema = z.object({
  topic: z.string().describe('The topic for the educational video.'),
});
export type GenerateVideoInput = z.infer<typeof GenerateVideoInputSchema>;

const GenerateVideoOutputSchema = z.object({
  videoUrl: z
    .string()
    .describe('The data URI of the generated video.'),
});
export type GenerateVideoOutput = z.infer<typeof GenerateVideoOutputSchema>;

async function downloadVideo(video: any, path: string) {
  const fetch = (await import('node-fetch')).default;
  // Add API key before fetching the video.
  const videoDownloadResponse = await fetch(
    `${video.media!.url}&key=${process.env.GEMINI_API_KEY}`
  );
  if (
    !videoDownloadResponse ||
    videoDownloadResponse.status !== 200 ||
    !videoDownloadResponse.body
  ) {
    throw new Error('Failed to fetch video');
  }

  const fileStream = (await import('fs')).createWriteStream(path);
  return new Promise((resolve, reject) => {
    Readable.from(videoDownloadResponse.body).pipe(fileStream);
    fileStream.on('finish', resolve);
    fileStream.on('error', reject);
  });
}

async function toBase64(filePath: string): Promise<string> {
  const data = await fs.readFile(filePath);
  return data.toString('base64');
}

export async function generateVideo(
  input: GenerateVideoInput
): Promise<GenerateVideoOutput> {
  try {
      let {operation} = await ai.generate({
      model: googleAI.model('veo-2.0-generate-001'),
      prompt: `A short educational video about ${input.topic}.`,
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
      throw new Error('Expected the model to return an operation');
    }

    // Wait until the operation completes.
    while (!operation.done) {
      operation = await ai.checkOperation(operation);
      // Sleep for 5 seconds before checking again.
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    if (operation.error) {
      throw new Error('failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p: any) => !!p.media);
    if (!video) {
      throw new Error('Failed to find the generated video');
    }

    const tempFilePath = `/tmp/${Date.now()}.mp4`;
    await downloadVideo(video, tempFilePath);
    const base64Video = await toBase64(tempFilePath);
    await fs.unlink(tempFilePath); // Clean up the temporary file

    return {
      videoUrl: `data:video/mp4;base64,${base64Video}`,
    };
  } catch (e: any) {
    if (e.message && e.message.includes('FAILED_PRECONDITION')) {
       throw new Error('Video generation failed: The Veo model requires a Google Cloud Platform account with billing enabled. Please enable billing in your GCP account settings to use this feature.');
    }
    throw e;
  }
}
