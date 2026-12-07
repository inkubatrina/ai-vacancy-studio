import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";

import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AI Vacancy Studio — генератор вакансий с ИИ",
  description:
    "Портфолио-проект: генератор вакансий для hh.ru с ИИ, экспортом и локальным чекером качества.",
  authors: [{ name: "inkubatrina" }],
  keywords: ["AI", "вакансии", "hh.ru", "Next.js", "OpenAI", "Ollama", "портфолио"],
  openGraph: {
    title: "AI Vacancy Studio",
    description:
      "Опишите роль — получите готовую вакансию для hh.ru. Демо-режим работает без ключей.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ru"
      className={`${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
