"use client";

import React, { useState, useEffect } from 'react';
import { Search, X, Loader2, ArrowUpDown, Pencil } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';

export default function Listar() {
  const router = useRouter();
  const [demandasReais, setDemandasReais] = useState([]);
  const [busca, setBusca] = useState(''); 
  const [loading, setLoading] = useState(true);
  const [itemSelecionado, setItemSelecionado] = useState(null);  
  const [ordenacao, setOrdenacao] = useState({ campo: 'todos', direcao: 'desc' });
  
  // Estado para verificar se o usuário logado tem permissão de edição
  const [podeEditar, setPodeEditar] = useState(false);

  // Carrega as permissões do localStorage de forma segura no Client
  useEffect(() => {
    const permissao = localStorage.getItem('permite_editar');
    setPodeEditar(permissao === 'true');
  }, []);

  useEffect(() => {
    const carregarDadosDoBanco = async () => {
      setLoading(true);
      try {
        const resposta = await fetch('http://10.15.22.19:2000/');
        if (!resposta.ok) throw new Error(`Erro na API: ${resposta.status}`);

        const dadosDoBanco = await resposta.json();

        if (Array.isArray(dadosDoBanco)) {
          const dadosNormalizados = dadosDoBanco.map(item => {
            const itemFormatado = {};
            for (let chave in item) {
              itemFormatado[chave.toLowerCase()] = item[chave];
            }
            return itemFormatado;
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

  // 👇 CORRIGIDO: Nome alterado de obtenerClasseBadge para obterClasseBadge para matar o erro do print!
  const obterClasseBadge = (situacao) => {
    const texto = String(situacao || '').toLowerCase();
  
    // 1. Verificações específicas primeiro
    if (texto.includes('sem prazo') || texto.includes('novo prazo')) return 'semprazo';
    if (texto.includes('sem analise') || texto.includes('sem análise')) return 'semanalise';
    if (texto.includes('homologa')) return 'homologacao';
    if (texto.includes('atrasado')) return 'atrasado';
    if (texto.includes('resolvido')) return 'resolvido';
    if (texto.includes('aguardando celepar testar')) return 'semteste';
  
    // 2. Verificação genérica por último
    if (texto.includes('novo')) return 'novo';
  
    // 3. Caso não caia em nenhuma das opções acima
    return 'padrao';
  };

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

  const mudarOrdenacao = (campo) => {
    setOrdenacao(prev => {
      if (prev.campo === campo) {
        return { campo, direcao: prev.direcao === 'desc' ? 'asc' : 'desc' };
      }
      return { campo, direcao: 'desc' };
    });
  };

  // 1. APLICA O FILTRO DE BUSCA
  const filtradas = demandasReais.filter(item => {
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

  // 2. APLICA A ORDENAÇÃO DINÂMICA
  const filtradasETestadas = [...filtradas].sort((a, b) => {
    let valorA = '';
    let valorB = '';

    switch (ordenacao.campo) {
      case 'todos':
        valorA = parseInt(a.id, 10) || 0;
        valorB = parseInt(b.id, 10) || 0;
        break;
      case 'pds':
        valorA = String(a.pdsdigidata || '').trim();
        valorB = String(b.pdsdigidata || '').trim();
        break;
      case 'situacao':
        valorA = String(a.situacao || '').trim();
        valorB = String(b.situacao || '').trim();
        break;
     
      default:
        valorA = String(a.pdsdigidata || '').trim();
        valorB = String(b.pdsdigidata || '').trim();
    }

    if (typeof valorA === 'number' && typeof valorB === 'number') {
      return ordenacao.direcao === 'asc' ? valorA - valorB : valorB - valorA;
    }

    if (ordenacao.direcao === 'asc') {
      return valorA.localeCompare(valorB, undefined, { numeric: true, sensitivity: 'base' });
    } else {
      return valorB.localeCompare(valorA, undefined, { numeric: true, sensitivity: 'base' });
    }
  });

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      
      <main className="lista-wrapper">
        <header className="lista-header" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          width: '100%', 
          marginBottom: '20px', 
          boxSizing: 'border-box' 
        }}>
          
          <div className="titulo-secao" style={{ flexShrink: 0 }}>
            <h1 style={{ margin: 0, lineHeight: '1.2' }}>Todas as demandas</h1>
            <span style={{ fontSize: '12px', color: '#64748b', display: 'block', marginTop: '4px' }}>
              {busca.trim() !== "" 
                ? `${filtradasETestadas.length} de ${demandasReais.length} filtrados` 
                : `${demandasReais.length} itens listados`
              }
            </span>
          </div>
          
          <div style={{ margin: '0 auto', flexShrink: 0 }}>
            <div className="select-ordenacao-container" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              background: '#f1f5f9', 
              padding: '0 8px', 
              borderRadius: '8px', 
              border: '1px solid #cbd5e1', 
              width: '290px', 
              boxSizing: 'border-box', 
              height: '40px' 
            }}>
              <ArrowUpDown size={14} style={{ color: '#64748b', marginRight: '4px', flexShrink: 0 }} />
              <select 
                value={ordenacao.campo}
                onChange={(e) => mudarOrdenacao(e.target.value)}
                style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  padding: '0 4px', 
                  fontSize: '13px', 
                  fontWeight: '500', 
                  color: '#334155', 
                  outline: 'none', 
                  cursor: 'pointer', 
                  flexGrow: 1 
                }}
              >
                <option value="todos">Mostrar todos (Padrão)</option>
                <option value="pds">Ordenar por: PDS</option>
                <option value="situacao">Ordenar por: Situação</option>                
              </select>
              
              <button 
                onClick={() => setOrdenacao(prev => ({ ...prev, direcao: prev.direcao === 'desc' ? 'asc' : 'desc' }))}
                style={{ 
                  background: '#ffffff', 
                  border: '1px solid #e2e8f0', 
                  borderRadius: '4px', 
                  fontSize: '10px', 
                  fontWeight: '700', 
                  padding: '4px 6px', 
                  cursor: 'pointer', 
                  color: '#475569', 
                  flexShrink: 0, 
                  minWidth: '46px' 
                }}
                title="Inverter direção da ordenação"
              >
                {ordenacao.direcao.toUpperCase()}
              </button>
            </div>
          </div>

          <div style={{ marginRight: '40px', flexShrink: 0 }}>
            <div className="input-busca" style={{ 
              margin: 0, 
              width: '320px', 
              display: 'flex', 
              alignItems: 'center', 
              height: '40px', 
              boxSizing: 'border-box' 
            }}>
              <Search size={16} style={{ color: '#64748b' }} />
              <input 
                type="text"
                placeholder="Buscar por PDS, Cliente, Analista..." 
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                disabled={loading}
                style={{ 
                  width: '100%', 
                  border: 'none', 
                  outline: 'none', 
                  background: 'transparent', 
                  paddingLeft: '8px' 
                }}
              />
            </div>
          </div>

        </header>

        <div className="painel-split">
          
          {/* LADO ESQUERDO: Painel de Listagem */}
          <section className="tabela-container-master">
            <div className="lista-colunas-header">
              <span>PDS Mantis</span>
              <span style={{ textAlign: 'right' }}> Situação</span>
            </div>

            <div className="scroll-cards-container">
              {loading ? (
                <div style={{ textAlgin: 'center', padding: '40px', color: '#64748b' }}>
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
                      <div className="card-demanda-nome">
                        {item.pdsdigidata}
                      </div>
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

          {/* LADO DIREITO: Detalhes */}
          {itemSelecionado && (
            <aside className="painel-detalhes">
              <div className="detalhes-header">
                <h2>Detalhes da Demanda</h2>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  
                  {/* Trava aplicada: O botão do Lápis só renderiza se for a Glaucia */}
                  {podeEditar && (
                    <button 
                      className="btn-fechar-detalhe" 
                      onClick={() => router.push(`/atualizar?pds=${itemSelecionado.pdsdigidata}`)}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb' }}
                      title="Atualizar Demanda"
                    >
                      <Pencil size={18} />
                    </button>
                  )}

                  <button className="btn-fechar-detalhe" onClick={() => setItemSelecionado(null)}>
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="detalhes-conteudo-lista">
                <div className="detalhes-item">
                  <label>Nome da Demanda (PDS)</label>
                  <div style={{ fontSize: '15px', fontWeight: '700', color: '#1e293b', lineHeight: '1.4' }}>
                    {itemSelecionado.pdsdigidata}
                  </div>
                </div>

                <div className="detalhes-item">
                  <label>Situação</label>
                  <div>
                    <span className={`badge-situacao ${obterClasseBadge(itemSelecionado.situacao)}`} style={{ fontSize: '12px', padding: '5px 14px' }}>
                      {itemSelecionado.situacao}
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