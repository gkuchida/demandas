"use client";

import React, { useState, useEffect } from 'react';
import Sidebar from '../componentes/sidebar/sidebar';
import { Search } from 'lucide-react'; 
import './estilo.css';

export default function SGAT() {
  const [osAgrupadas, setOsAgrupadas] = useState({});
  const [busca, setBusca] = useState(''); 

  useEffect(() => {
    const carregarEAgrupar = () => {
        const chaves = Object.keys(localStorage);
        
        const todasAsEntradas = chaves
          .filter(key => key.startsWith('demanda_'))
          .map(key => JSON.parse(localStorage.getItem(key)))
          .flat();
      
        const mapaChaveUnica = {};
        todasAsEntradas.forEach(item => {
          if (!item) return;
          const os = item.sgat || item.ossgat || 'Sem OS';
          const pds = item.pdsdigidata;
          const chaveCombinada = `${pds}_${os}`;
      
          if (!mapaChaveUnica[chaveCombinada] || 
              new Date(item.ultimaAlteracao) > new Date(mapaChaveUnica[chaveCombinada].ultimaAlteracao)) {
            mapaChaveUnica[chaveCombinada] = item;
          }
        });
      
        const agrupado = Object.values(mapaChaveUnica).reduce((acc, item) => {          
          const osChave = String(item.sgat || item.ossgat || 'Sem OS');
          const cliente = (item.cliente || 'Sem Cliente').toUpperCase();
          
          if (!acc[osChave]) {
              acc[osChave] = { 
                  titulo: osChave, 
                  cliente: cliente, 
                  demandas: [], 
                  totalPF: 0 
              };
          }
          
          acc[osChave].demandas.push(item);
          const valorPF = parseFloat(String(item.pf || 0).replace(',', '.'));
          acc[osChave].totalPF += isNaN(valorPF) ? 0 : valorPF;
          
          return acc;
        }, {});
      
        setOsAgrupadas(agrupado);
      };

    carregarEAgrupar();
  }, []);

  // LÓGICA DE FILTRO: Filtra as OSs pelo número da OS ou nome do Cliente
  const idsFiltrados = Object.keys(osAgrupadas).filter(id => {
    const termo = busca.toLowerCase();
    const os = osAgrupadas[id];
    return (
      os.titulo.toLowerCase().includes(termo) || 
      os.cliente.toLowerCase().includes(termo) ||
      os.demandas.some(d => String(d.pdsdigidata).toLowerCase().includes(termo)) // Busca também pelo PDS dentro da OS
    );
  })
  .sort((a, b) => {
    // Converte para número para ordenar corretamente (ex: 100 vem antes de 20)
    // Se não for número (ex: "Sem OS"), joga para o final
    const numA = parseInt(a.replace(/\D/g, '')) || 0;
    const numB = parseInt(b.replace(/\D/g, '')) || 0;
    return numB - numA; 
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
      <main className="main-layout">
        <header className="page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <div>
              <h1>Painel SGAT</h1>
              <p>Consolidado de Ordens de Serviço e Produtividade (PF)</p>
            </div>
            
            {/* CAMPO DE BUSCA */}
            <div className="input-busca" style={{ maxWidth: '300px' }}>
              <Search size={18} />
              <input 
                type="text"
                placeholder="Buscar OS, Cliente ou PDS..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
          </div>
        </header>

        <section className="grid-sgat">
            {idsFiltrados.length > 0 ? (
              idsFiltrados.map(idGrupo => (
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
              ))
            ) : (
              <p style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px', color: '#666' }}>
                Nenhuma Ordem de Serviço encontrada para "{busca}".
              </p>
            )}
        </section>
      </main>
    </div>
  );
}