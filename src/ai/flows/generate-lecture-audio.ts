
'use server';
/**
 * @fileOverview An AI agent that generates audio from lecture notes.
 *
 * - generateLectureAudio - A function that handles the TTS generation.
 * - GenerateLectureAudioInput - The input type for the function.
 * - GenerateLectureAudioOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';
import wav from 'wav';

const GenerateLectureAudioInputSchema = z.object({
  notes: z.string().describe('The lecture notes to be converted to audio.'),
});
export type GenerateLectureAudioInput = z.infer<typeof GenerateLectureAudioInputSchema>;

const GenerateLectureAudioOutputSchema = z.object({
  audioDataUri: z.string().describe('The generated audio as a base64 data URI.'),
});
export type GenerateLectureAudioOutput = z.infer<typeof GenerateLectureAudioOutputSchema>;

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}


export const generateLectureAudio = ai.defineFlow(
  {
    name: 'generateLectureAudio',
    inputSchema: GenerateLectureAudioInputSchema,
    outputSchema: GenerateLectureAudioOutputSchema,
  },
  async ({notes}) => {
    const { media } = await ai.generate({
      model: googleAI.model('gemini-2.5-flash-preview-tts'),
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: notes,
    });
    if (!media) {
      throw new Error('No audio media returned from the model.');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    const wavBase64 = await toWav(audioBuffer);
    
    return {
      audioDataUri: 'data:audio/wav;base64,' + wavBase64,
    };
  }
);
