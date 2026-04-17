import { UserCircle, PlusCircle, RefreshCw, Search, ScanEye, LogOut, Home, ClipboardList } from 'lucide-react';
import { SidebarItem } from './sidebaritem';
import "./estilo.css"

export default function Sidebar() {
  return (
    <aside className="sidebar-container">
      <div className="sidebar-top">
      <SidebarItem icon={Home} href="/dashboard" label="Início" />
        <SidebarItem icon={UserCircle} href="/usuario" label ="Login"/>
        <SidebarItem icon={PlusCircle} href="/cadastro" label = "Cadastrar" />
        <SidebarItem icon={RefreshCw} href="/atualizar" label = "Atualizar cadastro" />        
        <SidebarItem icon={ScanEye} href="/visualizar" label = "Visualizar" />
        <SidebarItem icon={ClipboardList} href="/listar" label = "Listar todos" />
        <SidebarItem icon={LogOut} href="/sair" label = "Logout" />
      </div>
    </aside>
  );
}