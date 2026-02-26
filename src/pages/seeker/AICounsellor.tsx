import React, { useState, useRef, useEffect } from "react";
import { chat } from "@/services/aiService";
import type { ChatMessage } from "@/types";
import { Phone, Mic, StopCircle, Send, Loader2 } from "lucide-react";

const WATSON_SYSTEM = `You are Watson, a warm and empathetic AI career counsellor. You help job seekers with career guidance, dealing with job search anxiety, interview preparation, and professional development. You speak in a supportive, encouraging tone. Start conversations by introducing yourself briefly and asking how you can help.`;

export default function AICounsellor() {
  const [inSession, setInSession] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  const startSession = async () => {
    setInSession(true);
    setLoading(true);
    try {
      const firstMsg: ChatMessage = { id: "1", role: "user", text: "Introduce yourself as Watson briefly and ask how you can help." };
      const response = await chat([firstMsg], WATSON_SYSTEM);
      const aiMsg: ChatMessage = { id: crypto.randomUUID(), role: "assistant", text: response };
      setMessages([aiMsg]);
      speak(response);
    } catch {
      setMessages([{ id: "err", role: "assistant", text: "Hello! I'm Watson, your AI career counsellor. How can I help you today?" }]);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    try {
      const response = await chat(newMessages, WATSON_SYSTEM);
      const aiMsg: ChatMessage = { id: crypto.randomUUID(), role: "assistant", text: response };
      setMessages((prev) => [...prev, aiMsg]);
      speak(response);
    } catch {
      setMessages((prev) => [...prev, { id: "err", role: "assistant", text: "I'm sorry, I had trouble processing that. Could you try again?" }]);
    } finally {
      setLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.onresult = (e: any) => {
      const text = e.results[0][0].transcript;
      setIsListening(false);
      sendMessage(text);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  if (!inSession) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 animate-fade-in">
        <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <Phone className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground mb-3">AI Career Counsellor</h1>
        <p className="text-muted-foreground mb-8">
          Meet Watson — your AI-powered career counsellor. Get personalized guidance through voice or text.
        </p>
        <button
          onClick={startSession}
          className="bg-primary text-primary-foreground px-8 py-3 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          Join Session
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in flex flex-col h-[calc(100vh-8rem)]">
      <h1 className="text-xl font-bold text-foreground mb-4">Session with Watson</h1>

      <div className="flex-1 bg-card border border-border rounded-2xl overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
              msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-accent text-foreground"
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-accent rounded-2xl px-4 py-2.5 text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Watson is thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="flex items-center gap-2 mt-4">
        <button
          onClick={toggleListening}
          className={`p-3 rounded-xl transition-colors ${
            isListening ? "bg-destructive text-destructive-foreground" : "bg-accent text-foreground hover:bg-accent/80"
          }`}
        >
          {isListening ? <StopCircle className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage(input)}
          placeholder="Type or use voice..."
          className="flex-1 bg-card border border-border rounded-xl px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || loading}
          className="p-3 rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
