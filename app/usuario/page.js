"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, Eye, EyeOff } from 'lucide-react';
import './estilo.css';

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = (e) => {
    e.preventDefault();    
    router.push('/dashboard');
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
              <input type="text" placeholder="Digite seu usuário" required />
            </div>
          </div>

          <div className="input-group">
            <label>Senha</label>
            <div className="input-field">
              <Lock size={20} />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Digite sua senha" 
                required 
              />
              <button 
                type="button" 
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="login-options">
            <a href="/usuario/esqueci" className="forgot-password">Esqueci minha senha</a>
          </div>

          <button type="submit" className="btn-entrar">
            Entrar
          </button>
        </form>
      </div>
    </div>
  );
}