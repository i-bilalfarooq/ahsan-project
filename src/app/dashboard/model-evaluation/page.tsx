"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ClipboardCheck, Wand2, Loader2 } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { summarizeModelEvaluationResults, SummarizeModelEvaluationResultsOutput } from "@/ai/flows/summarize-model-evaluation-results";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = z.object({
  evaluationResults: z.string().min(50, {
    message: "Please provide more detailed evaluation results.",
  }),
});

const placeholderResults = `Classification Report:
              precision    recall  f1-score   support

      BENIGN       0.99      1.00      0.99   2273097
    ATTACK       0.98      0.97      0.97    557647

    accuracy                           0.99   2830744
   macro avg       0.98      0.98      0.98   2830744
weighted avg       0.99      0.99      0.99   2830744

Confusion Matrix:
[[2272053    1044]
 [  18535  539112]]
`;

export default function ModelEvaluationPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SummarizeModelEvaluationResultsOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      evaluationResults: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const summary = await summarizeModelEvaluationResults(values);
      setResult(summary);
    } catch (error) {
      console.error("Error summarizing results:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Model Evaluation Summarizer"
        description="Get a concise, AI-generated summary of your model's performance."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Evaluation Results</CardTitle>
            <CardDescription>
              Paste your detailed model evaluation results below (e.g., classification report, confusion matrix).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="evaluationResults"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Detailed Results</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={placeholderResults}
                          className="h-80 font-code"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  Summarize Results
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck /> AI Summary
            </CardTitle>
            <CardDescription>
              A summary of your model's performance will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-4 p-4">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            )}
            {result ? (
              <div className="space-y-2 rounded-md border bg-muted/50 p-4">
                <h3 className="font-semibold text-primary">Performance Summary</h3>
                <p className="text-sm whitespace-pre-wrap">{result.summary}</p>
              </div>
            ) : !isLoading && (
              <div className="flex h-80 items-center justify-center rounded-md border border-dashed bg-muted/50">
                <p className="text-muted-foreground">Your summary will be shown here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
