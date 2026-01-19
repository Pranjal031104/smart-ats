import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAnalyzeResume } from "@/hooks/use-analysis";
import { UploadCloud, FileText, Briefcase, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

// Schema for the form fields (file validation handled manually)
const formSchema = z.object({
  jobTitle: z.string().min(2, "Job title is required"),
  jobDescription: z.string().min(10, "Please provide a detailed job description"),
});

type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  
  const { mutate: analyze, isPending } = useAnalyzeResume();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  });

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file");
      return;
    }
    setFile(file);
  };

  const onSubmit = (data: FormValues) => {
    if (!file) {
      alert("Please upload a resume");
      return;
    }

    analyze({
      ...data,
      resume: file,
    }, {
      onSuccess: (result) => {
        // Pass result to the next page via location state is tricky in Wouter directly without a store
        // For simplicity in this stack, we'll use sessionStorage or context. 
        // Using sessionStorage is a reliable way to pass data between pages without complex state management libraries.
        sessionStorage.setItem('analysisResult', JSON.stringify(result));
        setLocation("/result");
      }
    });
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 mb-4">
            Start Your Resume Analysis
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Upload your resume and the job description you're targeting. Our AI will analyze the match and provide actionable feedback.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-100">
          {isPending && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center p-8">
              <div className="w-20 h-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin mb-6" />
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Analyzing Resume...</h3>
              <p className="text-slate-500 text-center max-w-md">
                Our AI is reading your resume, extracting keywords, and comparing them against the job description. This usually takes about 10-20 seconds.
              </p>
            </div>
          )}

          <form onSubmit={form.handleSubmit(onSubmit)} className="p-8 space-y-8">
            {/* Job Details Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-slate-900 pb-2 border-b border-slate-100">
                <Briefcase className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-lg">Job Details</h2>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-medium text-slate-700">Target Job Title</label>
                  <input
                    {...form.register("jobTitle")}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all"
                    placeholder="e.g. Senior Frontend Engineer"
                  />
                  {form.formState.errors.jobTitle && (
                    <p className="text-sm text-red-500">{form.formState.errors.jobTitle.message}</p>
                  )}
                </div>

                <div className="md:col-span-2 space-y-2">
                  <label className="text-sm font-medium text-slate-700">Job Description</label>
                  <textarea
                    {...form.register("jobDescription")}
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all resize-none"
                    placeholder="Paste the full job description here..."
                  />
                  {form.formState.errors.jobDescription && (
                    <p className="text-sm text-red-500">{form.formState.errors.jobDescription.message}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Resume Upload Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-slate-900 pb-2 border-b border-slate-100">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-lg">Your Resume</h2>
              </div>

              <div
                className={`
                  relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer
                  ${dragActive ? "border-primary bg-primary/5 scale-[1.01]" : "border-slate-300 hover:border-primary/50 hover:bg-slate-50"}
                  ${file ? "bg-green-50 border-green-500/50" : ""}
                `}
                onDragEnter={() => setDragActive(true)}
                onDragLeave={() => setDragActive(false)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                onClick={() => document.getElementById("file-upload")?.click()}
              >
                <input
                  id="file-upload"
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                
                {file ? (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                      <FileText className="w-8 h-8" />
                    </div>
                    <p className="font-semibold text-slate-900">{file.name}</p>
                    <p className="text-sm text-slate-500 mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze</p>
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                      }}
                      className="mt-4 text-sm text-red-500 hover:underline"
                    >
                      Remove file
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center">
                    <div className="w-16 h-16 bg-blue-50 text-primary rounded-full flex items-center justify-center mb-4">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <p className="font-semibold text-slate-900 text-lg">Click to upload or drag & drop</p>
                    <p className="text-slate-500 mt-2">PDF files only (Max 10MB)</p>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="px-8 py-4 bg-primary hover:bg-blue-600 text-white font-bold rounded-xl shadow-xl shadow-blue-500/20 active:translate-y-0.5 transition-all flex items-center gap-2 text-lg"
              >
                Analyze Resume <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
