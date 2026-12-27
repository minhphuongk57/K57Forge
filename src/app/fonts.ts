import { Anybody, Instrument_Sans, JetBrains_Mono } from "next/font/google";

const display = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-anybody" });
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body" });
const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", preload: false });

export const fontVariables = `${display.variable} ${body.variable} ${code.variable}`;
