"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Search, User, Layers, Calendar, HelpCircle, Loader2, FileText } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import GraficosDashboard from '../graficos/graficos';
import './dashboard.css';

export default function Dashboard() {
  const router = useRouter();
  const [demandasReais, setDemandasReais] = useState([]);
  const [filtroAtivo, setFiltroAtivo] = useState('Total de demandas');
  const [statusErro, setStatusErro] = useState(null);
  const [modalAberto, setModalAberto] = useState(false); 
  const [buscaInterna, setBuscaInterna] = useState(''); 
  const [itemSelecionado, setItemSelecionado] = useState(null);
  

  useEffect(() => {
    async function carregarDadosDoBanco() {
      try {
        const resposta = await fetch('http://10.15.22.19:2000');
        if (!resposta.ok) {
          setStatusErro(resposta.status);
          return;
        }
        
        const dadosDoBanco = await resposta.json();
        
        if (Array.isArray(dadosDoBanco)) {
          const listagem = dadosDoBanco.map(item => {
            const itemFormatado = {};
            for (let chave in item) {
              itemFormatado[chave.toLowerCase()] = item[chave];
            }
            return itemFormatado;
          });

          listagem.sort((a, b) => (parseInt(b.anotacao_id, 10) || 0) - (parseInt(a.anotacao_id, 10) || 0));

          setDemandasReais(listagem);
          setStatusErro(null);
        }
      } catch (e) {
        setStatusErro('conexao');
      }
    }
  carregarDadosDoBanco();
  }, []);

  const normalizarTexto = (texto) => {
    return String(texto || '')
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();
  };
  
  const getValor = (texto, campo = 'estado') => {
    if (texto === 'Total') return demandasReais.length;
    const textoNormalizado = normalizarTexto(texto);

    return demandasReais.filter(d => {
      if (!d) return false;
      const estadoItem = normalizarTexto(d.estado);
      
      if (estadoItem === 'cancelado') return false;
            
      if (campo === 'situacao' && estadoItem === 'resolvido') {
        const situacoesPendentes = [
          'resolvido mas aguarda homologação do cliente', 
          'resolvido com pendencia de pf', 
          'resolvido com pendência de pf', 
          'aguardando celepar testar', 
          'aguardando cliente homologar'
        ].map(normalizarTexto);
        if (situacoesPendentes.includes(textoNormalizado)) return false;
      }
      
      return normalizarTexto(d[campo]) === textoNormalizado;
    }).length;
  };

  const getValorFinalizadoPendencias = () => {
    const termosNormalizados = [
      'resolvido mas aguarda homologação do cliente', 
      'resolvido com pendencia de pf', 
      'resolvido com pendência de pf', 
      'aguardando celepar testar', 
      'aguardando cliente homologar'
    ].map(normalizarTexto);

    return demandasReais.filter(d => {
      if (!d) return false;
      const estadoItem = normalizarTexto(d.estado);
      const situacaoItem = normalizarTexto(d.situacao);

      return estadoItem === 'resolvido' && termosNormalizados.includes(situacaoItem);
    }).length;
  };

  const categorias = [
    { titulo: 'Total de demandas', valor: getValor('Total'), cor: 'cinza' },
    { titulo: 'Atrasado', valor: getValor('atrasado', 'situacao'), cor: 'vermelho' },
    { titulo: 'No prazo', valor: getValor('aguardando entrega digidata (no prazo)', 'situacao'), cor: 'creme' },
    { titulo: 'Sem análise', valor: getValor('sem análise', 'situacao'), cor: 'azul-claro' },    
    { titulo: 'Sem previsão', valor: getValor('aguardando novo prazo e pacote digidata', 'situacao'), cor: 'indigo' },
    { titulo: 'Em teste - Celepar', valor: getValor('aguardando celepar testar', 'situacao'), cor: 'ambar' },
    { titulo: 'Em homologação com o cliente', valor: getValor('aguardando cliente homologar', 'situacao'), cor: 'roxo' },
    { titulo: 'Finalizado', valor: getValor('resolvido', 'estado'), cor: 'verde-escuro' },
    { 
      titulo: 'Finalizado com pendências', 
      valor: getValorFinalizadoPendencias(), 
      cor: 'rosa' 
    },
    { titulo: 'Conflito de PF', valor: getValor('verificando conflito de pf', 'estado'), cor: 'grafite' },
  ];

  const demandasFiltradas = demandasReais.filter(item => {
    if (filtroAtivo === 'Total de demandas') return true;    
    
    const deParaFiltros = {
      'Atrasado': { campo: 'situacao', termo: 'atrasado' },      
      'Sem análise': { campo: 'situacao', termo: 'sem análise' },
      'Aguardando entrega': { campo: 'situacao', termo: 'aguardando entrega digidata (no prazo)' },
      'Sem previsão': { campo: 'situacao', termo: 'aguardando novo prazo e pacote digidata' },
      'Em teste - Celepar': { campo: 'situacao', termo: 'aguardando celepar testar' },
      'Em homologação com o cliente': { campo: 'situacao', termo: 'aguardando cliente homologar' },
      'Finalizado': { campo: 'estado', termo: 'resolvido' },
      'Finalizado com pendências': { 
        campo: 'situacao',        
        termos: [
          'resolvido mas aguarda homologação do cliente', 
          'resolvido com pendencia de pf', 
          'resolvido com pendência de pf',
          'aguardando celepar testar',
          'aguardando cliente homologar'
        ]
      },
      'Conflito de PF': { campo: 'estado', termo: 'verificando conflito de pf' },
    };

    const config = deParaFiltros[filtroAtivo] || { campo: 'estado', termo: filtroAtivo.toLowerCase() };
    const estadoItem = normalizarTexto(item.estado);
    const valorItem = normalizarTexto(item[config.campo]);

    if (estadoItem === 'cancelado') return false;
    
    if (filtroAtivo === 'Finalizado com pendências') {
      return estadoItem === 'resolvido' && config.termos.map(normalizarTexto).includes(valorItem);
    }
    
    if (filtroAtivo === 'Finalizado') {
      const termosPendentes = [
        'resolvido mas aguarda homologação do cliente', 
        'resolvido com pendencia de pf', 
        'resolvido com pendência de pf',
        'aguardando celepar testar',
        'aguardando cliente homologar'
      ].map(normalizarTexto);
      
      return estadoItem === 'resolvido' && !termosPendentes.includes(normalizarTexto(item.situacao));
    }

    if (config.termos) {
      return config.termos.map(normalizarTexto).includes(valorItem);
    }
    return valorItem === normalizarTexto(config.termo);
  });

  const demandasExibicaoFinal = demandasFiltradas.filter(item => {
    const termo = buscaInterna.toLowerCase().trim();
    if (!termo) return true;
    return (
      String(item.pdsdigidata || '').toLowerCase().includes(termo) ||
      String(item.responsavel || '').toLowerCase().includes(termo) ||
      String(item.observacao || '').toLowerCase().includes(termo)
    );
  });

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '-' || dataStr === '--') return '-';
    return dataStr.includes('-') ? dataStr.split('-').reverse().join('/') : dataStr;
  };

  const handleCardClick = (titulo) => {
    setFiltroAtivo(titulo);
    setBuscaInterna('');
    setItemSelecionado(null);
    setModalAberto(true); 
  };

  return (
    <div className="container-geral">
      <Sidebar />
      <main className="dashboard-content">
        <header className="dashboard-header">
          <h1>Demandas com a Digidata</h1>
          <p className="dashboard-sub">Clique em qualquer indicador para abrir e detalhar o registro</p>
        </header>
  
        {demandasReais.length === 0 && !statusErro ? (
          <div className="loading-fullscreen">
            <Loader2 className="animate-spin" size={36} />
            <p>Carregando dados da API...</p>
          </div>
        ) : (
          <>
            <section className="cards-grid-fullscreen">
              {categorias.map((cat) => (
                <div 
                  key={cat.titulo}
                  className={`card-gigante-novo ${cat.cor} ${filtroAtivo === cat.titulo && modalAberto ? 'active' : ''}`}
                  onClick={() => {
                    if (cat.titulo === 'Total de demandas') {
                      router.push('/listar');
                    } else {
                      handleCardClick(cat.titulo);
                    }
                  }}
                >
                  <span className="card-gigante-top">{cat.titulo}</span>
                  <span className="card-gigante-value">{statusErro ? '?' : cat.valor}</span>
                  <span className="card-gigante-action">
                    {cat.titulo === 'Total de demandas' ? 'Ver lista completa →' : 'Ver demandas →'}
                  </span>
                </div>
              ))}
            </section>

            {demandasReais.length > 0 && (
              <div style={{ marginTop: '20px', width: '100%' }}>
                <GraficosDashboard dados={demandasReais} />
              </div>
            )}
          </>
        )}
  
  {modalAberto && (
          <div className="gaveta-overlay" onClick={() => setModalAberto(false)}>
            <div className="gaveta-container" onClick={(e) => e.stopPropagation()} style={{ width: '85%', maxWidth: '1200px' }}>
              
              <header className="gaveta-header">
                <div>
                  <h2>{filtroAtivo}</h2>
                  <p>Encontrados {demandasExibicaoFinal.length} registros</p>
                </div>
                <button className="btn-close-gaveta" onClick={() => setModalAberto(false)}>
                  <X size={20} />
                </button>
              </header>
  
              <div className="gaveta-busca">
                <Search size={16} />
                <input 
                  type="text" 
                  placeholder="Pesquisar por PDS, analista..." 
                  value={buscaInterna}
                  onChange={(e) => setBuscaInterna(e.target.value)}
                />
              </div>
  
              <div className="gaveta-corpo" style={{ padding: 0, overflow: 'hidden' }}>
                {statusErro ? (
                  <div className="erro-conexao-box">
                    Erro de comunicação com a API (Status: {statusErro})
                  </div>
                ) : demandasExibicaoFinal.length > 0 ? (
                  
                  /* ESTRUTURA IGUAL AO LISTAR: PAINEL SPLIT */
                  <div className="painel-split" style={{ display: 'flex', height: '100%', width: '100%' }}>
                    
                    {/* LADO ESQUERDO: Lista de Cards da Gaveta */}
                    <section className="tabela-container-master" style={{ flex: '1 1 45%', padding: '15px', overflowY: 'auto', borderRight: '1px solid #e2e8f0' }}>
                      <div className="gaveta-lista">
                        {demandasExibicaoFinal.map((item) => {
                          const estaAtivo = itemSelecionado?.anotacao_id === item.anotacao_id;
                          return (
                            <div 
                              key={item.anotacao_id}
                              className={`demanda-lista-card ${estaAtivo ? 'linha-ativa' : ''}`}
                              onClick={() => setItemSelecionado(item)}
                              style={{ cursor: 'pointer', marginBottom: '10px' }}
                            >
                              <div className="card-linha-um">
                                <span className="card-pds-badge">{item.pdsdigidata || 'Sem PDS'}</span>                          
                              </div>
                              
                              <div className="card-linha-dados">
                                <span><User size={12} /> {item.responsavel || 'Sem Analista'}</span>
                                <span><Layers size={12} /> PF: {item.pf || item.pfs || '0'}</span>
                                <span className="card-sgat-badge"><FileText size={12} /> OS: {item.sgat || item.ossgat || '--'}</span>
                                <span><Calendar size={12} /> Aberto em: {formatarData(item.abertura || item.pdsabertoem || '-')}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* LADO DIREITO: Exibição dos Detalhes da Demanda Selecionada */}
                    <aside className="painel-detalhes" style={{ flex: '1 1 35%', padding: '20px', overflowY: 'auto', background: '#f8fafc', display: itemSelecionado ? 'block' : 'flex', 
                      alignItems: 'center', justifyContent: 'center', border: '1px solid #e2e8f0', borderRadius: '12px' }}>    
                      {itemSelecionado ? (
                        <div className="detalhes-conteudo-lista">
                          <div className="detalhes-item">                            
                            <div style={{ fontSize: '18px', fontWeight: '700', color: '#1e293b', lineHeight: '1.4' }}>
                              {itemSelecionado.pdsdigidata}
                            </div>
                          </div>

                          <div style= {{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%'}}>                             
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop:'10px' }}>
                              <label style={{ fontSize: '13px', margin: 0 }}>Estado: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>
                                {itemSelecionado.estado || '-'}
                              </span>
                            </div>                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '13px', margin: 0 }}>Situação: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>
                                {itemSelecionado.situacao || 'Sem situação'}
                              </span>
                            </div>
                          </div>                          

                          <div style= {{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '10px'}}> 
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '13px', margin: 0 }}>Data de Abertura: </label>
                              <span style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{formatarData(itemSelecionado.abertura || itemSelecionado.pdsabertoem || '-')}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>                            
                              <label style={{ fontSize: '12px',  margin: 0 }}>Responsável: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.responsavel || '-'}</span>
                            </div>
                          </div>

                          <div style= {{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '10px'}}> 
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>Analisado em: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.analisado || 0}</span>
                            </div>
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>Previsão de entrega: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.previsao || 0}</span>
                            </div>                            
                          </div>
                          
                          <div style= {{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '10px'}}> 
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>PF (Pontos de Função): </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.pf || itemSelecionado.pfs || '0'}</span>
                            </div>
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>OS SGAT: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.sgat || itemSelecionado.ossgat || '-'}</span>
                            </div>
                          </div>

                          <div style= {{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '10px'}}> 
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>Quantidade de Testes: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.testes || 0}</span>
                            </div>
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>Cliente: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.cliente || 0}</span>
                            </div>
                          </div>

                          <div style= {{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '10px'}}> 
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>Finalizado em: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.fim || 0}</span>
                            </div>
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>Faturado em: </label>
                              <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.faturado || 0}</span>
                            </div>
                          </div>
                          
                          <div style= {{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '10px'}}> 
                            <div style={{ alignItems: 'center', gap: '6px' }}>
                              <label style={{ fontSize: '12px',  margin: 0 }}>Observação</label>
                              <div className="detalhes-item" style={{ alignItems: 'center', gap: '6px' }}>
                                <span className="badge-situacao padrao" style={{ fontSize: '12px', fontWeight: '600', color: '#2563eb' }}>{itemSelecionado.observacao || 'Nenhuma observação registrada.'}</span>
                              </div>                              
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div style={{ textAlign: 'center', color: '#64748b' }}>
                          <HelpCircle size={32} style={{ margin: '0 auto 10px auto', opacity: 0.5 }} />
                          <p>Selecione uma demanda ao lado para visualizar os detalhes.</p>
                        </div>
                      )}
                    </aside>

                  </div>
                ) : (
                  <div className="gaveta-vazia">
                    <HelpCircle size={32} />
                    <p>Nenhuma demanda localizada para o filtro selecionado.</p>
                  </div>
                )}
              </div>
  
            </div>
          </div>
        )}
      </main>
    </div>
  );
}