/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * NEURA AI Conversational Copilot & Route Intelligence Assistant Drawer
 * Professional Thematic White Palette
 */

import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Navigation,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { apiClient } from '../../services/api';
import { ChatMessage } from '../../types';

interface CopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateToRoute: (source: string, dest: string) => void;
}

export const CopilotDrawer: React.FC<CopilotDrawerProps> = ({
  isOpen,
  onClose,
  onNavigateToRoute,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'WELCOME_MSG',
      sender: 'NEURA_AI',
      text: `**NEURA AI Operations Intelligence Ready.**
I provide real-time tactical routing, deterministic risk scoring, weather corridor diagnostics, and emergency incident intelligence across Assam.

Try asking:
• *"Best route from Guwahati to Tezpur avoiding flood zones?"*
• *"Explain risk score difference between NH-27 and NH-15."*
• *"Current status of Kolia Bhomora Bridge telemetry?"*`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || inputText;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `USER_${Date.now()}`,
      sender: 'USER',
      text: textToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!queryText) setInputText('');
    setIsLoading(true);

    try {
      const reply = await apiClient.sendChatMessage(textToSend);
      setMessages((prev) => [...prev, reply]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ERR_${Date.now()}`,
          sender: 'NEURA_AI',
          text: 'Unable to connect to intelligence daemon. Fallback: Recommended corridor for Guwahati -> Tezpur is NH-27 (Risk Score: 18/100).',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-lg bg-white border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-200">
          {/* Top Bar */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-xs">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                  NEURA AI Tactical Copilot
                  <span className="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-blue-50 border border-blue-200 text-blue-700">
                    GEMINI-POWERED
                  </span>
                </h3>
                <p className="text-[10px] font-mono text-slate-500 font-medium">GROUNDED IN DETERMINISTIC ASSAM SCORING ENGINE</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.map((msg) => {
              const isAi = msg.sender === 'NEURA_AI';

              return (
                <div key={msg.id} className={`flex flex-col ${isAi ? 'items-start' : 'items-end'}`}>
                  <div className="flex items-center space-x-1.5 mb-1 px-1 text-[10px] font-mono text-slate-500 font-medium">
                    {isAi ? (
                      <>
                        <Bot className="w-3 h-3 text-blue-600" />
                        <span className="text-blue-700 font-bold">NEURA INTELLIGENCE</span>
                      </>
                    ) : (
                      <>
                        <span className="text-slate-600 font-semibold">OPERATOR</span>
                        <User className="w-3 h-3 text-slate-500" />
                      </>
                    )}
                    <span>• {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>

                  <div
                    className={`max-w-[90%] p-3.5 rounded-xl text-xs leading-relaxed ${
                      isAi
                        ? 'bg-white border border-slate-200 text-slate-800 shadow-xs font-sans'
                        : 'bg-blue-600 text-white shadow-xs'
                    }`}
                  >
                    <div className="whitespace-pre-line">{msg.text}</div>

                    {/* Structured Action Trigger if available */}
                    {msg.structuredData?.type === 'ROUTE_SUGGESTION' && (
                      <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-slate-50 p-2 rounded-lg border border-slate-200">
                          <div>
                            <span className="text-slate-500 block text-[9px] font-medium">DETERMINISTIC RISK</span>
                            <span className="text-emerald-700 font-bold text-xs">{msg.structuredData.riskScore}/100</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block text-[9px] font-medium">ACCESSIBILITY SCORE</span>
                            <span className="text-blue-700 font-bold text-xs">{msg.structuredData.accessibilityScore}/100</span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            if (msg.structuredData?.source && msg.structuredData?.destination) {
                              onNavigateToRoute(msg.structuredData.source, msg.structuredData.destination);
                              onClose();
                            }
                          }}
                          className="w-full flex items-center justify-center space-x-1.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-xs"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>Load {msg.structuredData.source} ➔ {msg.structuredData.destination} in Route Planner</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center space-x-2 text-xs font-mono text-blue-700 p-2 bg-blue-50 rounded-lg border border-blue-200 font-medium">
                <Sparkles className="w-3.5 h-3.5 animate-spin text-blue-600" />
                <span>Synthesizing corridor telemetry & deterministic risk vectors...</span>
              </div>
            )}
          </div>

          {/* Suggestion Chips */}
          <div className="px-4 py-2 bg-white border-t border-slate-200 flex items-center space-x-2 overflow-x-auto text-[11px] font-mono">
            <span className="text-slate-500 shrink-0 font-medium">Prompts:</span>
            <button
              onClick={() => handleSend('Fastest route Guwahati to Tezpur avoiding waterlogging')}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition font-medium"
            >
              Guwahati ➔ Tezpur
            </button>
            <button
              onClick={() => handleSend('Explain risk score factors for NH-15 Northern Bank')}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition font-medium"
            >
              Explain NH-15 Risk
            </button>
            <button
              onClick={() => handleSend('Check Kolia Bhomora Bridge flood telemetry')}
              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 whitespace-nowrap transition font-medium"
            >
              Kolia Bhomora Bridge
            </button>
          </div>

          {/* Bottom Chat Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3.5 bg-slate-50 border-t border-slate-200 flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask NEURA AI about any corridor, risk score, or logistics asset..."
              className="flex-1 px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 font-mono"
            />
            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="p-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

