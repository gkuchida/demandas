"use client";

import React, { useState, useEffect } from 'react';
import { Search, X, Loader2, ArrowUpDown, Pencil, Filter, User } from 'lucide-react';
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
  
  const [filtroEstado, setFiltroEstado] = useState('TODOS');
  const [filtroResponsavel, setFiltroResponsavel] = useState('TODOS');
  const [podeEditar, setPodeEditar] = useState(false);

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

  const obterClasseBadge = (situacao) => {
    const texto = String(situacao || '').toLowerCase();
    if (texto.includes('sem prazo') || texto.includes('novo prazo')) return 'semprazo';
    if (texto.includes('sem analise') || texto.includes('sem análise')) return 'semanalise';
    if (texto.includes('homologa')) return 'homologacao';
    if (texto.includes('atrasado')) return 'atrasado';
    if (texto.includes('resolvido')) return 'resolvido';
    if (texto.includes('aguardando celepar testar')) return 'semteste';
    if (texto.includes('novo')) return 'novo';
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
  
  const formatarNomeEstado = (valorEstado) => {
    const valorCru = String(valorEstado || '').trim();
    if (!valorCru || valorCru === '-' || valorCru === '--') return '-';
    
    const termo = valorCru
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove acentos
      .replace(/[^a-z]/g, "");         // Remove espaços e caracteres especiais
    
    if (termo.includes('homologacao') || termo.includes('homologado')) {
      if (termo === 'homologado') return 'Homologado';
      return 'Em homologação';
    }
    if (termo.includes('teste')) return 'Em teste';
    if (termo === 'resolvido') return 'Resolvido';
    if (termo === 'atribuido') return 'Atribuído';
    if (termo === 'admitido') return 'Admitido';
    if (termo === 'retorno') return 'Retorno';
    if (termo === 'novo') return 'Novo';
    if (termo === 'cancelado') return 'Cancelado';
    if (termo === 'paralisado') return 'Paralisado';
    
    return valorCru.charAt(0).toUpperCase() + valorCru.slice(1);
  };

  const mudarOrdenacao = (campo) => {
    setOrdenacao(prev => {
      if (prev.campo === campo) {
        return { campo, direcao: prev.direcao === 'desc' ? 'asc' : 'desc' };
      }
      return { campo, direcao: 'desc' };
    });
  };

  const removerAcentosETermo = (texto) => {
    return String(texto || '')
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toUpperCase();
  };

  // Mapeamento de chaves limpas para os botões do topo funcionarem
  const listaEstadosOficiais = [
    { label: 'Resolvido', chave: 'RESOLVIDO' },
    { label: 'Em Homologação', chave: 'HOMOLOGACAO' },
    { label: 'Homologado', chave: 'HOMOLOGADO' },
    { label: 'Em Teste', chave: 'TESTE' },
    { label: 'Admitido', chave: 'ADMITIDO' },
    { label: 'Atribuído', chave: 'ATRIBUIDO' },
    { label: 'Novo', chave: 'NOVO' },
    { label: 'Retorno', chave: 'RETORNO' }
  ];

  // =========================================================================
  // GERAÇÃO DA LISTA DE RESPONSÁVEIS SEM DUPLICADOS (AGRUPANDO ACENTOS/CAIXA)
  // =========================================================================
  const mapaResponsaveisUnicos = new Map();

  demandasReais.forEach(item => {
    const nomeOriginal = String(item.responsavel || '').trim();
    
    if (nomeOriginal === '' || nomeOriginal === '-' || nomeOriginal === '--') return;

    // Chave de comparação idêntica (ex: "ANDRÉ" e "Andre" viram "ANDRE")
    const chaveLimpa = removerAcentosETermo(nomeOriginal);

    if (!mapaResponsaveisUnicos.has(chaveLimpa)) {
      mapaResponsaveisUnicos.set(chaveLimpa, nomeOriginal);
    } else {
      // Se já existe, mas a versão atual tem acento, prefere exibir com acento no botão
      const temAcento = /[\u00c0-\u00ff]/.test(nomeOriginal);
      if (temAcento) {
        mapaResponsaveisUnicos.set(chaveLimpa, nomeOriginal);
      }
    }
  });

  const listaResponsaveisOficiais = Array.from(mapaResponsaveisUnicos.values())
    .sort((a, b) => a.localeCompare(b));


  // =========================================================================
  // FILTRAGEM TRIPLA (ESTADO, RESPONSÁVEL E BUSCA POR TEXTO)
  // =========================================================================
  const filtradas = demandasReais.filter(item => {
    const estadoDoItemLimpo = removerAcentosETermo(item.estado);
    const respDoItemLimpo = removerAcentosETermo(item.responsavel);

    if (filtroEstado !== 'TODOS') {
      if (!estadoDoItemLimpo.includes(filtroEstado)) {
        return false;
      }
    }

    if (filtroResponsavel !== 'TODOS' && respDoItemLimpo !== removerAcentosETermo(filtroResponsavel)) {
      return false;
    }

    const termo = removerAcentosETermo(busca);
    if (!termo) return true;

    return (
      removerAcentosETermo(item.pdsdigidata).includes(termo) ||
      removerAcentosETermo(item.cliente).includes(termo) ||
      removerAcentosETermo(item.responsavel).includes(termo) ||
      removerAcentosETermo(item.estado).includes(termo) ||
      removerAcentosETermo(item.situacao).includes(termo) ||
      removerAcentosETermo(item.observacao).includes(termo)
    );
  });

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
      case 'estado':
        valorA = String(a.estado || '').trim();
        valorB = String(b.estado || '').trim();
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
    <div className="container-main">
      <Sidebar />
      
      <main className="lista-wrapper">
        
        {/* HEADER PRINCIPAL */}
        <header className="lista-header">
          
          <div className="titulo-secao">
            <h1 className="titulo-h1">Todas as demandas</h1>
            <span className="titulo-span">
              {`${filtradasETestadas.length} de ${demandasReais.length} encontrados`}
            </span>
          </div>
          
          <div className="container-ordenacao">
            <div className="select-ordenacao-container">
              <ArrowUpDown size={14} />
              <select className="container-select"
                value={ordenacao.campo}
                onChange={(e) => mudarOrdenacao(e.target.value)}                
              >
                <option value="todos">Mostrar todos (Padrão)</option>
                <option value="pds">Ordenar por: PDS</option>
                <option value="situacao">Ordenar por: Situação</option>                                
              </select>
              
              <button 
                onClick={() => setOrdenacao(prev => ({ ...prev, direcao: prev.direcao === 'desc' ? 'asc' : 'desc' }))}
                className="container-ordenacao-button"                
              >
                {ordenacao.direcao.toUpperCase()}
              </button>
            </div>
          </div>

          <div >
            <div className="input-busca">
              <Search size={16} />
              <input 
                type="text"
                placeholder="Buscar por PDS, Cliente, Analista..." 
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                disabled={loading}                
              />
            </div>
          </div>
        </header>

        {/* SELETOR DE ESTADOS RÁPIDOS */}
        <div className="container-seletor" >
          <span>
            <Filter size={12} /> Filtrar Estado:
          </span>

          <button
            onClick={() => setFiltroEstado('TODOS')}
            style={{
              borderColor: filtroEstado === 'TODOS' ? '#0F2043' : '#cbd5e1',
              backgroundColor: filtroEstado === 'TODOS' ? '#334155' : '#fff', 
              color: filtroEstado === 'TODOS' ? '#fff' : '#0EA5E9'
            }}            
          >
            Todos os Estados
          </button>

          {listaEstadosOficiais.map((estado) => {
            const ativo = filtroEstado === estado.chave;
            return (
              <button
                key={estado.chave}
                onClick={() => setFiltroEstado(estado.chave)}
                style={{                  
                  borderColor: ativo ? '#0F2043' : '#e2e8f0',
                  backgroundColor: ativo ? '#334155' : '#fff',
                  color: ativo ? '#fff' : '#0EA5E9',                  
                }}
              >
                {estado.label}
              </button>
            );
          })}
        </div>

        {/* SELETOR DE RESPONSÁVEIS RÁPIDOS */}
        <div className="container-seletor-resp">
          <span>
            <User size={12} /> Responsável:
          </span>

          <button
            onClick={() => setFiltroResponsavel('TODOS')}
            style={{             
              borderColor: filtroResponsavel === 'TODOS' ? '#0EA5E9' : '#cbd5e1',
              background: filtroResponsavel === 'TODOS' ? '#334155' : '#fff',
              color: filtroResponsavel === 'TODOS' ? '#fff' : '#334155'              
            }}
          >
            Todos os Responsáveis
          </button>

          {listaResponsaveisOficiais.map((nomeResp) => {
            const ativo = removerAcentosETermo(filtroResponsavel) === removerAcentosETermo(nomeResp);
            return (
              <button
                key={nomeResp}
                onClick={() => setFiltroResponsavel(nomeResp)}
                style={{                  
                  borderColor: ativo ? '#0EA5E9' : '#e2e8f0',
                  backgroundColor: ativo ? '#334155' : '#fff',
                  color: ativo ? '#fff' : '#334155'                  
                }}
              >
                {nomeResp}
              </button>
            );
          })}
        </div>

        {/* SEÇÃO PRINCIPAL SPLIT */}
        <div className="painel-split">
          
          {/* LADO ESQUERDO: Painel de Listagem */}
          <section className="tabela-container-master" >
            <div className="lista-colunas-header">
              <span>PDS Mantis</span>
              <span style={{ textAlign: 'right' }}> Situação</span>
            </div>

            <div className="scroll-cards-container">
              {loading ? (
                <div className="scroll-cards-int">
                  <Loader2 className="animate-spin" size={24} />
                  <p>Carregando demandas...</p>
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
                        <span className="card-pds-badge" style={{ fontSize: '12px', fontWeight: '500', color: '#94a3b8' }}>
                          {formatarNomeEstado(item.estado)}
                        </span>                        
                        <span className={`badge-situacao ${obterClasseBadge(item.situacao)}`}>
                          {item.situacao || 'Sem situação'}
                        </span>
                      </div>
                      
                    </div>
                  );
                })
              ) : (
                <p>Nenhuma demanda localizada para o filtro selecionado.</p>
              )}
            </div>
          </section>

          {/* LADO DIREITO: Detalhes */}
          {itemSelecionado && (
            <aside className="painel-detalhes" style={{display: itemSelecionado ? 'block' : 'flex', border: '1px solid #e2e8f0'}}> 
              <div className="detalhes-header">
                <h2>{itemSelecionado.pdsdigidata}</h2>
                <div className="detalhes-int">
                  {podeEditar && (
                    <button 
                      className="btn-fechar-detalhe" 
                      onClick={() => router.push(`/atualizar?pds=${itemSelecionado.pdsdigidata}`)}                      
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

              <div className="detalhes-linha-info">                             
                <div className="detalhes-coluna-fixa">
                  <label className='detalhes-label'>Estado: </label>
                  <span className="detalhes-valor">{itemSelecionado.estado || '-'}</span>
                </div>                            
                <div className="detalhes-coluna-fluida">
                  <label className="detalhes-label-sm">Situação: </label>
                  <span className="detalhes-valor">{itemSelecionado.situacao || '-'}</span>
                </div>
              </div>
                
              <div className="detalhes-linha-info">                             
                <div className="detalhes-coluna-fixa">
                  <label className='detalhes-label'>Data de Abertura: </label>
                  <span className="detalhes-valor">{formatarData(itemSelecionado.abertura || itemSelecionado.pdsabertoem || '-')}</span>
                </div>
                <div className="detalhes-coluna-fluida">                           
                  <label className='detalhes-label'>Responsável: </label>
                  <span className="detalhes-valor">{itemSelecionado.responsavel || '-'}</span>
                </div>
              </div>

              <div className="detalhes-linha-info">                             
                <div className="detalhes-coluna-fixa">
                  <label className='detalhes-label'>Analisado em: </label>
                  <span className="detalhes-valor">{itemSelecionado.analisado || 0}</span>
                </div>
                <div className="detalhes-coluna-fluida">
                  <label className='detalhes-label'>Previsão de entrega: </label>
                  <span className="detalhes-valor">{itemSelecionado.previsao || 0}</span>
                </div>                            
              </div>
              
              <div className="detalhes-linha-info">                             
                <div className="detalhes-coluna-fixa">
                  <label className='detalhes-label'>PF (Pontos de Função): </label>
                  <span className="detalhes-valor">{itemSelecionado.pf || itemSelecionado.pfs || '0'}</span>
                </div>
                <div style={{ alignItems: 'center', gap: '6px' }}>
                  <label className='detalhes-label'>OS SGAT: </label>
                  <span className="detalhes-valor">{itemSelecionado.sgat || itemSelecionado.ossgat || '-'}</span>
                </div>
              </div>

              <div className="detalhes-linha-info">                             
                <div className="detalhes-coluna-fixa">
                  <label className='detalhes-label'>Quantidade de Testes: </label>
                  <span className="detalhes-valor">{itemSelecionado.testes || 0}</span>
                </div>
                <div className="detalhes-coluna-fluida">
                  <label className='detalhes-label'>Cliente: </label>
                  <span className="detalhes-valor">{itemSelecionado.cliente || 0}</span>
                </div>
              </div>

              <div className="detalhes-linha-info">                             
                <div className="detalhes-coluna-fixa">
                  <label className='detalhes-label'>Finalizado em: </label>
                  <span className="detalhes-valor">{itemSelecionado.fim || 0}</span>
                </div>
                <div className="detalhes-coluna-fluida">
                  <label className='detalhes-label'>Faturado em: </label>
                  <span className="detalhes-valor">{itemSelecionado.faturado || 0}</span>
                </div>
              </div>
              
              <div className="detalhes-linha-info"> 
                <div className="detalhes-coluna-fixa">
                  <label className='detalhes-label'>Observação</label>
                  <div className="detalhes-coluna-fluida">
                    <span className="detalhes-valor">{itemSelecionado.observacao || 'Nenhuma observação registrada.'}</span>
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