"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User } from 'lucide-react';
import './estilo.css';

export default function Login() {
  const [usuario, setUsuario] = useState('');
  const router = useRouter();

  const handleLogin = (e) => {
    e.preventDefault();
    
    // Normaliza o texto para evitar problemas com letras maiúsculas ou espaços extras
    const usuarioFormatado = usuario.trim().toLowerCase();
    
    // 1. Define se o usuário tem permissão total (cadastrar e atualizar)
    const eGlaucia = usuarioFormatado === 'glaucia';

    // 2. Salva o nome original do usuário e o nível de permissão no localStorage
    localStorage.setItem('usuario_logado', usuario);
    localStorage.setItem('permite_editar', eGlaucia ? 'true' : 'false');
    
    console.log(`Usuário logado: ${usuario} | Permissão de edição: ${eGlaucia}`);
    
    // 3. Redireciona para o dashboard
    router.push('/dashboard');
    
    // 4. Força um refresh rápido para a Sidebar atualizar os botões baseada na permissão
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <header className="login-header">
          <h1>SCD</h1>
          <p>Sistema de Controle de Demandas</p>
        </header>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Usuário</label>
            <div className="input-field">
              <User size={20} />
              <input 
                type="text" 
                placeholder="Digite seu usuário" 
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                required 
              />
            </div>
          </div>         

          <button type="submit" className="btn-entrar">
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}