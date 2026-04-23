"use client";

import React, { useState, useEffect } from 'react';
import { Trash2, Search, AlertTriangle, Archive, History } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';

export default function Excluir() {
  const [pdsBusca, setPdsBusca] = useState('');
  const [demanda, setDemanda] = useState(null);
  const [chaveOriginal, setChaveOriginal] = useState('');
  const [usuarioLogado, setUsuarioLogado] = useState('Sistema');
  const [abaAtual, setAbaAtual] = useState('busca'); // 'busca' ou 'lixeira'
  const [excluidos, setExcluidos] = useState([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const nome = localStorage.getItem('usuario_logado');
      if (nome) setUsuarioLogado(nome);
      carregarExcluidos();
    }
  }, []);

  const carregarExcluidos = () => {
    const chaves = Object.keys(localStorage);
    const lista = chaves
      .filter(key => key.startsWith('demanda_'))
      .map(key => JSON.parse(localStorage.getItem(key)))
      .map(dado => Array.isArray(dado) ? dado[dado.length - 1] : dado)
      .filter(item => item.situacao === 'EXCLUÍDO');
    setExcluidos(lista);
  };

  const handleBuscar = () => {
    if (!pdsBusca) return alert("Insira o número do PDS.");
    const chaves = Object.keys(localStorage);
    const chaveEncontrada = chaves.find(key => {
      if (key.startsWith('demanda_')) {
        const dado = JSON.parse(localStorage.getItem(key));
        const item = Array.isArray(dado) ? dado[dado.length - 1] : dado;
        return String(item.pdsdigidata) === String(pdsBusca) && item.situacao !== 'EXCLUÍDO';
      }
      return false;
    });

    if (chaveEncontrada) {
      const dado = JSON.parse(localStorage.getItem(chaveEncontrada));
      setDemanda(Array.isArray(dado) ? dado[dado.length - 1] : dado);
      setChaveOriginal(chaveEncontrada);
    } else {
      alert("PDS não encontrado ou já excluído.");
      setDemanda(null);
    }
  };

  const handleExcluirLogico = () => {
    if (window.confirm(`Arquivar PDS #${demanda.pdsdigidata}? Ele irá para a lixeira.`)) {
      const dadoRaw = localStorage.getItem(chaveOriginal);
      let historico = JSON.parse(dadoRaw);
      const novosDados = { 
        ...demanda, 
        situacao: 'EXCLUÍDO', 
        excluidoEm: new Date().toLocaleString(),
        excluidoPor: usuarioLogado 
      };

      const final = Array.isArray(historico) ? [...historico, novosDados] : [historico, novosDados];
      localStorage.setItem(chaveOriginal, JSON.stringify(final));
      
      alert("Demanda enviada para a lixeira.");
      setDemanda(null);
      setPdsBusca('');
      carregarExcluidos();
      setAbaAtual('lixeira');
    }
  };

  return (
    <div className="container-geral">
      <Sidebar />
      <main className="main-layout">
        <section className="coluna-cadastro">
          <header className="page-header">
            <h1>Gerenciar Exclusões</h1>
            <p>Usuário(a): <span className="usuario-badge-top">{usuarioLogado}</span></p>
          </header>

          <div className="abas-container">
            <button className={`aba-btn ${abaAtual === 'busca' ? 'ativa' : ''}`} onClick={() => setAbaAtual('busca')}>
              <Search size={16} /> Buscar e Excluir
            </button>
            <button className={`aba-btn ${abaAtual === 'lixeira' ? 'ativa' : ''}`} onClick={() => setAbaAtual('lixeira')}>
              <History size={16} /> Ver Lixeira ({excluidos.length})
            </button>
          </div>

          {abaAtual === 'busca' ? (
            <div className="formulario-demanda animate-in">
              <div className="grid-form">
                <div className="campo campo-cheio">
                  <label>Número PDS para arquivar:</label>
                  <div className="busca-unificada">
                    <input type="text" value={pdsBusca} onChange={(e) => setPdsBusca(e.target.value)} placeholder="Ex: 95260" />
                    <button type="button" className="btn-salvar" onClick={handleBuscar}><Search size={18}/> Buscar</button>
                  </div>
                </div>
              </div>

              {demanda && (
                <div className="resultado-exclusao-card">
                  <div className="alerta-danger">
                    <AlertTriangle size={20} /> <span>Confirme os dados antes de arquivar</span>
                  </div>
                  <div className="grid-form">
                    <div className="campo"><label>PDS:</label><p><strong>#{demanda.pdsdigidata}</strong></p></div>
                    <div className="campo"><label>Cliente:</label><p>{demanda.cliente}</p></div>
                    <div className="campo campo-cheio"><label>Analista:</label><p>{demanda.responsavel || '-'}</p></div>
                  </div>
                  <button type="button" className="btn-excluir-final" onClick={handleExcluirLogico}>
                    <Archive size={18}/> ARQUIVAR NA LIXEIRA
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="formulario-demanda animate-in">
              <table className="tabela-excluidos">
                <thead>
                  <tr>
                    <th>PDS</th>
                    <th>Cliente</th>
                    <th>Excluído por</th>
                    <th>Data</th>
                  </tr>
                </thead>
                <tbody>
                  {excluidos.map(item => (
                    <tr key={item.pdsdigidata}>
                      <td>#{item.pdsdigidata}</td>
                      <td>{item.cliente}</td>
                      <td>{item.excluidoPor}</td>
                      <td>{item.excluidoEm}</td>
                    </tr>
                  ))}
                  {excluidos.length === 0 && <tr><td colSpan="4" style={{textAlign:'center', padding:'20px'}}>Lixeira vazia.</td></tr>}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="coluna-recentes">
          <div className="card-recente">
            <h2>Auditoria</h2>
            <p style={{fontSize:'13px', color:'#666', marginTop:'10px'}}>
              Registros excluídos não somem do sistema, apenas ficam ocultos do Dashboard principal.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}