"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Search, FileSearch, ClipboardList, Activity, CheckCircle2, Clock, CalendarCheck, CreditCard } from 'lucide-react';
import { useSearchParams } from 'next/navigation'; 
import './estilo.css';

export default function VisualizarDemanda() {
  const [pdsBusca, setPdsBusca] = useState('');
  const [historico, setHistorico] = useState([]);
  const [pesquisado, setPesquisado] = useState(false);
  
  const searchParams = useSearchParams();

  // Função de busca isolada para ser usada no Form e no useEffect
  const realizarBusca = useCallback((codigoPDS) => {
    if (!codigoPDS) return;

    const chave = `demanda_${codigoPDS}`;
    const dadosLocais = localStorage.getItem(chave);

    if (dadosLocais) {
      const dadosParsed = JSON.parse(dadosLocais);
      setHistorico(Array.isArray(dadosParsed) ? dadosParsed : [dadosParsed]);
      setPesquisado(true);
      setPdsBusca(codigoPDS); 
    } else {      
      setPesquisado(false);
      setHistorico([]);
    }
  }, []);

  
  useEffect(() => {
    const pdsDaUrl = searchParams.get('pds');
    if (pdsDaUrl) {
      realizarBusca(pdsDaUrl);
    }else{
      setPdsBusca('');
      setHistorico([]);
      setPesquisado(false);
    }
  }, [searchParams, realizarBusca]);

  const handleBuscar = (e) => {
    e.preventDefault();
    if (!pdsBusca) return alert("Digite o número da PDS");
    
    // 1. Pega todas as chaves do localStorage
    const todasAsChaves = Object.keys(localStorage);
    
    // 2. Procura uma chave que comece com 'demanda_' e contenha o que foi digitado
    const chaveEncontrada = todasAsChaves.find(chave => 
        chave.startsWith("demanda_") && 
        chave.toLowerCase().includes(pdsBusca.toLowerCase())
    );

    // 3. Se não encontrou nenhuma chave que combine
    if (!chaveEncontrada) {
        alert("PDS não encontrado!");
        setPesquisado(false);
        return;
    }

    // 4. Se encontrou, extraímos o ID real da chave encontrada     
    const idReal = chaveEncontrada.replace("demanda_", "");
    
    // 5. Passa o ID exato para a função que realiza a busca
    realizarBusca(idReal);
};

  const dadosGerais = historico.length > 0 ? historico[historico.length - 1] : null;

  const getStatusBadge = (estado) => {
    const estilo = estado?.toLowerCase() === 'novo' ? 'badge-azul' : 'badge-cinza';
    return <span className={`badge ${estilo}`}>{estado || '-'}</span>;
  };

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '--' || dataStr === '-') return '--';
    if (dataStr.includes('/')) return dataStr; 
    const partes = dataStr.split('-');
    if (partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };
{/*
  
  const getUltimaAlteracao = (row, index, array) => {
    if (index === 0) return "Cadastro inicial do PDS";
  
    const anterior = array[index - 1];
    const mudancas = [];
  
    const nomesCampos = {
      situacao: "o Status",
      previsao: "a Previsão",
      responsavel: "o Analista",
      observacao: "a Observação",
      pf: "os PFs",
      pfs: "os PFs",
      testes: "o campo Teste",
      testado: "o campo Teste",
      estado: "o Estado",
      sgat: "o SGAT/OS",
      pdscliente: "a PDS do Cliente",
      analisado: "o campo analisado" 
    };
  
    const camposIgnorados = ['dataRegistro', 'id', 'pdsdigidata', 'pdsabertoem', 'cliente','alteradoPor','criadoPor','ultimaAlteracao'];
  
    // Função auxiliar interna para garantir que qualquer string de data seja formatada
    const tratarValor = (valor) => {
      if (!valor || valor === "vazio") return "vazio";
      // Verifica se o valor tem formato de data ISO (Ex: 2026-04-22)
      const regexData = /^\d{4}-\d{2}-\d{2}$/;
      if (typeof valor === 'string' && regexData.test(valor)) {
        return formatarData(valor);
      }
      return valor;
    };
  
    Object.keys(row).forEach((chave) => {
      if (camposIgnorados.includes(chave)) return;
  
      let valorAtual = row[chave];
      let valorAnterior = anterior[chave];
  
      if (valorAtual !== valorAnterior && (valorAtual || valorAnterior)) {
        const nomeAmigavel = nomesCampos[chave] || `o campo ${chave}`;
  
        // Lógica para Observação
        if (chave.toLowerCase().includes('observacao')) {
          mudancas.push(`${nomeAmigavel} para: "${valorAtual || 'limpa'}"`);
        } 
        // Lógica para demais campos com formatação de data automática
        else {
          const vDe = tratarValor(valorAnterior);
          const vPara = tratarValor(valorAtual);
          mudancas.push(`${nomeAmigavel} (de "${vDe}" para "${vPara}")`);
        }
      }
    });
  
    if (mudancas.length === 0) return "Atualização de dados gerais";
  
    if (mudancas.length === 1) return `Alterou ${mudancas[0]}`;
    
    const ultimaMudanca = mudancas.pop();
    return `Alterou ${mudancas.join(", ")} e ${ultimaMudanca}`;
  };
*/}
const getUltimaAlteracao = (row) => {  
  const situacao = row.situacao && row.situacao !== "-" ? row.situacao : "";
  const obs = row.observacao && row.observacao !== "-" ? row.observacao : "";

  // Se tiver situação e observação, junta as duas
  if (situacao && obs) return `${situacao.toUpperCase()} - ${obs}`;
  if (situacao) return situacao.toUpperCase();
  if (obs) return obs;
  
  return "Atualização de registo via planilha";
};

  const nomesCampos = {
    situacao: "a Situação",
    previsao: "a Previsão",
    responsavel: "o Analista",
    observacao: "a Observação",
    pf: "os PFs",
    testes: "o campo Testado",
    estado: "o Status",
    sgat: "a OS SGAT",
    entrega: "a Entrega",
    faturado: "o Faturamento",
    analisado: "a Análise"
  };
  
  // Função para mapear o texto da situação para uma classe CSS
  const getClasseSituacao = (situacao) => {
    const s = situacao?.toLowerCase() || '';

    if (s.includes('novo prazo')) return 'status-purpura';
    if (s.includes('atrasado')) return 'status-vermelho';
    if (s.includes('sem análise')) return 'status-preto';
    if (s.includes('celepar testar')) return 'status-verde';
    if (s.includes('cliente homologar')) return 'status-roxo';
    if (s.includes('resolvido mas com pendências')) return 'status-rosa';
    
    return 'status-padrao';
  };

  return (
    <div className="atualizar-wrapper">
      <div className="busca-bar">
        <form onSubmit={handleBuscar} className="busca-form">
          <label>Consultar PDS:</label>
          <input 
            type="text" 
            placeholder="Ex: 12345" 
            value={pdsBusca}
            onChange={(e) => setPdsBusca(e.target.value)}
          />
          <button type="submit" className="btn-azul"><Search size={18} /> Buscar</button>
        </form>
      </div>

      <div className={`dados-container ${pesquisado ? 'ativo' : 'inativo'}`}>
        {!pesquisado ? (
          <div className="empty-state">
            <FileSearch size={48} />
            <p>Busque uma PDS para ver os detalhes e fluxo do processo.</p>
          </div>
        ) : (
          <div className="conteudo-visualizacao">            
            <div className="header-info">
              <div className="main-title">
                
                <p>{dadosGerais?.cliente?.toUpperCase()} • OS {dadosGerais?.sgat || dadosGerais?.ossgat || '-'}</p>
                <p style={{ fontSize: '12px', color: '#666' }}>
                  Última atualização por: <strong>{dadosGerais?.alteradoPor || dadosGerais?.criadoPor || '-'}</strong>
                </p>
              </div>                
                
                <div className={`status-centralizado ${getClasseSituacao(dadosGerais?.situacao)}`}>
                  <p>{dadosGerais?.situacao?.toUpperCase()}</p>
                </div>
              
              <div className="status-highlight">
                <label>Estado Atual</label>
                <p>{getStatusBadge(dadosGerais?.estado)}</p>
              </div>
            </div>
            <h2>PDS {dadosGerais?.pdsdigidata || pdsBusca}</h2>

            <div className="stepper-container">
              <div className={`step ${dadosGerais?.abertura || dadosGerais?.pdsabertoem ? 'active' : ''}`}>
                <div className="icon-wrapper"><Clock size={16} /></div>                  
                <div className="step-info">
                  <label>Abertura</label>
                  <span className="step-date">{formatarData(dadosGerais?.abertura || dadosGerais?.pdsabertoem)}</span>
                </div>
              </div>

              <div className="step-line"></div>
              <div className={`step ${dadosGerais?.analisado ? 'active' : ''}`}>
                <div className="icon-wrapper"><Search size={16} /></div>
                <div className="step-info">
                  <label>Análise</label>
                  <span className="step-date">{formatarData(dadosGerais?.analisado)}</span>
                </div>
              </div>

              <div className="step-line"></div>
              <div className={`step ${dadosGerais?.previsao || dadosGerais?.previsaoentrega ? 'active' : ''}`}>
                <div className="icon-wrapper"><CalendarCheck size={16} /></div>
                <div className="step-info">
                  <label>Previsão</label>
                  <span className="step-date">{formatarData(dadosGerais?.previsao || dadosGerais?.previsaoentrega)}</span>
                </div>
              </div>

              <div className="step-line"></div>
              <div className={`step ${dadosGerais?.fim || dadosGerais?.finalizadoem ? 'active' : ''}`}>
                <div className="icon-wrapper"><CheckCircle2 size={16} /></div>
                <div className="step-info">
                  <label>Finalização</label>
                  <span className="step-date">{formatarData(dadosGerais?.fim || dadosGerais?.finalizadoem)}</span>
                </div>
              </div>

              <div className="step-line"></div>
              <div className={`step ${dadosGerais?.faturado || dadosGerais?.faturadoem ? 'active' : ''}`}>
                <div className="icon-wrapper"><CreditCard size={16} /></div>
                <div className="step-info">
                  <label>Faturamento</label>
                  <span className="step-date">{formatarData(dadosGerais?.faturado || dadosGerais?.faturadoem)}</span>
                </div>
              </div>
            </div>

            <div className="grid-detalhes">
              <div className="card-minimal">
                <h3><ClipboardList size={18} /> Detalhes Técnicos</h3>
                <div className="info-row-item">
                   <div><label>PDS Cliente</label><p>{dadosGerais?.pdscliente || '-'}</p></div>
                </div>
                <div className="info-row-item">                                     
                   <div><label>Analista</label><p>{dadosGerais?.responsavel || '-'}</p></div>
                </div>
                <div className="info-row-item">
                   <div><label>PFs</label><p>{dadosGerais?.pf || dadosGerais?.pfs || '0'}</p></div>
                </div>
                <div className="info-row-item">
                   <div><label>Testado</label><p>{dadosGerais?.testes || dadosGerais?.testado || '-'}</p></div>
                </div>
                <div className="info-obs">
                   <label>Observação Geral</label>
                   <p className={dadosGerais?.observacao?.toLowerCase().includes('atras') ? 'text-alert' : ''}>
                     {dadosGerais?.observacao || 'Nenhuma observação registrada.'}
                   </p>
                </div>
              </div>

              <div className="card-minimal">

              <h3><Activity size={18} /> Log de Evolução</h3>
              <div className="timeline-list">
                {historico.length > 0 ? (
                  // .reverse() para mostrar a linha mais recente da planilha no topo
                  [...historico].reverse().map((row, index) => {
                    const descricao = getUltimaAlteracao(row);
                    const autor = row.responsavel && row.responsavel !== "-" ? row.responsavel : "Sistema";
                    
                    //A data de análise da planilha ou a data em que foi importada
                    const dataExibicao = row.analisado !== "-" ? row.analisado : row.dataImportacao;

                    return (
                      <div className="timeline-item" key={index} style={{ marginBottom: '15px', borderLeft: '2px solid #e2e8f0', paddingLeft: '15px' }}>
                        <div className="timeline-content">
                          <span className="time-date" style={{ fontSize: '11px', color: '#64748b' }}>
                            {dataExibicao || 'Sem data'}
                          </span>
                          
                          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#2563eb', display: 'block' }}>
                            Analista: {autor}
                          </span>

                          <p className="time-desc" style={{ marginTop: '5px', fontSize: '13px' }}>
                            {descricao}
                          </p>
                          
                          {/* Mostra o Estado/Status que estava nessa linha da planilha 
                          <div style={{ marginTop: '4px' }}>
                            <span className={`badge badge-cinza`} style={{ fontSize: '12px', padding: '2px 6px'}}>
                              Estado: {row.estado}
                            </span>
                          </div>
                          */}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p>Nenhum histórico encontrado para esta PDS.</p>
                )}
              </div>
            </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}