"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { X, Search, User, Layers, Calendar, HelpCircle, Loader2, FileText } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import './dashboard.css';

export default function Dashboard() {
  const router = useRouter();
  const [demandasReais, setDemandasReais] = useState([]);
  const [filtroAtivo, setFiltroAtivo] = useState('Total de demandas');
  const [statusErro, setStatusErro] = useState(null);
  const [modalAberto, setModalAberto] = useState(false); 
  const [buscaInterna, setBuscaInterna] = useState(''); 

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

          // Ordenação mantida por ID decrescente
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

  // --- SUA LÓGICA ORIGINAL DE CONTAGEM (PRESERVADA) ---
  const getValor = (texto, campo = 'estado') => {
    if (texto === 'Total') return demandasReais.length;
    return demandasReais.filter(d => {
      if (!d) return false;
      const estadoItem = d.estado ? String(d.estado).trim().toLowerCase() : '';
      if (campo === 'situacao' && (estadoItem === 'resolvido' || estadoItem === 'cancelado')) return false;
      return String(d[campo] || '').trim().toLowerCase() === texto.toLowerCase().trim();
    }).length;
  };

  // --- SUAS CATEGORIAS EXATAS (PRESERVADAS) ---
  const categorias = [
    { titulo: 'Total de demandas', valor: getValor('Total'), cor: 'cinza' },
    { titulo: 'Atrasado', valor: getValor('atrasado', 'situacao'), cor: 'vermelho' },
    { titulo: 'Sem análise', valor: getValor('sem análise', 'situacao'), cor: 'azul-claro' },
    { titulo: 'Aguardando entrega', valor: getValor('aguardando entrega digidata (no prazo)', 'situacao'), cor: 'creme' },
    { titulo: 'Sem previsão', valor: getValor('aguardando novo prazo e pacote digidata', 'situacao'), cor: 'indigo' },
    { titulo: 'Aguardando Celepar testar', valor: getValor('aguardando celepar testar', 'situacao'), cor: 'ambar' },
    { titulo: 'Aguardando Cliente', valor: getValor('aguardando cliente homologar', 'situacao'), cor: 'roxo' },
    { titulo: 'Finalizado', valor: getValor('resolvido', 'estado'), cor: 'verde-escuro' },
    { 
      titulo: 'Finalizado com pendências', 
      valor: getValor('resolvido mas aguarda homologação do cliente', 'situacao') + 
            getValor('resolvido com pendencia de pf', 'situacao') +
            getValor('resolvido com pendência de pf', 'situacao'), 
      cor: 'rosa' 
    },
  ];

  // --- SUA LÓGICA ORIGINAL DE FILTRAGEM (PRESERVADA) ---
  const demandasFiltradas = demandasReais.filter(item => {
    if (filtroAtivo === 'Total de demandas') return true;    
    
    const deParaFiltros = {
      'Atrasado': { campo: 'situacao', termo: 'atrasado' },      
      'Sem análise': { campo: 'situacao', termo: 'sem análise' },
      'Aguardando entrega': { campo: 'situacao', termo: 'aguardando entrega digidata (no prazo)' },
      'Sem previsão': { campo: 'situacao', termo: 'aguardando novo prazo e pacote digidata' },
      'Aguardando Celepar testar': { campo: 'situacao', termo: 'aguardando celepar testar' },
      'Aguardando Cliente': { campo: 'situacao', termo: 'aguardando cliente homologar' },
      'Finalizado': { campo: 'estado', termo: 'resolvido' },
      'Finalizado com pendências': { 
        campo: 'situacao',        
        termos: ['resolvido mas aguarda homologação do cliente', 'resolvido com pendencia de pf', 'resolvido com pendência de pf']
      },
    };

    const config = deParaFiltros[filtroAtivo] || { campo: 'estado', termo: filtroAtivo.toLowerCase() };
    const estadoItem = item.estado ? String(item.estado).trim().toLowerCase() : '';
    const valorItem = item[config.campo] ? String(item[config.campo]).trim().toLowerCase() : '';

    if (config.campo === 'situacao' && (estadoItem === 'resolvido' || estadoItem === 'cancelado')) return false;
    if (config.termos) return config.termos.some(t => t.trim().toLowerCase() === valorItem);
    return valorItem === config.termo.trim().toLowerCase();
  });

  // --- FILTRO ADICIONAL DE TEXTO DENTRO DO POP-UP ---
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
    setModalAberto(true); // Abre a gaveta de dados na mesma tela
  };

  return (
    <div className="container-geral">
      <Sidebar />
      <main className="dashboard-content">
        <header className="dashboard-header">
          <h1>Demandas com a Digidata</h1>
          <p className="dashboard-sub">Clique em qualquer indicador para abrir e detalhar os registros</p>
        </header>
  
        {/* FEEDBACK DE CARREGAMENTO INTEGRAÇÃO BANCO */}
        {demandasReais.length === 0 && !statusErro ? (
          <div className="loading-fullscreen">
            <Loader2 className="animate-spin" size={36} />
            <p>Carregando dados da API...</p>
          </div>
        ) : (
          /* GRID EXPANDIDO COM CARDS MAIORES COBRINDO A TELA */
          <section className="cards-grid-fullscreen">
            {categorias.map((cat) => (
              <div 
                key={cat.titulo}
                className={`card-gigante-novo ${cat.cor} ${filtroAtivo === cat.titulo && modalAberto ? 'active' : ''}`}
                onClick={() => {
                  // SE FOR O TOTAL DE DEMANDAS, REDIRECIONA PARA A PÁGINA LISTAR
                  if (cat.titulo === 'Total de demandas') {
                    router.push('/listar');
                  } else {
                    // SE FOR QUALQUER OUTRO STATUS, ABRE A GAVETA NORMALMENTE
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
        )}
  
        {/* GAVETA LATERAL POP-UP (CONTEXTO EM TELA) */}
        {modalAberto && (
          <div className="gaveta-overlay" onClick={() => setModalAberto(false)}>
            <div className="gaveta-container" onClick={(e) => e.stopPropagation()}>
              
              <header className="gaveta-header">
                <div>
                  <h2>{filtroAtivo}</h2>
                  <p>Encontrados {demandasExibicaoFinal.length} registros</p>
                </div>
                <button className="btn-close-gaveta" onClick={() => setModalAberto(false)}>
                  <X size={20} />
                </button>
              </header>
  
              {/* Input de filtro interno rápido */}
              <div className="gaveta-busca">
                <Search size={16} />
                <input 
                  type="text" 
                  placeholder="Pesquisar por PDS, analista..." 
                  value={buscaInterna}
                  onChange={(e) => setBuscaInterna(e.target.value)}
                />
              </div>
  
              {/* Corpo da lista rolável */}
              <div className="gaveta-corpo">
                {statusErro ? (
                  <div className="erro-conexao-box">
                    Erro de comunicação com a API (Status: {statusErro})
                  </div>
                ) : demandasExibicaoFinal.length > 0 ? (
                  <div className="gaveta-lista">
                    {demandasExibicaoFinal.map((item) => (
                      <div 
                        key={item.anotacao_id}
                        className="demanda-lista-card"
                        onClick={() => router.push(`/visualizar?id=${item.id}`)}
                      >
                        <div className="card-linha-um">
                          <span className="card-pds-badge">{item.pdsdigidata || 'Sem PDS'}</span>                          
                        </div>
                        
                        <p className="card-txt-obs">{item.observacao || 'Sem observações gravadas.'}</p>
                        
                        <div className="card-linha-dados">
                          <span><User size={12} /> {item.responsavel || 'Sem Analista'}</span>
                          <span><Layers size={12} /> PF: {item.pf || item.pfs || '0'}</span>
                          <span className="card-sgat-badge"><FileText size={12} /> OS: {item.sgat || item.ossgat || '--'}</span>
                          <span><Calendar size={12} /> Aberto em: {formatarData(item.abertura || item.pdsabertoem || '-')}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="gaveta-vazia">
                    <HelpCircle size={32} />
                    <p>Nenhuma demanda localizada para os filtros vigentes.</p>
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