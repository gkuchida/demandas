"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import './estilo.css';

export default function Login() {
  const [usuario, setUsuario] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = (e) => {
    e.preventDefault();
    
    // 1. Salva o nome do usuário no localStorage
    localStorage.setItem('usuario_logado', usuario);
    
    // 2. Redireciona para o dashboard
    router.push('/dashboard');
    
    // 3. Força um refresh rápido para a Sidebar atualizar os botões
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