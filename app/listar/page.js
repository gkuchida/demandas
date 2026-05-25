"use client";

import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import './estilo.css';
import Dadosdemandas from '../dados.json';

export default function VerTudo() {
  const [demandas, setDemandas] = useState([]);
  const [busca, setBusca] = useState('');
  const router = useRouter();

  useEffect(() => {
    const listagem = [];
    for (let i = 0; i < localStorage.length; i++) {
    
      const chave = localStorage.key(i);
      
      if (chave && chave.startsWith('demanda_')) {
        try {
          const dados = JSON.parse(localStorage.getItem(chave));
          const ultima = Array.isArray(dados) ? dados[dados.length - 1] : dados;
          if (ultima) listagem.push(ultima);
        } catch (e) {
          console.error("Erro ao ler PDS:", chave);
        }
      }
    }
    listagem.sort((a, b) => {
      const converterData = (item) => {        
      const dataStr = item.abertura || item.pdsabertoem;
        
        if (!dataStr || dataStr === '-' || dataStr === '--') return new Date(0);
        
        if (dataStr.includes('/')) {
          const [dia, mes, ano] = dataStr.split('/');
          return new Date(ano, mes - 1, dia);
        }
        
        const dataIso = new Date(dataStr);
        return isNaN(dataIso.getTime()) ? new Date(0) : dataIso;
      };

      // Ordena do mais recente (B) para o mais antigo (A)
      return converterData(b) - converterData(a);
    });
    // ------------------------------------------

    setDemandas(listagem);
  }, []);

  // Filtro: busca por pedaços em qualquer um desses campos
  const filtradas = demandas.filter(d => {
  const termo = busca.toLowerCase();
    
    return (
      // Busca no PDS (converte para string e busca o pedaço)
      d.pdsdigidata?.toString().toLowerCase().includes(termo) || 
      
      // Busca nos demais campos
      d.cliente?.toLowerCase().includes(termo) ||
      d.responsavel?.toLowerCase().includes(termo) ||
      d.estado?.toLowerCase().includes(termo) ||
      d.situacao?.toLowerCase().includes(termo) ||
      d.observacao?.toLowerCase().includes(termo)    
    );
  });

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '-') return '-';
    return dataStr.includes('-') ? dataStr.split('-').reverse().join('/') : dataStr;
  };

  return (
    <div className="lista-wrapper">
      <div className="lista-header">
        <div className="titulo-secao">
          <h1>Todas as Demandas</h1>
          <span className="badge-count">{filtradas.length} itens</span>
        </div>
        
        <div className="barra-acoes">
          <div className="input-busca">
            <Search size={16} />
            <input 
              placeholder="Buscar por PDS, Cliente, Analista ou Status..." 
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="tabela-container">
        <table className="tabela-limpa">
          <thead>
            <tr>
              <th className="col-pds">PDS</th>
              <th>Cliente</th>
              <th>Analista</th>
              <th>Aberto</th>
              <th>Estado</th>
              <th>Previsão</th>
              <th>Situação</th>             
              <th className="text-center">PFs</th>
              <th>SGAT</th>
              <th>Última Obs</th>
            </tr>
          </thead>
          <tbody>
            {filtradas.length > 0 ? (
              filtradas.map((d, i) => (
                <tr 
                  key={i} 
                  className="linha-clicavel" 
                  onClick={() => router.push(`/visualizar?pds=${d.pdsdigidata}`)}
                >
                  <td className="col-pds">{d.pdsdigidata}</td>
                  <td className="font-semibold">{d.cliente?.toUpperCase() || '-'}</td>                  
                  <td>{d.responsavel || '-'}</td>
                  <td>{formatarData(d.abertura || d.pdsabertoem || '-')}</td>               
                  <td>
                    <span className={`status-tag ${d.estado?.toLowerCase().replace(/\s/g, '-')}`}>
                      {d.estado}
                    </span>
                  </td>                 
                  <td>{formatarData(d.previsao || d.previsaoentrega)}</td>
                  <td>{d.situacao || '-'}</td>
                  <td className="text-center">{d.pf || d.pfs || '0'}</td>
                  <td>{d.sgat || d.ossgat || '-'}</td>
                  <td className="col-obs" title={d.observacao}>
                    {d.observacao || '-'}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="text-center" style={{padding: '40px', color: '#64748b'}}>
                  Nenhuma demanda encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}