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
          
          // 1. PADRONIZAÇÃO DE CHAVES
          const dadosNormalizados = dadosDoBanco.map(item => {
            const itemFormatado = {};
            for (let chave in item) {
              itemFormatado[chave.toLowerCase()] = item[chave];
            }
            return itemFormatado;
          });

          // 2. FILTRO DINÂMICO: Regra matemática + Filtros de texto solicitados
          const dadosFiltradosPorOS = dadosNormalizados.filter(item => {
            if (!item || !item.sgat) return false;
            
            const sgatTexto = String(item.sgat).trim();

            // Descarta se começar com "OS" (independente de maiúscula/minúscula)
            if (sgatTexto.toUpperCase().startsWith("OS")) return false;

            // Descarta se contiver hifen ou barra
            if (sgatTexto.includes("-") || sgatTexto.includes("/")) return false;
            
            // Extrai apenas os números do campo SGAT para a regra matemática
            const numeroOS = parseInt(sgatTexto.replace(/\D/g, ''), 10) || 0;
            
            // Mantém apenas da OS 89 para cima
            return numeroOS >= 89;
          });

          // 3. FILTRO DE DUPLICADOS (Apenas o ID mais recente por PDS)
          const mapaUltimaAtualizacaoPDS = {};
          
          dadosFiltradosPorOS.forEach(item => {
            const pdsCompleto = String(item.pdsdigidata || '').trim();
            const osValida = String(item.sgat || 'Sem OS').trim();
            const chaveUnica = `${pdsCompleto}_${osValida}`;
            
            const idAtual = Number(item.id || 0);
            const idExistente = mapaUltimaAtualizacaoPDS[chaveUnica] ? Number(mapaUltimaAtualizacaoPDS[chaveUnica].id || 0) : -1;

            if (idAtual > idExistente) {
              mapaUltimaAtualizacaoPDS[chaveUnica] = item;
            }
          });

          // 4. AGRUPAMENTO INTEGRAL POR SGAT
          const listaRegistrosUnicos = Object.values(mapaUltimaAtualizacaoPDS);
          
          const agrupado = listaRegistrosUnicos.reduce((acc, item) => {
            const osChave = String(item.sgat || 'Sem OS').trim();
            const cliente = String(item.cliente || 'Sem Cliente').toUpperCase();
            
            const pdsRaw = String(item.pdsdigidata || '').trim();
            const pdsLimpo = pdsRaw.includes(':') ? pdsRaw.split(':')[0].trim() : pdsRaw;

            const pfOriginal = item.pf || item.pfs || '0';
            const dataAbertura = item.abertura || item.pdsabertoem || '-';
            const dataFim = item.fim || '-';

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

  // 5. ORDENAÇÃO E BUSCA EM TELA (MAIOR OS PRO MENOR)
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
    const numA = parseInt(a.replace(/\D/g, ''), 10) || 0;
    const numB = parseInt(b.replace(/\D/g, ''), 10) || 0;
    return numB - numA;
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
              <h1>OS SGAT</h1>
              <p>Listagem de PDS Mantis relacionados à OS de faturamento (SGAT)</p>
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
              Nenhuma Ordem de Serviço válida encontrada para "{busca}".
            </p>
          )}
        </section>
      </main>
    </div>
  );
}