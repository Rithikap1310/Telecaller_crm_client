import { Loader2 } from "lucide-react";

export default function Loading({ text = "Loading data..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-in fade-in duration-500">
      <div className="relative">
        <div className="w-12 h-12 rounded-full border-4 border-blue-500/20 border-t-blue-500 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Loader2 className="w-5 h-5 text-blue-400 opacity-50 block sm:hidden" />
        </div>
      </div>
      <p className="mt-4 text-xs font-black uppercase tracking-[0.2em] text-slate-500 animate-pulse">
        {text}
      </p>
    </div>
  );
}
