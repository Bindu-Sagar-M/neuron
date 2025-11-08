'use server';
/**
 * @fileOverview A flow to convert text to speech for yoga poses.
 *
 * - generateYogaAudio - A function that creates audio from text.
 * - GenerateYogaAudioInput - The input type for the function.
 * - GenerateYogaAudioOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import wav from 'wav';

const GenerateYogaAudioInputSchema = z.object({
  textToSpeak: z.string().describe('The text to be converted to speech.'),
});
export type GenerateYogaAudioInput = z.infer<
  typeof GenerateYogaAudioInputSchema
>;

const GenerateYogaAudioOutputSchema = z.object({
  audioUrl: z
    .string()
    .describe(
      "The generated audio as a data URI. Expected format: 'data:audio/wav;base64,<encoded_data>'."
    ),
});
export type GenerateYogaAudioOutput = z.infer<
  typeof GenerateYogaAudioOutputSchema
>;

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

    const bufs: any[] = [];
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

const generateYogaAudioFlow = ai.defineFlow(
  {
    name: 'generateYogaAudioFlow',
    inputSchema: GenerateYogaAudioInputSchema,
    outputSchema: GenerateYogaAudioOutputSchema,
  },
  async ({ textToSpeak }) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: textToSpeak,
    });

    if (!media) {
      throw new Error('No audio was generated.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    const wavBase64 = await toWav(audioBuffer);

    return {
      audioUrl: `data:audio/wav;base64,${wavBase64}`,
    };
  }
);

export async function generateYogaAudio(
  input: GenerateYogaAudioInput
): Promise<GenerateYogaAudioOutput> {
  return generateYogaAudioFlow(input);
}
