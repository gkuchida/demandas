"use client";

import React, { useState, useEffect } from 'react';
import Sidebar from '../componentes/sidebar/sidebar';
import { Search, Loader2 } from 'lucide-react'; 
import './estilo.css';

export default function SGAT() {
  const [osAgrupadas, setOsAgrupadas] = useState({});
  const [busca, setBusca] = useState(''); 
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const carregarEAgruparDoBanco = async () => {
      setLoading(true);
      try {
        const resposta = await fetch('http://10.15.22.19:2000/');
        if (!resposta.ok) throw new Error(`Erro na API: ${resposta.status}`);

        const dadosDoBanco = await resposta.json();

        if (Array.isArray(dadosDoBanco)) {
          
          // 1. FILTRO DE DUPLICADOS: Garante apenas a linha mais recente por PDS no banco
          const mapaUltimaAtualizacaoPDS = {};
          
          dadosDoBanco.forEach(item => {
            if (!item) return;
            
            // Tratamento rígido para focar na coluna exata do banco
            const pdsCompleto = String(item.PDSDIGIDATA || '').trim();
            const osValida = String(item.SGAT || 'Sem OS').trim();
            
            // Cria uma chave única combinada
            const chaveUnica = `${pdsCompleto}_${osValida}`;
            
            const idAtual = Number(item.ID || 0);
            const idExistente = mapaUltimaAtualizacaoPDS[chaveUnica] ? Number(mapaUltimaAtualizacaoPDS[chaveUnica].ID || 0) : -1;

            if (idAtual > idExistente) {
              mapaUltimaAtualizacaoPDS[chaveUnica] = item;
            }
          });

          // 2. AGRUPAMENTO INTEGRAL POR SGAT
          const listaRegistrosUnicos = Object.values(mapaUltimaAtualizacaoPDS);
          
          const agrupado = listaRegistrosUnicos.reduce((acc, item) => {
            const osChave = String(item.SGAT || 'Sem OS').trim();
            const cliente = String(item.CLIENTE || 'Sem Cliente').toUpperCase();
            
            // Extrai apenas o primeiro número limpo caso o banco traga strings concatenadas com ":"
            const pdsRaw = String(item.PDSDIGIDATA || '').trim();
            const pdsLimpo = pdsRaw.includes(':') ? pdsRaw.split(':')[0].trim() : pdsRaw;

            const pfOriginal = item.PF || '0';
            const dataAbertura = item.ABERTURA || '-';
            const dataFim = item.FIM || '-';

            const itemNormalizado = {
              pdsdigidata: pdsLimpo,
              cliente: cliente,
              sgat: osChave,
              pf: pfOriginal,
              abertura: dataAbertura,
              fim: dataFim
            };

            if (!acc[osChave]) {
              acc[osChave] = { 
                titulo: osChave, 
                cliente: cliente, 
                demandas: [], 
                totalPF: 0 
              };
            }
            
            acc[osChave].demandas.push(itemNormalizado);

            const valorPF = parseFloat(String(pfOriginal).replace(',', '.'));
            acc[osChave].totalPF += isNaN(valorPF) ? 0 : valorPF;
            
            return acc;
          }, {});

          setOsAgrupadas(agrupado);
        }
      } catch (erro) {
        console.error("Erro ao carregar dados do SGAT:", erro);
      } finally {
        setLoading(false);
      }
    };

    carregarEAgruparDoBanco();
  }, []);

  // 3. ORDENAÇÃO MATEMÁTICA RÍGIDA: Do maior número de OS para o menor
  const idsFiltrados = Object.keys(osAgrupadas).filter(id => {
    const termo = busca.toLowerCase();
    const os = osAgrupadas[id];
    return (
      os.titulo.toLowerCase().includes(termo) || 
      os.cliente.toLowerCase().includes(termo) ||
      os.demandas.some(d => String(d.pdsdigidata).toLowerCase().includes(termo))
    );
  })
  .sort((a, b) => {
    const numA = parseInt(a.replace(/\D/g, ''), 10);
    const numB = parseInt(b.replace(/\D/g, ''), 10);

    if (!isNaN(numA) && !isNaN(numB)) {
      return numB - numA; // Maior OS vai pro topo da tela automaticamente
    }
    if (isNaN(numA)) return 1;
    if (isNaN(numB)) return -1;
    return 0;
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

  return (
    <div className="container-geral">
      <Sidebar />
      <main className="main-layout">
        <header className="page-header">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
            <div>
              <h1>Painel SGAT</h1>
              <p>Consolidado de Ordens de Serviço vindo do Banco de Dados</p>
            </div>
            
            <div className="input-busca" style={{ maxWidth: '300px' }}>
              <Search size={18} />
              <input 
                type="text"
                placeholder="Buscar OS, Cliente ou PDS..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>
        </header>

        <section className="grid-sgat">
          {loading ? (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '100px', color: '#1e293b' }}>
              <Loader2 className="animate-spin" size={40} style={{ margin: '0 auto 15px auto', color: '#2563eb' }} />
              <p>Consultando banco de dados e organizando OSs...</p>
            </div>
          ) : idsFiltrados.length > 0 ? (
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
                      <th style={{ textAlign: 'right' }}>PF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {osAgrupadas[idGrupo].demandas.map((d, idx) => (
                      <tr key={idx}>                                    
                        <td>{idx + 1}</td>
                        <td className="pds-numero" style={{ fontWeight: '600' }}>{d.pdsdigidata}</td>
                        <td className="data-col">{formatarData(d.abertura)}</td>
                        <td className="data-col">{formatarData(d.fim)}</td>
                        <td className="pf-valor" style={{ textAlign: 'right' }}>{d.pf || '0'}</td>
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