'use server';
/**
 * @fileOverview Summarizes model evaluation results into a concise report.
 *
 * - summarizeModelEvaluationResults - A function that summarizes the model evaluation results.
 * - SummarizeModelEvaluationResultsInput - The input type for the summarizeModelEvaluationResults function.
 * - SummarizeModelEvaluationResultsOutput - The return type for the summarizeModelEvaluationResults function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeModelEvaluationResultsInputSchema = z.object({
  evaluationResults: z
    .string()
    .describe(
      'Detailed evaluation results of the anomaly detection model, including metrics like accuracy, precision, recall, and F1-score.'
    ),
});
export type SummarizeModelEvaluationResultsInput = z.infer<
  typeof SummarizeModelEvaluationResultsInputSchema
>;

const SummarizeModelEvaluationResultsOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A concise summary of the model evaluation results, highlighting key findings and the overall effectiveness of the model.'
    ),
});
export type SummarizeModelEvaluationResultsOutput = z.infer<
  typeof SummarizeModelEvaluationResultsOutputSchema
>;

export async function summarizeModelEvaluationResults(
  input: SummarizeModelEvaluationResultsInput
): Promise<SummarizeModelEvaluationResultsOutput> {
  return summarizeModelEvaluationResultsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeModelEvaluationResultsPrompt',
  input: {schema: SummarizeModelEvaluationResultsInputSchema},
  output: {schema: SummarizeModelEvaluationResultsOutputSchema},
  prompt: `You are an AI expert specializing in summarizing machine learning model evaluation results.

  You will receive detailed evaluation results, and your task is to summarize these results into a concise and easily understandable report for a project manager.

  Highlight the key findings, including the model's accuracy, precision, recall, and F1-score. Also mention any limitations or potential issues identified during the evaluation.

  Evaluation Results: {{{evaluationResults}}}`,
});

const summarizeModelEvaluationResultsFlow = ai.defineFlow(
  {
    name: 'summarizeModelEvaluationResultsFlow',
    inputSchema: SummarizeModelEvaluationResultsInputSchema,
    outputSchema: SummarizeModelEvaluationResultsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
