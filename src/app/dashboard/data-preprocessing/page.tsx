"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { FileCode2, Wand2, Loader2 } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { CodeBlock } from "@/components/ui/code-block";
import { generateDataPreprocessingScript, GenerateDataPreprocessingScriptOutput } from "@/ai/flows/generate-data-preprocessing-script";
import { Skeleton } from "@/components/ui/skeleton";

const formSchema = z.object({
  datasetSchema: z.string().min(10, {
    message: "Please provide a more detailed dataset schema.",
  }),
});

const placeholderSchema = `{
  "flow_id": "string",
  "src_ip": "string",
  "src_port": "integer",
  "dst_ip": "string",
  "dst_port": "integer",
  "protocol": "integer",
  "timestamp": "string",
  "flow_duration": "integer",
  "label": "category"
}`;

export default function DataPreprocessingPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerateDataPreprocessingScriptOutput | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      datasetSchema: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const script = await generateDataPreprocessingScript(values);
      setResult(script);
    } catch (error) {
      console.error("Error generating script:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Data Preprocessing Script Generator"
        description="Generate a Python script to preprocess your network dataset for model training."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dataset Schema</CardTitle>
            <CardDescription>
              Paste your dataset schema in JSON format below. Describe column names and their data types.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="datasetSchema"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Schema</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={placeholderSchema}
                          className="h-64 font-code"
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
                  Generate Script
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCode2 /> Generated Python Script
            </CardTitle>
            <CardDescription>
              The generated script will appear here. You can copy it and use it in your data science environment.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && (
              <div className="space-y-4">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            )}
            {result ? (
              <CodeBlock code={result.preprocessingScript} />
            ) : !isLoading && (
              <div className="flex h-64 items-center justify-center rounded-md border border-dashed bg-muted/50">
                <p className="text-muted-foreground">Your script will be shown here.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
