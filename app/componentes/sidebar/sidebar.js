"use client";

import React, { useState, useEffect } from 'react';
import { 
  UserCircle, PlusCircle, RefreshCw, ScanEye, 
  LogOut, Home, ClipboardList, FileBarChart2, Trash2 
} from 'lucide-react';
import { SidebarItem } from './sidebaritem';
import { useRouter } from 'next/navigation';

export default function Sidebar() {
  const [estaLogado, setEstaLogado] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Essa função roda assim que a página carrega
    const usuario = localStorage.getItem('usuario_logado');
    setEstaLogado(!!usuario); // Se 'usuario' for null, vira false. Se tiver texto, vira true.
  }, []);

  return (
    <aside className="sidebar-container">
      <div className="sidebar-top">
        <SidebarItem icon={Home} href="/dashboard" label="Início" />

        {/* LOGICA CONDICIONAL */}
        {!estaLogado ? (
          // Se NÃO está logado, mostra o botão de Login
          <SidebarItem icon={UserCircle} href="/usuario" label="Login" />
        ) : (
          // Se ESTÁ logado, mostra o restante
          <>
            <SidebarItem icon={PlusCircle} href="/cadastro" label="Cadastrar" />
            <SidebarItem icon={RefreshCw} href="/atualizar" label="Atualizar" />        
            <SidebarItem icon={ScanEye} href="/visualizar" label="Visualizar" />
            <SidebarItem icon={ClipboardList} href="/listar" label="Listar todos" />
            <SidebarItem icon={Trash2} href="/excluir" label="Excluir registro" />
            <SidebarItem icon={FileBarChart2} href="/sgat" label="SGAT" />
            <div onClick={() => { localStorage.removeItem('usuario_logado'); window.location.reload(); }}>
               <SidebarItem icon={LogOut} href="#" label="Sair" />
            </div>
          </>
        )}
      </div>
    </aside>
  );
}