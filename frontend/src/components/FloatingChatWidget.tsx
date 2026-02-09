"use client";

import React, { useState } from "react";
import { Chatbot } from "./chatbot/Chatbot";

interface FloatingChatWidgetProps {
  onTasksUpdate?: (tasks: any[]) => void;
}

const FloatingChatWidget: React.FC<FloatingChatWidgetProps> = ({
  onTasksUpdate,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // 🔐 USER ID GETTER (same logic, cleaned)
  const getUserId = () => {
    if (typeof window === "undefined") return null;

    try {
      const userStr = localStorage.getItem("better-auth-user");
      if (userStr) {
        const user = JSON.parse(userStr);
        if (user?.id) return user.id;
      }

      const token = localStorage.getItem("better-auth-token");
      if (token) {
        const payload = JSON.parse(atob(token.split(".")[1]));
        return payload?.sub ?? null;
      }
    } catch (err) {
      console.error("User ID error:", err);
    }

    return null;
  };

  const userId = getUserId();

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* 🔵 CHAT WINDOW */}
      {isOpen && (
        <div className="w-96 h-[520px] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden animate-fadeIn transition-all duration-300">
          {/* HEADER */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 backdrop-blur-sm rounded-full p-1.5">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                  />
                </svg>
              </div>
              <h3 className="font-semibold">AI Todo Assistant</h3>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white/20 rounded-full p-1.5 transition-all duration-200 flex items-center justify-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          {/* BODY */}
          <div className="flex-1 overflow-y-auto p-3 bg-gray-50 dark:bg-gray-800/50">
            {userId ? (
              <Chatbot userId={userId} onTasksUpdate={onTasksUpdate} />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500 dark:text-gray-400 text-sm text-center px-6">
                Please login to use the AI Todo Assistant.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 🟢 FLOATING BUTTON */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-full shadow-xl hover:scale-110 transition-all duration-300 flex items-center justify-center animate-pulse"
          aria-label="Open chat"
        >
          <svg
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

export default FloatingChatWidget;
