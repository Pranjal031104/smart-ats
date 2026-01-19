import { useMutation } from "@tanstack/react-query";
import { api, type AnalysisResponse } from "@shared/routes";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";

interface AnalyzeParams {
  jobTitle: string;
  jobDescription: string;
  resume: File;
}

export function useAnalyzeResume() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ jobTitle, jobDescription, resume }: AnalyzeParams) => {
      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("jobTitle", jobTitle);
      formData.append("jobDescription", jobDescription);

      const res = await fetch(api.analyze.process.path, {
        method: api.analyze.process.method,
        body: formData,
        // Don't set Content-Type header manually for FormData, browser does it
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Analysis failed");
      }

      // Validate response against schema
      const data = await res.json();
      return api.analyze.process.responses[200].parse(data);
    },
    onSuccess: (data: AnalysisResponse) => {
      // Pass data via location state is handled in the component usually,
      // but wouter generic Link doesn't support state object easily.
      // We'll return data and let the component handle navigation/state.
      toast({
        title: "Analysis Complete",
        description: "Your resume has been analyzed successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: error.message,
      });
    },
  });
}
