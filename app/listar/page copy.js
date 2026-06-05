"use client";

import React, { useState, useEffect } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';

export default function Listar() {
  const [demandasReais, setDemandasReais] = useState([]);
  const [busca, setBusca] = useState(''); 
  const [loading, setLoading] = useState(true);
  const [itemSelecionado, setItemSelecionado] = useState(null);

  useEffect(() => {
    const carregarDadosDoBanco = async () => {
      setLoading(true);
      try {
        const resposta = await fetch('http://10.15.22.19:2000/');
        if (!resposta.ok) throw new Error(`Erro na API: ${resposta.status}`);

        const dadosDoBanco = await resposta.json();

        if (Array.isArray(dadosDoBanco)) {
          // 1. Padronização de todas as chaves do banco para minúsculo
          const dadosNormalizados = dadosDoBanco.map(item => {
            const itemFormatado = {};
            for (let chave in item) {
              itemFormatado[chave.toLowerCase()] = item[chave];
            }
            return itemFormatado;
          });

          // 2. ORDENAÇÃO MODIFICADA: Do maior para o menor com base no PDS Digidata
          dadosNormalizados.sort((a, b) => {
            const pdsA = String(a.pdsdigidata || '').trim();
            const pdsB = String(b.pdsdigidata || '').trim();
            
            // Compara de forma decrescente (b - a) para garantir que o maior fique no topo
            return pdsB.localeCompare(pdsA, undefined, { numeric: true, sensitivity: 'base' });
          });

          setDemandasReais(dadosNormalizados);
        }
      } catch (erro) {
        console.error("Erro ao carregar dados do banco:", erro);
      } finally {
        setLoading(false);
      }
    };

    carregarDadosDoBanco();
  }, []);

  const filtradasETestadas = demandasReais.filter(item => {
    const termo = busca.toLowerCase().trim();
    if (!termo) return true;

    return (
      String(item.pdsdigidata || '').toLowerCase().includes(termo) ||
      String(item.cliente || '').toLowerCase().includes(termo) ||
      String(item.responsavel || '').toLowerCase().includes(termo) ||
      String(item.estado || '').toLowerCase().includes(termo) ||
      String(item.situacao || '').toLowerCase().includes(termo) ||
      String(item.observacao || '').toLowerCase().includes(termo)
    );
  });

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '--' || dataStr === '-') return '--';
    if (dataStr.includes('/')) return dataStr.split('T')[0];

    if (dataStr.includes('-')) {
      const apenasData = dataStr.split('T')[0];
      const partes = apenasData.split('-');
      if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
      }
    }
    return dataStr;
  };

  const obterClasseBadge = (situacao) => {
    const texto = String(situacao || '').toLowerCase();
    if (texto.includes('novo')) return 'novo';
    if (texto.includes('atrasado')) return 'atrasado';
    if (texto.includes('resolvido')) return 'resolvido';
    if (texto.includes('homologa')) return 'homologacao';
    return 'padrao';
  };

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      
      <main className="lista-wrapper">
        <header className="lista-header">
          <div className="titulo-secao">
            <h1>Todas as demandas</h1>
            <span style={{ fontSize: '12px', color: '#64748b', display: 'block', marginTop: '4px' }}>
              {filtradasETestadas.length} itens listados
            </span>
          </div>
          
          <div className="input-busca">
            <Search size={16} style={{ color: '#64748b' }} />
            <input 
              type="text"
              placeholder="Buscar por PDS, Cliente, Analista..." 
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              disabled={loading}
            />
          </div>
        </header>

        <div className="painel-split">
          
          {/* LADO ESQUERDO: Painel de Listagem Ordenada (40%) */}
          <section className="tabela-container-master">
            
            {/* Cabeçalho fixo da lista */}
            <div className="lista-colunas-header">
              <span>PDS Digidata</span>
              <span style={{ textAlign: 'right' }}>Situação</span>
            </div>

            {/* Rolagem dos Cards */}
            <div className="scroll-cards-container">
              {loading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                  <Loader2 className="animate-spin" size={24} style={{ margin: '0 auto 10px auto', color: '#2563eb' }} />
                  <p style={{ fontSize: '13px' }}>Carregando demandas...</p>
                </div>
              ) : filtradasETestadas.length > 0 ? (
                filtradasETestadas.map((item) => {
                  const estaAtivo = itemSelecionado?.anotacao_id === item.anotacao_id;
                  return (
                    <div 
                      key={item.anotacao_id}
                      className={`card-demanda ${estaAtivo ? 'linha-ativa' : ''}`}
                      onClick={() => setItemSelecionado(item)}
                    >
                      {/* Linha 1: Nome da demanda alinhado à esquerda */}
                      <div className="card-demanda-nome">
                        {item.pdsdigidata}
                      </div>
                      {/* Linha 2: Situação alinhada à direita */}
                      <div className="card-demanda-footer">
                        <span className={`badge-situacao ${obterClasseBadge(item.situacao)}`}>
                          {item.situacao || 'Sem situação'}
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <p style={{ textAlign: 'center', padding: '20px', color: '#64748b', fontSize: '13px' }}>
                  Nenhuma demanda localizada.
                </p>
              )}
            </div>
          </section>

          {/* LADO DIREITO: Painel de detalhes (60%) */}
          {itemSelecionado && (
            <aside className="painel-detalhes">
              <div className="detalhes-header">
                <h2>Detalhes da Demanda</h2>
                <button className="btn-fechar-detalhe" onClick={() => setItemSelecionado(null)}>
                  <X size={20} />
                </button>
              </div>

              <div className="detalhes-conteudo-lista">
                
                <div className="detalhes-item">
                  <label>Nome da Demanda (PDS)</label>
                  {/* BOTÃO DE ATUALIZAR */}
                <button 
                  onClick={() => router.push(`/atualizar?pds=${dadosGerais?.pdsdigidata}`)}
                  className="btn-atualizar-acao"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: '#2563eb',
                    color: '#ffffff',
                    border: 'none',
                    padding: '8px 14px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    boxShadow: '0 2px 4px rgba(37, 99, 235, 0.2)',
                    transition: 'background-color 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1d4ed8'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563eb'}
                >
                  <RefreshCw size={14} />
                  <span>Atualizar Andamento</span>
                </button>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', lineHeight: '1.4' }}>
                    {itemSelecionado.pdsdigidata}
                  </div>
                </div>

                <div className="detalhes-item">
                  <label>Situação</label>
                  <div>
                    <span className={`badge-situacao ${obterClasseBadge(itemSelecionado.situacao)}`} style={{ fontSize: '12px', padding: '5px 14px' }}>
                      {itemSelecionado.situacao || '-'}
                    </span>
                  </div>
                </div>

                <div className="detalhes-linha-grid">
                  <div className="detalhes-item">
                    <label>Estado</label>
                    <span>{itemSelecionado.estado || '-'}</span>
                  </div>
                  <div className="detalhes-item">
                    <label>Data de Abertura</label>
                    <span>{formatarData(itemSelecionado.abertura || itemSelecionado.pdsabertoem || '-')}</span>
                  </div>
                </div>

                <div className="detalhes-linha-grid">
                  <div className="detalhes-item">
                    <label>Responsável</label>
                    <span>{itemSelecionado.responsavel || '-'}</span>
                  </div>
                  <div className="detalhes-item">
                    <label>Quantidade de Testes</label>
                    <span>{itemSelecionado.testes || 0}</span>
                  </div>
                </div>

                <div className="detalhes-linha-grid">
                  <div className="detalhes-item">
                    <label>PF (Pontos de Função)</label>
                    <span style={{ fontWeight: '600' }}>{itemSelecionado.pf || itemSelecionado.pfs || '0'}</span>
                  </div>
                  <div className="detalhes-item">
                    <label>OS SGAT</label>
                    <div>
                      <span className="detalhes-os-tag">
                        {itemSelecionado.sgat || itemSelecionado.ossgat || '-'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="detalhes-item">
                  <label>Observação</label>
                  <div className="obs-container">
                    {itemSelecionado.observacao || 'Nenhuma observação registrada.'}
                  </div>
                </div>

              </div>
            </aside>
          )}

        </div>
      </main>
    </div>
  );
}