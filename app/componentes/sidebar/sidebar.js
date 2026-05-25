"use client";

import React, { useState, useEffect } from 'react';
import { 
  UserCircle, PlusCircle, RefreshCw, ScanEye, FileUp,
  LogOut, Home, ClipboardList, FileBarChart2, Trash2 
} from 'lucide-react';
import { SidebarItem } from './sidebaritem';
import { useRouter } from 'next/navigation';

export default function Sidebar() {
  const [estaLogado, setEstaLogado] = useState(false);
  const router = useRouter();

  useEffect(() => {    
    const usuario = localStorage.getItem('usuario_logado');
    setEstaLogado(!!usuario);
  }, []);

  return (
    <aside className="sidebar-container">
      <div className="sidebar-top">
        <SidebarItem icon={Home} href="/dashboard" label="Início" />        
        {!estaLogado ? (          
          <SidebarItem icon={UserCircle} href="/usuario" label="Login" />
        ) : (          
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
            <SidebarItem icon={FileUp} href="/importador" label="Importar dados" />
          </>
        )}
      </div>
    </aside>
  );
}