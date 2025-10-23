import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, Save, Eye, EyeOff, Key, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertBusinessConfigSchema, type BusinessConfig, type InsertBusinessConfig } from "@shared/schema";
import { useState } from "react";

export default function Configuration() {
  const { toast } = useToast();
  const [showApiKey, setShowApiKey] = useState(false);

  const { data: config, isLoading } = useQuery<BusinessConfig>({
    queryKey: ["/api/config"],
  });

  const form = useForm<InsertBusinessConfig>({
    resolver: zodResolver(insertBusinessConfigSchema),
    defaultValues: {
      businessName: "",
      businessDescription: "",
      aiInstructions: "",
      geminiApiKey: "",
      bankDetails: "",
      aiEnabled: true,
    },
    values: config,
  });

  const saveMutation = useMutation({
    mutationFn: (data: InsertBusinessConfig) =>
      apiRequest("POST", "/api/config", data),
    onSuccess: () => {
      toast({
        title: "Configuration saved",
        description: "Your business settings have been updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/config"] });
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Unable to save configuration. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertBusinessConfig) => {
    // Preserve the current aiEnabled state from config
    const dataToSave = {
      ...data,
      aiEnabled: config?.aiEnabled ?? true,
    };
    saveMutation.mutate(dataToSave);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">AI Configuration</h1>
        <p className="text-muted-foreground mt-2">
          Configure your business details and AI assistant behavior
        </p>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="h-5 w-5" />
                Gemini API Configuration
              </CardTitle>
              <CardDescription className="mt-1.5">
                Enter your Gemini API key to enable AI features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="geminiApiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Key</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type={showApiKey ? "text" : "password"}
                          placeholder="Enter your Gemini API key"
                          className="font-mono pr-10"
                          data-testid="input-api-key"
                          {...field}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full"
                          onClick={() => setShowApiKey(!showApiKey)}
                          data-testid="button-toggle-api-key"
                        >
                          {showApiKey ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </FormControl>
                    <FormDescription>
                      Get your API key from{" "}
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        Google AI Studio
                      </a>
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Business Information
              </CardTitle>
              <CardDescription className="mt-1.5">
                Define your business details for the AI to use
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., TechStore Pro"
                        data-testid="input-business-name"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      The name of your business
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="businessDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe what your business does, products/services offered, unique selling points..."
                        className="min-h-24 resize-none"
                        data-testid="input-business-description"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide context about your business for better AI responses
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="aiInstructions"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>AI Personality & Instructions</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="You are a friendly and professional customer service assistant. Always be polite, helpful, and provide accurate product information. When customers inquire about products, describe them clearly..."
                        className="min-h-32 resize-none"
                        data-testid="input-ai-instructions"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Define how the AI should behave and respond to customers
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment Information</CardTitle>
              <CardDescription className="mt-1.5">
                Bank account details to share with customers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FormField
                control={form.control}
                name="bankDetails"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Account Details</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Bank Name: XYZ Bank&#10;Account Number: 1234567890&#10;Account Name: Business Name&#10;SWIFT/IFSC: XYZBANK123"
                        className="min-h-32 resize-none font-mono text-sm"
                        data-testid="input-bank-details"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormDescription>
                      The AI will share these details when customers are ready to purchase
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={saveMutation.isPending}
              size="lg"
              data-testid="button-save-config"
            >
              {saveMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              <Save className="mr-2 h-4 w-4" />
              Save Configuration
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
