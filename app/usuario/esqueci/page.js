"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, ArrowLeft } from 'lucide-react';
import './estilo.css'; 

export default function EsqueciSenha() {
  const [email, setEmail] = useState('');
  const [enviado, setEnviado] = useState(false);
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Enviando recuperação para:", email);
    // Aqui simulamos o envio
    setEnviado(true);
  };

  return (
    <div className="login-wrapper">
      <div className="login-box">
        {!enviado ? (
          <>
            <header className="login-header">
              <h1>Recuperar Senha</h1>
              <p>Informe seu e-mail para receber as instruções.</p>
            </header>

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>E-mail</label>
                <div className="input-field">
                  <Mail size={20} />
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Digite seu e-mail" 
                    required 
                  />
                </div>
              </div>

              <button type="submit" className="btn-entrar">Enviar nova senha</button>
            </form>
          </>
        ) : (
          <div style={{ textAlign: 'center' }}>
            <h2 style={{ color: '#22c55e' }}>E-mail enviado!</h2>
            <p style={{ margin: '15px 0', color: '#64748b' }}>
              Verifique sua caixa de entrada para redefinir sua senha.
            </p>
            <button onClick={() => router.push('/usuario')} className="btn-entrar">
              Voltar ao Login
            </button>
          </div>
        )}

        <button 
          onClick={() => router.back()} 
          style={{ background: 'none', border: 'none', marginTop: '20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b' }}
        >
          <ArrowLeft size={16} /> Voltar
        </button>
      </div>
    </div>
  );
}