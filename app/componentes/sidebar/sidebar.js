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
  // 👇 NOVO: Estado para controlar se o usuário logado tem permissão de escrita (Glaucia)
  const [podeEditar, setPodeEditar] = useState(false);
  const router = useRouter();

  useEffect(() => {    
    const usuario = localStorage.getItem('usuario_logado');
    const permissao = localStorage.getItem('permite_editar');
    
    setEstaLogado(!!usuario);
    // Só permite editar se a flag for exatamente 'true'
    setPodeEditar(permissao === 'true');
  }, []);

  return (
    <aside className="sidebar-container">
      <div className="sidebar-top">
        <SidebarItem icon={Home} href="/dashboard" label="Início" />        
        {!estaLogado ? (          
          <SidebarItem icon={UserCircle} href="/usuario" label="Login" />
        ) : (          
          <>
            {/* 👇 TRAVA DE SEGURANÇA: O botão Cadastrar só renderiza se podeEditar for true */}
            {podeEditar && (
              <SidebarItem icon={PlusCircle} href="/cadastro" label="Cadastrar" />
            )}
            
            {/*<SidebarItem icon={RefreshCw} href="/atualizar" label="Atualizar" />        */}
            {/*<SidebarItem icon={ScanEye} href="/visualizar" label="Visualizar" />*/}
            <SidebarItem icon={ClipboardList} href="/listar" label="Listar todos" />
            {/*<SidebarItem icon={Trash2} href="/excluir" label="Excluir registro" />*/}
            <SidebarItem icon={FileBarChart2} href="/sgat" label="SGAT" />
            
            {/* Ajustado para limpar todo o lixo do localStorage ao sair */}
            <div onClick={() => { 
              localStorage.removeItem('usuario_logado'); 
              localStorage.removeItem('permite_editar'); 
              window.location.reload(); 
            }}>
               <SidebarItem icon={LogOut} href="#" label="Sair" />
            </div>
            {/*<SidebarItem icon={FileUp} href="/importador" label="Importar dados" />*/}
          </>
        )}
      </div>
    </aside>
  );
}