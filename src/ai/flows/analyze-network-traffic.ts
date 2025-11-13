'use server';

/**
 * @fileOverview Analyzes network traffic data and provides a natural language explanation of detected anomalies.
 *
 * - analyzeNetworkTraffic - A function that analyzes network traffic and provides anomaly explanations.
 * - AnalyzeNetworkTrafficInput - The input type for the analyzeNetworkTraffic function.
 * - AnalyzeNetworkTrafficOutput - The return type for the analyzeNetworkTraffic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeNetworkTrafficInputSchema = z.object({
  networkData: z.string().describe('Real-time network traffic data in a suitable format (e.g., CSV, JSON).'),
  anomalyDetails: z.string().describe('Details about the detected anomalies, including type, severity, and affected flow characteristics.'),
});
export type AnalyzeNetworkTrafficInput = z.infer<typeof AnalyzeNetworkTrafficInputSchema>;

const AnalyzeNetworkTrafficOutputSchema = z.object({
  explanation: z.string().describe('A natural language explanation of the detected anomalies and their potential impact.'),
});
export type AnalyzeNetworkTrafficOutput = z.infer<typeof AnalyzeNetworkTrafficOutputSchema>;

export async function analyzeNetworkTraffic(input: AnalyzeNetworkTrafficInput): Promise<AnalyzeNetworkTrafficOutput> {
  return analyzeNetworkTrafficFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeNetworkTrafficPrompt',
  input: {schema: AnalyzeNetworkTrafficInputSchema},
  output: {schema: AnalyzeNetworkTrafficOutputSchema},
  prompt: `You are a security expert analyzing network traffic data for anomalies.

  Based on the provided network data and anomaly details, provide a clear and concise natural language explanation of the detected anomalies, their potential impact, and recommended actions.

  Network Data: {{{networkData}}}
  Anomaly Details: {{{anomalyDetails}}}

  Explanation:`,
});

const analyzeNetworkTrafficFlow = ai.defineFlow(
  {
    name: 'analyzeNetworkTrafficFlow',
    inputSchema: AnalyzeNetworkTrafficInputSchema,
    outputSchema: AnalyzeNetworkTrafficOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
