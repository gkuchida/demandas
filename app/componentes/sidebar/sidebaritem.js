"use client"; // Garante que o Next.js trate este arquivo como Client Component

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home, ListPlus, PlusCircle } from 'lucide-react'; // Importei alguns ícones de exemplo
import "./estilo.css";

// --- SEU COMPONENTE DE ITEM (Mantido e Ajustado) ---
export function SidebarItem({ icon: Icon, href, label }) {
  return (
    <Link
      href={href}      
      className="text-slate-400 hover:text-white p-3 rounded-lg hover:bg-slate-700 transition-all duration-200 flex items-center justify-center group relative"          
    >
      {Icon && <Icon size={28} />}      
      <span className="tooltip-text">{label}</span>
    </Link>
  );
}

// --- NOVO: COMPONENTE PRINCIPAL DA SIDEBAR ---
export default function Sidebar() {
  const [podeEditar, setPodeEditar] = useState(false);

  useEffect(() => {
    // Busca a flag de permissão salva no momento do Login
    const permissao = localStorage.getItem('permite_editar');
    
    // Se for 'true', atualiza o estado para liberar os botões de cadastro
    if (permissao === 'true') {
      setPodeEditar(true);
    }
  }, []);

  return (
    <aside className="sidebar-container" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', background: '#1e293b', height: '100vh', width: '80px', alignItems: 'center' }}>
      
      {/* Item visível para TODOS os usuários */}
      <SidebarItem icon={Home} href="/dashboard" label="Dashboard" />
      
      {/* Item visível para TODOS os usuários */}
      <SidebarItem icon={ListPlus} href="/listar" label="Demandas" />

      {/* 👇 TRAVA DE SEGURANÇA: O botão de Cadastrar só aparece se for a Glaucia (podeEditar === true) */}
      {podeEditar && (
        <SidebarItem icon={PlusCircle} href="/cadastrar" label="Cadastrar Demanda" />
      )}

    </aside>
  );
}