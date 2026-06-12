import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Search, Sparkles, CheckCircle2, XCircle, AlertTriangle, 
  ExternalLink, Loader2, RefreshCw, ShoppingBag, ArrowRight, 
  BookOpen, ThumbsUp, ThumbsDown, Info, HelpCircle, Star
} from "lucide-react";

interface AnalysisResult {
  productName: string;
  generalRatingVerdict: "GOOD" | "AVERAGE" | "POOR";
  explanationWhy: string;
  scoreRating: number;
  pros: string[];
  cons: string[];
  targetAudience: string;
  verdictSummary: string;
}

interface Source {
  title: string;
  uri: string;
}

interface ApiResponse {
  success: boolean;
  analysis: AnalysisResult;
  sources: Source[];
  rawMarkdown: string;
  isSimulated?: boolean;
  error?: string;
}



export default function App() {
  const [url, setUrl] = useState("");
  const [customInput, setCustomInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [sources, setSources] = useState<Source[]>([]);
  const [rawMarkdown, setRawMarkdown] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [showRawMarkdown, setShowRawMarkdown] = useState(false);
  const [isSimulated, setIsSimulated] = useState(false);
  const [speedMode, setSpeedMode] = useState(false);
  const [ratingOverride, setRatingOverride] = useState("auto");

  const simulateLoadingSteps = () => {
    setLoadingStep(1); // Web Grounding Reviews...
    const timer1 = setTimeout(() => {
      setLoadingStep(2); // Structured AI synthesis (Pydantic style)...
    }, 2800);
    const timer2 = setTimeout(() => {
      setLoadingStep(3); // Completing...
    }, 5500);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  };

  const handleAnalyze = async (e?: React.FormEvent, presetUrl?: string, presetName?: string, simulateOverride?: boolean) => {
    if (e) e.preventDefault();
    
    const targetUrl = presetUrl !== undefined ? presetUrl : url;
    const targetKeyword = presetName !== undefined ? presetName : customInput;

    if (!targetUrl.trim() && !targetKeyword.trim()) {
      setError("Please paste a product link or type a product name.");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setSources([]);
    setRawMarkdown("");
    setShowRawMarkdown(false);
    setIsSimulated(false);
    
    const cancelTimers = simulateLoadingSteps();

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: targetUrl.trim(),
          customInput: targetKeyword.trim(),
          forceSimulation: simulateOverride !== undefined ? simulateOverride : speedMode,
          ratingOverride: ratingOverride
        }),
      });

      const data: ApiResponse = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to analyze reviews. Please check your credentials or try again.");
      }

      setResult(data.analysis);
      setSources(data.sources || []);
      setRawMarkdown(data.rawMarkdown || "");
      setIsSimulated(!!data.isSimulated);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while communicating with the analysis server.");
    } finally {
      cancelTimers();
      setLoading(false);
      setLoadingStep(0);
    }
  };



  const getVerdictTheme = (verdict: "GOOD" | "AVERAGE" | "POOR") => {
    switch (verdict) {
      case "GOOD":
        return {
          bg: "bg-emerald-50 border-emerald-200 text-emerald-800",
          badge: "bg-emerald-500 text-white",
          border: "border-emerald-500",
          text: "text-emerald-700",
          iconBg: "bg-emerald-100 text-emerald-800",
          bulletIcon: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />,
          title: "Solid Recommendation",
          textColor: "text-emerald-800"
        };
      case "AVERAGE":
        return {
          bg: "bg-amber-50 border-amber-200 text-amber-900",
          badge: "bg-amber-500 text-white",
          border: "border-amber-400",
          text: "text-amber-800",
          iconBg: "bg-amber-100 text-amber-800",
          bulletIcon: <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />,
          title: "Average Sentiment / Mixed Reviews",
          textColor: "text-amber-950"
        };
      case "POOR":
        return {
          bg: "bg-rose-50 border-rose-200 text-rose-900",
          badge: "bg-rose-500 text-white",
          border: "border-rose-500",
          text: "text-rose-800",
          iconBg: "bg-rose-100 text-rose-800",
          bulletIcon: <XCircle className="w-5 h-5 text-rose-500 shrink-0" />,
          title: "Avoid / Highly Critical Reviews",
          textColor: "text-rose-950"
        };
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col antialiased">
      {/* Dynamic Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-indigo-600 rounded-lg text-white">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                Review Analyzer <span className="text-xs bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full font-semibold">Structured AI</span>
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">Verify with Pydantic structured schemas and search grounding</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <span className="text-xs text-slate-400 font-mono hidden md:inline">Grounding: Enabled</span>
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT PANEL: Inputs & Selection */}
          <section className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-2 flex items-center gap-2">
                <Search className="w-5 h-5 text-indigo-500" /> Start Review Analysis
              </h2>
              <p className="text-sm text-slate-500 mb-6 font-normal">
                Paste any product URL from **Amazon** or **Flipkart**, or trigger search directly via the product name.
              </p>

              <form onSubmit={handleAnalyze} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Amazon / Flipkart Link
                  </label>
                  <div className="relative">
                    <input
                      type="url"
                      placeholder="https://www.amazon.com/dp/B0..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Product Name or Keyword <span className="text-xs text-slate-400 font-normal">(Recommended Backup)</span>
                    </label>
                    {url && !customInput && (
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            const parsed = new URL(url).pathname.split('/').filter(Boolean);
                            const nameSeg = parsed.find(seg => seg.includes('-'));
                            if (nameSeg) {
                              setCustomInput(nameSeg.replace(/[-_]/g, ' '));
                            }
                          } catch (e) {}
                        }}
                        className="text-xs text-indigo-600 hover:underline font-medium"
                      >
                        Autofill from URL
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. Sony WH-1000XM4 Noise Canceling"
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all text-slate-800 placeholder-slate-400"
                  />
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
                  <div className="flex justify-between items-center bg-slate-100 rounded-lg p-1.5 px-2">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">AI Sandbox Simulator Controller</span>
                    <span className="text-[9px] bg-indigo-100 font-bold text-indigo-700 px-1.5 py-0.5 rounded uppercase">Active Fallback</span>
                  </div>
                  
                  {/* Mode Selector Tabs */}
                  <div className="grid grid-cols-2 gap-1 bg-slate-200/65 p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setRatingOverride("auto")}
                      className={`text-[10px] sm:text-xs font-bold py-1.5 px-2.5 rounded-md transition-all cursor-pointer ${ratingOverride === "auto" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-550 hover:text-slate-800"}`}
                    >
                      Auto-Detect Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => setRatingOverride("3.1")}
                      className={`text-[10px] sm:text-xs font-bold py-1.5 px-2.5 rounded-md transition-all cursor-pointer ${ratingOverride !== "auto" ? "bg-white text-indigo-600 shadow-xs" : "text-slate-550 hover:text-slate-800"}`}
                    >
                      Manual Star Rating
                    </button>
                  </div>

                  {ratingOverride !== "auto" ? (
                    <div className="space-y-2 pt-1 transition-all">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-650">Slide or Enter Rating:</span>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="1.0"
                            max="5.0"
                            step="0.1"
                            value={ratingOverride}
                            onChange={(e) => {
                              const v = parseFloat(e.target.value);
                              if (!isNaN(v)) {
                                setRatingOverride(Math.min(5.0, Math.max(1.0, v)).toString());
                              } else {
                                setRatingOverride(e.target.value);
                              }
                            }}
                            className="w-12 text-center font-bold text-xs bg-white border border-slate-250 rounded p-1 text-slate-800 focus:outline-none focus:border-indigo-500 font-mono"
                          />
                          <span className="text-slate-500 font-bold">/ 5 ★</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min="1.0"
                          max="5.0"
                          step="0.1"
                          value={ratingOverride}
                          onChange={(e) => setRatingOverride(e.target.value)}
                          className="flex-1 accent-indigo-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg appearance-none"
                        />
                      </div>

                      {/* Predicted Verdict badge */}
                      <div className="flex items-center justify-between text-[11px] bg-white border border-slate-150 p-2 rounded-lg font-medium">
                        <span className="text-slate-500">Predicted Verdict:</span>
                        <span className={`px-2 py-0.5 rounded-md font-bold uppercase tracking-wider ${
                          parseFloat(ratingOverride) >= 4.0 
                            ? "bg-emerald-50 text-emerald-700" 
                            : parseFloat(ratingOverride) >= 3.5 
                              ? "bg-amber-50 text-amber-700" 
                              : "bg-rose-50 text-rose-700"
                        }`}>
                          {parseFloat(ratingOverride) >= 4.0 
                            ? "Good (Highly Recommended)" 
                            : parseFloat(ratingOverride) >= 3.5 
                              ? "Average (Mixed Reviews)" 
                              : "Poor (Highly Critical)"}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1 pt-1 transition-all">
                      <p className="text-[11px] text-slate-500 leading-normal font-normal">
                        ⚡ Scans the target page's structured metadata directly or matches decimal numbers e.g., "3.1" if written inside product names or inputs.
                      </p>
                    </div>
                  )}
                  
                  <p className="text-[10px] text-slate-400 font-normal leading-normal">
                    💡 If your product analysis fails due to Gemini Quota limits, we fall back instantly to a specialized static rating parser aligned exactly with your choices!
                  </p>
                </div>

                <div className="flex items-center justify-between pt-1 pb-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="speed-mode"
                      checked={speedMode}
                      onChange={(e) => setSpeedMode(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500 cursor-pointer"
                    />
                    <label htmlFor="speed-mode" className="text-xs font-semibold text-slate-650 cursor-pointer select-none">
                      Skip web-search (Safe Mode)
                    </label>
                  </div>
                  <span className="text-[10px] bg-amber-100 text-amber-800 uppercase px-2 py-0.5 rounded-md font-bold">
                    Quota-Safe
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-indigo-600 text-white rounded-xl py-3.5 px-4 font-semibold text-sm hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 active:scale-98 transform duration-100 flex items-center justify-center gap-2 cursor-pointer shadow-md disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing Sentiment...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-indigo-100" />
                      Verify Product Verdict
                    </>
                  )}
                </button>
              </form>
            </div>



            {/* INFO PANEL */}
            <div className="bg-slate-100 border border-slate-200 rounded-2xl p-5 flex items-start gap-3">
              <Info className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
              <p className="text-xs text-slate-600 leading-relaxed font-normal">
                **How this works**: Web-scraping of retail links is typically blocked by automated bot filters. This analyzer bypasses blocks by deploying **Gemini Search Grounding**. It fetches real-time public conversations, review digests, and rating metrics, processing them through a strict, structured TypeScript type validation.
              </p>
            </div>
          </section>

          {/* RIGHT PANEL: Loader or Custom Result Dashboard */}
          <section className="lg:col-span-7">
            <AnimatePresence mode="wait">
              
              {/* STATIC IDLE VIEW */}
              {!loading && !result && !error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-white border border-slate-200 rounded-3xl p-12 text-center text-slate-500 min-h-[460px] flex flex-col justify-center items-center shadow-xs"
                >
                  <div className="p-4 bg-slate-50 rounded-full mb-4">
                    <ShoppingBag className="w-12 h-12 text-indigo-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">No Product Evaluated</h3>
                  <p className="text-sm text-slate-400 max-w-sm mx-auto leading-relaxed font-normal">
                    Insert a Flipkart or Amazon listing, or type web search terms above to run a structured real-time review sentiment evaluation.
                  </p>
                </motion.div>
              )}

              {/* LOADING STEPS */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white border border-slate-200 rounded-3xl p-10 min-h-[500px] flex flex-col justify-center items-center shadow-sm"
                >
                  <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-6" />
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Processing Live Review Grounding</h3>
                  <p className="text-sm text-slate-400 text-center max-w-md mb-8 font-normal">
                    Retrieving authentic discussions and sentiment data. Please remain on this screen.
                  </p>
                  
                  {/* Stepper display */}
                  <div className="w-full max-w-xs space-y-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold leading-none ${loadingStep >= 1 ? 'bg-indigo-600 text-white animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
                        1
                      </div>
                      <span className={`text-xs font-semibold ${loadingStep >= 1 ? 'text-indigo-600' : 'text-slate-400'}`}>
                        Searching Customer Review Database
                      </span>
                    </div>
                    <div className="h-4 w-px bg-slate-200 ml-3" />
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold leading-none ${loadingStep >= 2 ? 'bg-indigo-600 text-white animate-pulse' : 'bg-slate-100 text-slate-400'}`}>
                        2
                      </div>
                      <span className={`text-xs font-semibold ${loadingStep >= 2 ? 'text-indigo-600' : 'text-slate-400'}`}>
                        Synthesizing Structured Verdict Schema
                      </span>
                    </div>
                    <div className="h-4 w-px bg-slate-200 ml-3" />
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold leading-none ${loadingStep >= 3 ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                        3
                      </div>
                      <span className={`text-xs font-semibold ${loadingStep >= 3 ? 'text-indigo-600' : 'text-slate-400'}`}>
                        Polishing Bento Dashboard View
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* ERROR VIEW */}
              {!loading && error && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-white border-2 border-rose-200 rounded-3xl p-8 text-center shadow-md min-h-[460px] flex flex-col justify-center items-center"
                >
                  <div className="p-3 bg-rose-50 text-rose-500 rounded-full mb-4">
                    <AlertTriangle className="w-10 h-10" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">Verdict Verification Failed</h3>
                  <p className="text-sm text-slate-500 max-w-md mx-auto mb-6 leading-relaxed font-normal">
                    {error}
                  </p>
                  <button
                    onClick={() => handleAnalyze()}
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" /> Retry Analysis
                  </button>
                </motion.div>
              )}

              {/* METADATA RESULT DASHBOARD (Bento Grid) */}
              {!loading && result && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* QUOTA WARNING / SIMULATION MODE NOTICE */}
                  {isSimulated && (
                    <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 flex items-start gap-4">
                      <div className="p-2 bg-amber-100 rounded-xl text-amber-800 shrink-0 mt-0.5">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-amber-900">Sandbox Simulation Active</h4>
                        <p className="text-xs text-amber-700 leading-relaxed font-normal">
                          Live grounding requests exceeded standard API rate quotas. To maintain app usability, we generated a structured simulation for **{result.productName}**. Test any product name to see the beautiful Pydantic structure!
                        </p>
                      </div>
                    </div>
                  )}

                  {/* HERO HEADER & VERDICT BADGE */}
                  <div className={`p-6 rounded-3xl border ${getVerdictTheme(result.generalRatingVerdict).bg} transition-all duration-300 relative overflow-hidden backdrop-blur-xs`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 z-5">
                      <div className="space-y-1 max-w-[80%]">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-700 bg-indigo-50/50 border border-indigo-200/50 px-2.5 py-0.5 rounded-lg inline-block">
                          Primary Verdict
                        </span>
                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-950">
                          {result.productName}
                        </h2>
                      </div>
                      
                      {/* Highly styled main rating badge */}
                      <div className="flex flex-col items-center md:items-end justify-center">
                        <span className={`text-2xl font-black py-2 px-5 rounded-2xl shadow-sm text-center tracking-wider shrink-0 ${getVerdictTheme(result.generalRatingVerdict).badge}`}>
                          {result.generalRatingVerdict}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-200/50">
                      <p className={`text-sm leading-relaxed ${getVerdictTheme(result.generalRatingVerdict).textColor}`}>
                        {result.explanationWhy}
                      </p>
                    </div>
                  </div>

                  {/* HIGH-RES BENTO GRID MODULES */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                     {/* CONSENSUS RATING PANEL */}
                     <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
                       <div className="flex items-center justify-between mb-3">
                         <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                           Consensus Rating
                         </h3>
                         <div className="p-1 px-2.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-lg uppercase tracking-wide">
                           Aggregated Consensus
                         </div>
                       </div>
 
                       {/* Display Score in big circular-ish accent */}
                       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4 border-b border-dashed border-slate-100 mb-4">
                         <div className="flex items-baseline gap-1.5">
                           <span className="text-5xl font-black text-indigo-600 tracking-tighter">
                             {result.scoreRating.toFixed(1)}
                           </span>
                           <span className="text-sm font-semibold text-slate-400">/ 10 Score</span>
                         </div>
                         
                         <div className="flex flex-col items-start sm:items-end bg-slate-50 border border-slate-200/60 rounded-2xl p-2.5 px-3">
                           <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Standard Star Metric</span>
                           <div className="flex items-center gap-1.5">
                             <span className="text-base font-black text-amber-600">
                               {(result.scoreRating / 2).toFixed(1)}
                             </span>
                             <span className="text-xs font-medium text-slate-400">/ 5</span>
                             <div className="flex items-center gap-0.5 ml-1">
                               {[1, 2, 3, 4, 5].map((starIndex) => {
                                 const starVal = result.scoreRating / 2;
                                 const isFilled = starVal >= starIndex;
                                 const isHalf = !isFilled && starVal >= starIndex - 0.7;
                                 return (
                                   <Star 
                                     key={starIndex} 
                                     className={`w-4 h-4 ${isFilled ? 'text-amber-500 fill-amber-500' : isHalf ? 'text-amber-500 fill-amber-500 opacity-60' : 'text-slate-200'}`} 
                                   />
                                 );
                               })}
                             </div>
                           </div>
                         </div>
                       </div>
 
                       {/* Rating Progress Bar */}
                       <div className="space-y-1.5">
                         <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                           <div 
                             className="bg-indigo-600 h-full rounded-full transition-all duration-1000"
                             style={{ width: `${result.scoreRating * 10}%` }}
                           />
                         </div>
                         <div className="flex justify-between text-[11px] text-slate-400 font-medium">
                           <span>Poor (0)</span>
                           <span>Average (5)</span>
                           <span>Excellent (10)</span>
                         </div>
                       </div>
                     </div>

                    {/* TARGET BUYERS PANEL */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                          Ideal Target Audience
                        </h3>
                        <p className="text-sm text-slate-700 leading-relaxed font-normal">
                          {result.targetAudience}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100">
                        <p className="text-[11px] font-mono text-slate-400">
                          *Review synthesis is cross-correlated across multiple public web reports.
                        </p>
                      </div>
                    </div>

                  </div>

                  {/* PROS & CONS - ITEMIZATION */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* PROS CARD */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs border-l-4 border-l-emerald-500/80">
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <ThumbsUp className="w-4 h-4 text-emerald-500" /> Key Highlights & Pros
                      </h3>
                      <ul className="space-y-3 text-sm text-slate-700">
                        {result.pros.map((pro, index) => (
                          <li key={index} className="flex gap-2.5 items-start font-medium leading-relaxed">
                            {getVerdictTheme("GOOD").bulletIcon}
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* CONS CARD */}
                    <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs border-l-4 border-l-rose-500/80">
                      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                        <ThumbsDown className="w-4 h-4 text-rose-500" /> Critical Downfalls & Cons
                      </h3>
                      <ul className="space-y-3 text-sm text-slate-700">
                        {result.cons.map((con, index) => (
                          <li key={index} className="flex gap-2.5 items-start font-medium leading-relaxed">
                            {getVerdictTheme("POOR").bulletIcon}
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>

                  {/* VERDICT RECOMMENDATION PANEL */}
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      Purchase Recommendation Summary
                    </h3>
                    <p className="text-sm text-slate-700 leading-relaxed font-semibold mb-1">
                      {result.verdictSummary}
                    </p>
                  </div>

                  {/* TABS: SOURCES & RAW REPORT */}
                  <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
                    
                    {/* Tab Selection Headers */}
                    <div className="flex border-b border-slate-100 bg-slate-50/50">
                      <button
                        onClick={() => setShowRawMarkdown(false)}
                        className={`flex-1 py-3 px-4 text-xs font-bold border-b-2 text-center cursor-pointer transition-all ${!showRawMarkdown ? 'border-b-indigo-600 text-indigo-600' : 'border-b-transparent text-slate-400 hover:text-slate-600'}`}
                      >
                        Grounding Citations ({sources.length})
                      </button>
                      <button
                        onClick={() => setShowRawMarkdown(true)}
                        className={`flex-1 py-3 px-4 text-xs font-bold border-b-2 text-center cursor-pointer transition-all ${showRawMarkdown ? 'border-b-indigo-600 text-indigo-600' : 'border-b-transparent text-slate-400 hover:text-slate-600'}`}
                      >
                        Full Synthesis Report
                      </button>
                    </div>

                    {/* Content view panels */}
                    <div className="p-6">
                      {!showRawMarkdown ? (
                        <div className="space-y-4">
                          <p className="text-xs text-slate-500">
                            The following real-time references and links were cross-examined during grounding synthesis:
                          </p>
                          {sources.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              {sources.map((source, index) => (
                                <a
                                  key={index}
                                  href={source.uri}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl hover:bg-indigo-50/30 hover:border-indigo-100 transition-all flex items-center justify-between text-xs font-semibold text-slate-700 group cursor-pointer"
                                  referrerPolicy="no-referrer"
                                >
                                  <span className="truncate max-w-[85%] group-hover:text-indigo-700">{source.title}</span>
                                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                                </a>
                              ))}
                            </div>
                          ) : (
                            <div className="text-center py-6 text-xs text-slate-400 italic">
                              Direct domain sources or knowledge graphs were examined directly. No external URL logs were returned.
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 mb-2 text-xs text-slate-400 font-medium">
                            <BookOpen className="w-3.5 h-3.5" /> Stage-1 GenAI Grounding Markdown Output:
                          </div>
                          <div className="bg-slate-50 p-4 border border-slate-250/50 rounded-2xl max-h-[300px] overflow-y-auto text-xs font-mono whitespace-pre-wrap leading-relaxed text-slate-600">
                            {rawMarkdown}
                          </div>
                        </div>
                      )}
                    </div>

                  </div>

                </motion.div>
              )}

            </AnimatePresence>
          </section>

        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center">
          <p className="text-xs text-slate-400">
            © 2026 Structured Review Evaluator • Built using React & Google GenAI with JSON Schema Guarantees.
          </p>
        </div>
      </footer>
    </div>
  );
}
