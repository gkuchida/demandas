"use client";

import React, { useState, useEffect } from 'react';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';

export default function SGAT() {
  const [osAgrupadas, setOsAgrupadas] = useState({});

  useEffect(() => {
    const carregarEAgrupar = () => {
        const chaves = Object.keys(localStorage);
        
        // 1. Pega tudo do localStorage
        const todasAsEntradas = chaves
          .filter(key => key.startsWith('demanda_'))
          .map(key => JSON.parse(localStorage.getItem(key)))
          .flat();
      
        // 2. Filtro de segurança (Pega a versão mais recente de cada PDS dentro da OS)
        const mapaChaveUnica = {};
        todasAsEntradas.forEach(item => {
          const os = item.sgat || item.ossgat || 'Sem OS';
          const pds = item.pdsdigidata;
          const chaveCombinada = `${pds}_${os}`;
      
          if (!mapaChaveUnica[chaveCombinada] || 
              new Date(item.ultimaAlteracao) > new Date(mapaChaveUnica[chaveCombinada].ultimaAlteracao)) {
            mapaChaveUnica[chaveCombinada] = item;
          }
        });
      
        // 3. AGRUPAMENTO DEFINITIVO POR NÚMERO DE OS
        const agrupado = Object.values(mapaChaveUnica).reduce((acc, item) => {          
          const osChave = item.sgat || item.ossgat || 'Sem OS';
          const cliente = (item.cliente || 'Sem Cliente').toUpperCase();
          
          // Se não existe a "gaveta" para essa OS, cria agora
          if (!acc[osChave]) {
              acc[osChave] = { 
                  titulo: osChave, 
                  cliente: cliente, 
                  demandas: [], 
                  totalPF: 0 
              };
          }
          
          // Adiciona a demanda na tabela daquela OS
          acc[osChave].demandas.push(item);
          
          // Soma o PF
          const valorPF = parseFloat(String(item.pf || 0).replace(',', '.'));
          acc[osChave].totalPF += isNaN(valorPF) ? 0 : valorPF;
          
          return acc;
        }, {});
      
        setOsAgrupadas(agrupado);
      };

    carregarEAgrupar();
  }, []);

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
      <main className="main-layout">
        <header className="page-header">
          <h1>Painel SGAT</h1>
          <p>Consolidado de Ordens de Serviço e Produtividade (PF)</p>
        </header>

        <section className="grid-sgat">
            {Object.keys(osAgrupadas).map(idGrupo => (
                <div key={idGrupo} className="card-os">
                    <div className="card-os-header">
                        <h2>OS {osAgrupadas[idGrupo].titulo} - {osAgrupadas[idGrupo].cliente}</h2>
                        <span className="pf-badge">
                            {osAgrupadas[idGrupo].totalPF.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} PF
                        </span>
                    </div>
                
                    <table className="tabela-sgat">
                        <thead>
                            <tr>
                                <th>Nº</th>
                                <th>PDS</th>
                                <th>Criado em</th>
                                <th>Concluído em</th>
                                <th style={{textAlign: 'right'}}>PF</th>
                            </tr>
                        </thead>
                        <tbody>
                            {osAgrupadas[idGrupo].demandas.map((d, idx) => (
                                <tr key={idx}>                                    
                                    <td>{idx + 1}</td>
                                    <td className="pds-numero">{d.pdsdigidata}</td>
                                    <td className="data-col">{formatarData(d.abertura || d.dataCriacao || '-')}</td>
                                    <td className="data-col">{formatarData(d.fim || d.concluidoEm || '-')}</td>
                                    <td className="pf-valor" style={{textAlign: 'right'}}>{d.pf || '0'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ))}
        </section>
      </main>
    </div>
  );
}