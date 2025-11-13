// src/app/dashboard/model-training/page.tsx
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { BrainCircuit, Wand2, Loader2, UploadCloud, File as FileIcon } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CodeBlock } from "@/components/ui/code-block";
import { suggestOptimalModelParameters, SuggestOptimalModelParametersOutput } from "@/ai/flows/suggest-optimal-model-parameters";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";

const formSchema = z.object({
  modelType: z.enum(["Decision Tree", "Random Forest", "SVM"]),
  dataset: z.any().refine(file => file instanceof File, {
    message: "A dataset file is required.",
  }),
});

export default function ModelTrainingPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SuggestOptimalModelParametersOutput | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      modelType: "Random Forest",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const fileContent = e.target?.result as string;
        const suggestion = await suggestOptimalModelParameters({
          modelType: values.modelType,
          datasetContent: fileContent,
        });
        setResult(suggestion);
      } catch (error) {
        console.error("Error suggesting parameters:", error);
      } finally {
        setIsLoading(false);
      }
    };
    reader.readAsText(values.dataset);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      form.setValue("dataset", file);
      setFileName(file.name);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Optimal Model Parameters"
        description="Get AI-powered suggestions for the best model parameters for your dataset."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Model & Dataset Details</CardTitle>
            <CardDescription>
              Select your model and upload your CSV dataset to get parameter suggestions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="modelType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Model Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a model" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Decision Tree">Decision Tree</SelectItem>
                          <SelectItem value="Random Forest">Random Forest</SelectItem>
                          <SelectItem value="SVM">Support Vector Machine (SVM)</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dataset"
                  render={() => (
                    <FormItem>
                      <FormLabel>Dataset File (.csv)</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type="file"
                            accept=".csv"
                            onChange={handleFileChange}
                            className="hidden"
                            id="file-upload"
                          />
                           <label htmlFor="file-upload" className="flex flex-col items-center justify-center w-full h-32 px-4 transition bg-background border-2 border-dashed rounded-md appearance-none cursor-pointer hover:border-primary focus:outline-none">
                              {fileName ? (
                                <>
                                  <FileIcon className="w-8 h-8 mb-2 text-muted-foreground" />
                                  <span className="font-medium text-foreground">{fileName}</span>
                                  <span className="text-xs text-muted-foreground">Click to change file</span>
                                </>
                              ) : (
                                <>
                                  <UploadCloud className="w-8 h-8 mb-2 text-muted-foreground" />
                                  <span className="font-medium text-foreground">Click to upload a file</span>
                                  <span className="text-xs text-muted-foreground">CSV files up to 10MB</span>
                                </>
                              )}
                          </label>
                        </div>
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
                  Suggest Parameters
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BrainCircuit /> AI Suggestions
            </CardTitle>
            <CardDescription>
              Suggested parameters and the rationale behind them will appear here.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            )}
            {result ? (
              <>
                <div>
                  <h3 className="font-semibold mb-2">Suggested Parameters (JSON)</h3>
                  <CodeBlock code={JSON.stringify(result.suggestedParameters, null, 2)} />
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Rationale</h3>
                  <p className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-md">{result.rationale}</p>
                </div>
              </>
            ) : !isLoading && (
              <div className="flex h-64 items-center justify-center rounded-md border border-dashed bg-muted/50">
                <p className="text-muted-foreground">Your suggestions will be shown here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
