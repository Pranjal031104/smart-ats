import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { type AnalysisResult } from "@shared/schema";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { Check, X, AlertCircle, ArrowLeft, Download, Award, Target, TrendingUp } from "lucide-react";

export default function Result() {
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const data = sessionStorage.getItem('analysisResult');
    if (!data) {
      setLocation("/home");
      return;
    }
    setResult(JSON.parse(data));
  }, [setLocation]);

  if (!result) return null;

  // Chart Data
  const scoreData = [
    { name: "Score", value: result.atsScore },
    { name: "Remaining", value: 100 - result.atsScore },
  ];
  const COLORS = [
    result.atsScore >= 80 ? "#22c55e" : result.atsScore >= 60 ? "#f59e0b" : "#ef4444", 
    "#e2e8f0"
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button 
            onClick={() => setLocation("/home")}
            className="flex items-center text-slate-600 hover:text-slate-900 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Analysis
          </button>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <h1 className="text-3xl font-display font-bold text-slate-900">Analysis Results</h1>
            <div className="flex gap-3">
              <button 
                onClick={() => window.print()}
                className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50 transition-colors flex items-center gap-2"
              >
                <Download className="w-4 h-4" /> Save PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div 
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Left Column - Score & Summary */}
          <div className="lg:col-span-1 space-y-8">
            {/* Score Card */}
            <motion.div variants={item} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col items-center">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">ATS Compatibility Score</h2>
              <div className="w-48 h-48 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={scoreData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      startAngle={90}
                      endAngle={-270}
                      paddingAngle={0}
                      dataKey="value"
                      stroke="none"
                    >
                      {scoreData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className={`text-4xl font-bold ${
                    result.atsScore >= 80 ? "text-green-500" : result.atsScore >= 60 ? "text-amber-500" : "text-red-500"
                  }`}>
                    {result.atsScore}%
                  </span>
                  <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold mt-1">Match</span>
                </div>
              </div>
              <p className="text-center text-slate-600 mt-4 text-sm">
                {result.atsScore >= 80 
                  ? "Excellent! Your resume is highly optimized." 
                  : result.atsScore >= 60 
                  ? "Good start, but needs some refinement." 
                  : "Needs significant improvement to pass ATS filters."}
              </p>
            </motion.div>

            {/* AI Summary */}
            <motion.div variants={item} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <Target className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-slate-900">Executive Summary</h2>
              </div>
              <p className="text-slate-600 leading-relaxed text-sm">
                {result.summary}
              </p>
            </motion.div>
          </div>

          {/* Right Column - Detailed Analysis */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Skills Analysis */}
            <motion.div variants={item} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-6">
                <Award className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-slate-900">Skills Analysis</h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-3 uppercase tracking-wider">Matched Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.matchedSkills.length > 0 ? (
                      result.matchedSkills.map((skill, i) => (
                        <span key={i} className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium flex items-center gap-1.5 border border-green-200">
                          <Check className="w-3 h-3" /> {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 text-sm italic">No direct skill matches found.</span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-slate-500 mb-3 uppercase tracking-wider">Missing Critical Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.missingSkills.length > 0 ? (
                      result.missingSkills.map((skill, i) => (
                        <span key={i} className="px-3 py-1 rounded-full bg-red-50 text-red-600 text-sm font-medium flex items-center gap-1.5 border border-red-100">
                          <X className="w-3 h-3" /> {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 text-sm italic">Great job! No major missing skills detected.</span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Strengths & Weaknesses */}
            <motion.div variants={item} className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-semibold text-green-600 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" /> Key Strengths
                </h3>
                <ul className="space-y-3">
                  {result.strengths.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-700 text-sm">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-green-500 flex-shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                <h3 className="font-semibold text-amber-600 mb-4 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5" /> Areas for Improvement
                </h3>
                <ul className="space-y-3">
                  {result.weaknesses.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-slate-700 text-sm">
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>

            {/* Suggestions */}
            <motion.div variants={item} className="bg-blue-50/50 rounded-2xl border border-blue-100 p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Recommended Actions</h2>
              <div className="space-y-4">
                {result.suggestions.map((suggestion, i) => (
                  <div key={i} className="flex gap-4 p-4 bg-white rounded-xl border border-blue-100 shadow-sm">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                      {i + 1}
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed pt-1">
                      {suggestion}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

          </div>
        </motion.div>
      </div>
    </div>
  );
}
