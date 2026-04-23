"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../componentes/sidebar/sidebar';
import './dashboard.css';

export default function Dashboard() {
  const router = useRouter();
  const [demandasReais, setDemandasReais] = useState([]);
  const [filtroAtivo, setFiltroAtivo] = useState('Total de demandas');

  useEffect(() => {
    const carregarDados = () => {
      try {
        const chaves = Object.keys(localStorage);
        const lista = chaves
          .filter(key => key.startsWith('demanda_'))
          .map(key => {
            const dadoRaw = localStorage.getItem(key);
            if (!dadoRaw) return null;
            const dado = JSON.parse(dadoRaw);
            return Array.isArray(dado) ? dado[dado.length - 1] : dado;
          })
          .filter(Boolean);
        setDemandasReais(lista);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };
    carregarDados();
  }, []);

  const getValor = (texto, campo = 'estado') => {
    if (texto === 'Total') return demandasReais.length;
    return demandasReais.filter(d => {
      const valor = d && d[campo] ? String(d[campo]).toLowerCase() : '';
      return valor.includes(texto.toLowerCase());
    }).length;
  };

  const categorias = [
    { titulo: 'Total de demandas', valor: getValor('Total'), cor: 'cinza' },
    { titulo: 'Atrasados', valor: getValor('atrasado', 'situacao'), cor: 'vermelho' },
    { titulo: 'Sem análise', valor: getValor('sem análise', 'situacao'), cor: 'azul-claro' },
    { titulo: 'Aguardando entrega', valor: getValor('aguardando entrega', 'situacao'), cor: 'creme' },
    { titulo: 'Sem previsão', valor: getValor('aguardando previsao', 'situacao'), cor: 'indigo' },
    { titulo: 'Aguardando Celepar testar', valor: getValor('celepar testar', 'situacao'), cor: 'ambar' },
    { titulo: 'Aguardando Cliente', valor: getValor('cliente homologar', 'situacao'), cor: 'roxo' },
    { titulo: 'Finalizado', valor: getValor('finalizado', 'situacao'), cor: 'verde-escuro' },
    { titulo: 'Finalizado com pendências', valor: getValor('pendências', 'situacao'), cor: 'rosa' },
  ];

  const demandasFiltradas = demandasReais.filter(item => {
    if (filtroAtivo === 'Total de demandas') return true;
    
    // Mapeamento para garantir que o clique no card use o mesmo termo de busca da função getValor
    const deParaFiltros = {
      'Atrasados': { campo: 'situacao', termo: 'atrasado' },      
      'Sem análise': { campo: 'situacao', termo: 'sem análise' },
      'Aguardando entrega': { campo: 'situacao', termo: 'aguardando entrega' },
      'Aguardando nova previsao': { campo: 'situacao', termo: 'aguardando nova previsao' },
      'Celepar testar': { campo: 'situacao', termo: 'celepar testar' },
      'Cliente homologar': { campo: 'situacao', termo: 'cliente homologar' },
      'Finalizado': { campo: 'situacao', termo: 'finalizado' },
      'Com pendencias': { campo: 'situacao', termo: 'pendências' }
    };

    const config = deParaFiltros[filtroAtivo] || { campo: 'estado', termo: filtroAtivo.toLowerCase() };
    const valorItem = item[config.campo] ? String(item[config.campo]).toLowerCase() : '';
    
    return valorItem.includes(config.termo);
  });

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '--' || dataStr === '-') return '--';
    if (dataStr.includes('/')) return dataStr;
    const partes = dataStr.split('-');
    if (partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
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
              <div className="card-value">{cat.valor}</div>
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
                <th>Analisado em</th>
                <th>PFs</th>
                <th>OS SGAT</th>                
                <th>Finalizado em</th>
              </tr>
            </thead>
            <tbody>
              {demandasFiltradas.length > 0 ? (
                demandasFiltradas.map((item, idx) => (
                  <tr 
                    key={idx} 
                    onClick={() => router.push(`/visualizar?pds=${item.pdsdigidata}`)} 
                    className="linha-clicavel"
                  >
                    <td><strong>{item.situacao || '-'}</strong></td>
                    <td>{item.estado}</td>
                    <td className="pds-text"><strong>{item.pdsdigidata}</strong></td>
                    <td>{formatarData(item.abertura || '-')}</td>
                    <td>{item.responsavel || '-'}</td>
                    <td style={{textAlign: 'center'}}>{item.testes || 0}</td>
                    <td>{formatarData(item.analisado) || '-'}</td>
                    <td>{item.pf}</td>
                    <td>{item.sgat}</td>
                    <td>{formatarData(item.fim) || '-'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  {/* Ajustado colSpan para 10 para cobrir todas as colunas da tabela */}
                  <td colSpan={10} style={{textAlign: 'center', padding: '40px', color: '#666'}}>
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