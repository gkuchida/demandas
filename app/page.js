'use client'
import Image from "next/image";
import Main from "./componentes/layout/layout";
import { ClerkProvider } from "@clerk/react";
import Sidebar from "./componentes/sidebar/sidebar";

export default function Home() {
  return (
    
    <Main>    
      <Sidebar></Sidebar>
      </Main>        
    
    
  );
}
