"use client"
import { ClerkProvider } from "@clerk/react";
import Main from "./componentes/layout/layout";
import Sidebar from "./componentes/sidebar/sidebar";
import "./globals.css";

export default function RootLayout({ children }) {
    return (
      <html lang="en">
        <head>
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200" />
          <link rel="stylesheet" href="./globals.css" />
        </head>
        <body>
            <ClerkProvider>

          <Main>
            <Sidebar></Sidebar>
            {children}                 
          </Main>
            </ClerkProvider>
        </body>
      </html>
    );
  }