import Link from 'next/link';
import "./estilo.css";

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