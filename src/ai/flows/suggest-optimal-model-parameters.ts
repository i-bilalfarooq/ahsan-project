'use server';

/**
 * @fileOverview This file defines a Genkit flow for suggesting optimal model parameters for anomaly detection.
 *
 * - suggestOptimalModelParameters - A function that suggests optimal model parameters.
 * - SuggestOptimalModelParametersInput - The input type for the suggestOptimalModelParameters function.
 * - SuggestOptimalModelParametersOutput - The return type for the suggestOptimalModelParameters function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestOptimalModelParametersInputSchema = z.object({
  datasetContent: z
    .string()
    .describe('The content of the network traffic dataset as a CSV string.'),
  modelType: z
    .enum(['Decision Tree', 'Random Forest', 'SVM'])
    .describe('The type of machine learning model to optimize.'),
});
export type SuggestOptimalModelParametersInput = z.infer<
  typeof SuggestOptimalModelParametersInputSchema
>;

const SuggestOptimalModelParametersOutputSchema = z.object({
  suggestedParameters: z
    .record(z.any())
    .describe(
      'A JSON object containing suggested optimal parameters for the specified model type, based on the dataset characteristics.'
    ),
  rationale: z
    .string()
    .describe(
      'Explanation of why these parameters are suggested, with reference to dataset characteristics and model behavior.'
    ),
});
export type SuggestOptimalModelParametersOutput = z.infer<
  typeof SuggestOptimalModelParametersOutputSchema
>;

export async function suggestOptimalModelParameters(
  input: SuggestOptimalModelParametersInput
): Promise<SuggestOptimalModelParametersOutput> {
  return suggestOptimalModelParametersFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestOptimalModelParametersPrompt',
  input: {schema: SuggestOptimalModelParametersInputSchema},
  output: {schema: SuggestOptimalModelParametersOutputSchema},
  prompt: `You are an expert in machine learning, specializing in anomaly detection for network security. Based on the provided CSV dataset content and the type of model, suggest optimal parameters for the model. Also explain the reasoning for your choice of parameters.

The user has uploaded a CSV file. You will receive the first 500 lines of the file to analyze its structure.

Model Type: {{{modelType}}}

Dataset Content (first 500 lines):
{{{datasetContent}}}


Provide the suggested parameters as a JSON object.
Provide a rationale for why the parameters are suggested based on the data set and model type.
`,
});

const suggestOptimalModelParametersFlow = ai.defineFlow(
  {
    name: 'suggestOptimalModelParametersFlow',
    inputSchema: SuggestOptimalModelParametersInputSchema,
    outputSchema: SuggestOptimalModelParametersOutputSchema,
  },
  async input => {
    // To avoid sending a huge file to the model, let's just send the first 500 lines
    const contentSample = input.datasetContent.split('\n').slice(0, 500).join('\n');
    const {output} = await prompt({
      modelType: input.modelType,
      datasetContent: contentSample
    });
    return output!;
  }
);
