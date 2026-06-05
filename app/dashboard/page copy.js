"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../componentes/sidebar/sidebar';
import './dashboard.css';

export default function Dashboard() {
  const router = useRouter();
  const [demandasReais, setDemandasReais] = useState([]);
  const [filtroAtivo, setFiltroAtivo] = useState('Total de demandas');
  const [statusErro, setStatusErro] = useState(null);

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
          // Padroniza as chaves para minúsculo
          const listagem = dadosDoBanco.map(item => {
            const itemFormatado = {};
            for (let chave in item) {
              itemFormatado[chave.toLowerCase()] = item[chave];
            }
            return itemFormatado;
          });

          // Ordena na tela colocando as últimas anotações criadas (maior ID) no topo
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

  const getValor = (texto, campo = 'estado') => {
    if (texto === 'Total') return demandasReais.length;
    return demandasReais.filter(d => {
      if (!d) return false;
      const estadoItem = d.estado ? String(d.estado).trim().toLowerCase() : '';
      if (campo === 'situacao' && (estadoItem === 'resolvido' || estadoItem === 'cancelado')) return false;
      return String(d[campo] || '').trim().toLowerCase() === texto.toLowerCase().trim();
    }).length;
  };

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

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '-' || dataStr === '--') return '-';
    return dataStr.includes('-') ? dataStr.split('-').reverse().join('/') : dataStr;
  };

  return (
    <div className="container-geral">
      <Sidebar />
      <main className="dashboard-content">
        <header className="dashboard-header">
          <h1>Demandas com a Digidata</h1>
        </header>

        <section className="cards-grid">
          {categorias.map((cat) => (
            <div 
              key={cat.titulo}
              className={`card-filtro ${cat.cor} ${filtroAtivo === cat.titulo ? 'active' : ''}`}
              onClick={() => setFiltroAtivo(cat.titulo)}
            >
              <div className="card-top">{cat.titulo}</div>
              <div className="card-value">{statusErro ? '?' : cat.valor}</div>
            </div>
          ))}
        </section>

        <section className="tabela-container">
          <table className="tabela-demandas">
            <thead>
              <tr>
                <th>Situação</th>
                <th>Estado</th>
                <th>PDS Mantis</th>
                <th>Aberto em</th>
                <th>Analista</th>                
                <th>Testes</th>
                <th>PFs</th>
                <th>OS SGAT</th>                
                <th>Observação</th>
              </tr>
            </thead>
            <tbody>
              {statusErro ? (
                <tr>                  
                  <td colSpan={9} style={{textAlign: 'center', padding: '40px', color: '#d9534f'}}>
                    <strong>Erro de comunicação com a API (Status: {statusErro})</strong>
                  </td>
                </tr>
              ) : demandasFiltradas.length > 0 ? (
                demandasFiltradas.map((item) => (
                  <tr 
                    key={item.anotacao_id} 
                    onClick={() => router.push(`/visualizar?id=${item.id}`)} 
                    className="linha-clicavel"
                  >
                    <td><strong>{item.situacao || '-'}</strong></td>
                    <td>{item.estado || '-'}</td>
                    <td className="pds-text"><strong>{item.pdsdigidata}</strong></td>
                    <td>{formatarData(item.abertura || item.pdsabertoem || '-')}</td>
                    <td>{item.responsavel || '-'}</td>
                    <td style={{textAlign: 'center'}}>{item.testes || 0}</td>
                    <td>{item.pf || item.pfs || '0'}</td>
                    <td>{item.sgat || item.ossgat || '-'}</td>
                    <td>{item.observacao || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>                  
                  <td colSpan={9} style={{textAlign: 'center', padding: '40px', color: '#666'}}>
                    Nenhuma demanda encontrada para o filtro: <strong>{filtroAtivo}</strong>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
}