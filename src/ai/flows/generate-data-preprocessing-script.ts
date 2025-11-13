// src/ai/flows/generate-data-preprocessing-script.ts
'use server';
/**
 * @fileOverview Generates a data preprocessing script based on the dataset schema.
 *
 * - generateDataPreprocessingScript - A function that generates a data preprocessing script.
 * - GenerateDataPreprocessingScriptInput - The input type for the generateDataPreprocessingScript function.
 * - GenerateDataPreprocessingScriptOutput - The return type for the generateDataPreprocessingScript function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDataPreprocessingScriptInputSchema = z.object({
  datasetSchema: z
    .string()
    .describe('The schema of the dataset, including column names and types.'),
});
export type GenerateDataPreprocessingScriptInput = z.infer<
  typeof GenerateDataPreprocessingScriptInputSchema
>;

const GenerateDataPreprocessingScriptOutputSchema = z.object({
  preprocessingScript: z
    .string()
    .describe('The generated data preprocessing script.'),
});
export type GenerateDataPreprocessingScriptOutput = z.infer<
  typeof GenerateDataPreprocessingScriptOutputSchema
>;

export async function generateDataPreprocessingScript(
  input: GenerateDataPreprocessingScriptInput
): Promise<GenerateDataPreprocessingScriptOutput> {
  return generateDataPreprocessingScriptFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateDataPreprocessingScriptPrompt',
  input: {schema: GenerateDataPreprocessingScriptInputSchema},
  output: {schema: GenerateDataPreprocessingScriptOutputSchema},
  prompt: `You are an expert data scientist tasked with generating a data preprocessing script.

  Based on the provided dataset schema, create a Python script that performs the necessary preprocessing steps for machine learning.
  Include steps such as handling missing values, encoding categorical variables, scaling numerical features, and any other relevant preprocessing techniques.

  Dataset Schema:
  {{datasetSchema}}

  Ensure the script is well-commented and easy to understand.

  The script should be complete and ready to execute.

  Output:
  Provide the complete Python script as a string.
  `,
});

const generateDataPreprocessingScriptFlow = ai.defineFlow(
  {
    name: 'generateDataPreprocessingScriptFlow',
    inputSchema: GenerateDataPreprocessingScriptInputSchema,
    outputSchema: GenerateDataPreprocessingScriptOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
