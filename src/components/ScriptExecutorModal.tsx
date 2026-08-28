import React, { useState } from "react";
import {
  Code2,
  Play,
  Trash2,
  Copy,
  Terminal,
  Zap,
  Flame,
  Wind,
  Clock,
  Sparkles,
  ShieldCheck,
  Check,
  X,
  FileCode,
} from "lucide-react";
import { LuaScript } from "../types";
import { LUA_SCRIPTS_CATALOG } from "../data/scriptsCatalog";
import { sounds } from "../services/soundEngine";

interface ScriptExecutorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteScript: (script: LuaScript, code: string, isServerScope: boolean) => void;
}

export const ScriptExecutorModal: React.FC<ScriptExecutorModalProps> = ({
  isOpen,
  onClose,
  onExecuteScript,
}) => {
  const [selectedScript, setSelectedScript] = useState<LuaScript>(LUA_SCRIPTS_CATALOG[0]);
  const [currentCode, setCurrentCode] = useState<string>(LUA_SCRIPTS_CATALOG[0].code);
  const [isServerScope, setIsServerScope] = useState<boolean>(true);
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "[BloxVerse Executor] Tizim tayyor. Lua 5.1/Luau muhiti faollashtirildi.",
    "[Server Sandbox] Skriptlar xavfsiz virtual muhitda bajariladi.",
  ]);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleSelectScript = (script: LuaScript) => {
    setSelectedScript(script);
    setCurrentCode(script.code);
  };

  const handleExecute = () => {
    sounds.playScriptExec();
    const timeStr = new Date().toLocaleTimeString();
    const newLog = `[${timeStr}] [${isServerScope ? "SERVER" : "CLIENT"}] "${selectedScript.name}" muvaffaqiyatli ishga tushirildi!`;

    setConsoleLogs((prev) => [...prev.slice(-15), newLog]);
    onExecuteScript(selectedScript, currentCode, isServerScope);
  };

  const handleClearLogs = () => {
    setConsoleLogs(["[BloxVerse Executor] Konsol tozalandi."]);
  };

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScriptIcon = (iconName: string) => {
    switch (iconName) {
      case "Zap":
        return <Zap className="w-4 h-4 text-sky-400" />;
      case "Wind":
        return <Wind className="w-4 h-4 text-emerald-400" />;
      case "Sparkles":
        return <Sparkles className="w-4 h-4 text-amber-400" />;
      case "Flame":
        return <Flame className="w-4 h-4 text-rose-400" />;
      case "Clock":
        return <Clock className="w-4 h-4 text-purple-400" />;
      default:
        return <ShieldCheck className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020203]/85 backdrop-blur-xl animate-fade-in select-none">
      <div className="bg-[#08080a] border border-white/10 w-full max-w-4xl rounded-3xl shadow-[0_0_60px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-white/10 bg-[#020203]/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.25)]">
              <Code2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white leading-none">Roblox Lua Skript & VFX Executor</h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  Luau v4.2
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Server va o'yinchi uchun maxsus skriptlar, auralar va vizual effektlarni ishga tushirish
              </p>
            </div>
          </div>

          <button
            id="btn-close-script-executor"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body Layout: Left Scripts List, Right Editor + Console */}
        <div className="grid grid-cols-1 md:grid-cols-3 flex-1 overflow-hidden">
          {/* Left Column: Script Presets */}
          <div className="border-r border-white/10 bg-[#020203]/50 p-3 overflow-y-auto space-y-2 custom-scrollbar">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-1">
              Tayyor Maxsus Skriptlar:
            </div>

            {LUA_SCRIPTS_CATALOG.map((script) => {
              const isSelected = selectedScript.id === script.id;
              return (
                <button
                  key={script.id}
                  id={`btn-select-script-${script.id}`}
                  onClick={() => handleSelectScript(script)}
                  className={`w-full text-left p-2.5 rounded-2xl border transition-all flex items-start gap-2.5 ${
                    isSelected
                      ? "bg-[#111116] border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/30"
                      : "bg-[#0c0c10] border-white/5 hover:bg-[#111116] hover:border-white/15"
                  }`}
                >
                  <div className="p-1.5 rounded-xl bg-[#020203] border border-white/10 shrink-0">
                    {getScriptIcon(script.icon)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white truncate">{script.name}</p>
                      <span className="text-[9px] px-1.5 py-0.2 bg-[#16161e] text-slate-400 rounded-md font-medium border border-white/5">
                        {script.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-snug">
                      {script.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Code Editor & Console */}
          <div className="col-span-2 flex flex-col bg-[#040406] overflow-hidden">
            {/* Editor Action Bar */}
            <div className="px-4 py-2 bg-[#08080a] border-b border-white/10 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                <span className="font-mono text-slate-200 font-semibold">{selectedScript.name}</span>
              </div>

              {/* Scope Switch & Actions */}
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-[#020203] border border-white/10 rounded-xl p-0.5 text-[11px]">
                  <button
                    onClick={() => setIsServerScope(true)}
                    className={`px-2.5 py-0.5 rounded-lg font-bold transition-all ${
                      isServerScope
                        ? "bg-cyan-500 text-slate-950 font-extrabold shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Server Script
                  </button>
                  <button
                    onClick={() => setIsServerScope(false)}
                    className={`px-2.5 py-0.5 rounded-lg font-bold transition-all ${
                      !isServerScope
                        ? "bg-cyan-500 text-slate-950 font-extrabold shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    Local Script
                  </button>
                </div>

                <button
                  onClick={handleCopyCode}
                  className="p-1.5 rounded-xl bg-[#111116] hover:bg-[#16161e] border border-white/10 text-slate-300 transition-colors"
                  title="Kodni nusxalash"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Code Textarea / Monaco style */}
            <div className="flex-1 relative font-mono text-xs overflow-hidden">
              <textarea
                id="textarea-lua-script"
                value={currentCode}
                onChange={(e) => setCurrentCode(e.target.value)}
                spellCheck={false}
                className="w-full h-full p-4 bg-[#040406] text-cyan-200 font-mono text-[12px] leading-relaxed resize-none focus:outline-none custom-scrollbar border-0 selection:bg-cyan-800/40"
              />
            </div>

            {/* Run Button Bar */}
            <div className="p-3 bg-[#08080a] border-t border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                <span>
                  Rejim: <strong className="text-white">{isServerScope ? "Server (Hamma ko'radi)" : "Lokal (Faqat sizda)"}</strong>
                </span>
              </div>

              <button
                id="btn-execute-lua-script"
                onClick={handleExecute}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 rounded-xl text-xs font-black flex items-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.35)] active:scale-95 transition-all"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Skriptni Ishga Tushirish (Execute)</span>
              </button>
            </div>

            {/* Live Terminal / Console */}
            <div className="h-32 bg-[#020203] border-t border-white/10 p-3 font-mono text-[11px] overflow-y-auto flex flex-col justify-between custom-scrollbar">
              <div className="flex items-center justify-between text-slate-500 pb-1 border-b border-white/5 text-[10px] uppercase font-bold">
                <span className="flex items-center gap-1.5 text-slate-400">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Output Console</span>
                </span>
                <button
                  onClick={handleClearLogs}
                  className="hover:text-slate-300 flex items-center gap-1 transition-colors"
                  title="Tozalash"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Tozalash</span>
                </button>
              </div>

              <div className="space-y-1 mt-2 flex-1 overflow-y-auto">
                {consoleLogs.map((log, index) => (
                  <div
                    key={index}
                    className={
                      log.includes("muvaffaqiyatli")
                        ? "text-emerald-400"
                        : log.includes("SERVER")
                        ? "text-cyan-300"
                        : "text-slate-400"
                    }
                  >
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
