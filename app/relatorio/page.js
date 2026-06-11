"use client";

import React, { useState, useEffect } from 'react';
import { Loader2, Download, FileSpreadsheet, AlertCircle } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import './estilo.css';

export default function Relatorios() {
  const [demandasReais, setDemandasReais] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    const carregarDadosDoBanco = async () => {
      setLoading(true);
      setErro(null);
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
      } catch (err) {
        setErro("Não foi possível conectar ao banco de dados.");
      } finally {
        setLoading(false);
      }
    };
    carregarDadosDoBanco();
  }, []);

  const normalizarTexto = (texto) => {
    return String(texto || '').normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  };

  const obterDemandasFiltradasPorCategoria = (tipoFiltro) => {
    const termosPendentes = [
      'resolvido mas aguarda homologação do cliente', 
      'resolvido com pendencia de pf', 
      'resolvido com pendência de pf', 
      'aguardando celepar testar', 
      'aguardando cliente homologar'
    ].map(normalizarTexto);

    return demandasReais.filter(item => {
      if (!item) return false;
      const estadoItem = normalizarTexto(item.estado);

      if (tipoFiltro === 'Finalizado com pendências') {
        const situacaoItem = normalizarTexto(item.situacao);
        return estadoItem === 'resolvido' && termosPendentes.includes(situacaoItem);
      }
      if (tipoFiltro === 'Finalizado') {
        const situacaoItem = normalizarTexto(item.situacao);
        return estadoItem === 'resolvido' && !termosPendentes.includes(situacaoItem);
      }
      if (normalizarTexto(tipoFiltro) === 'sem analise') {
        if (estadoItem === 'resolvido' || estadoItem === 'cancelado' || estadoItem === 'fechado') return false;
      } else {
        if (estadoItem === 'cancelado' || estadoItem === 'resolvido') return false; 
      }

      const deParaSituacoes = {
        'Atrasado': 'atrasado',
        'No prazo': 'aguardando entrega digidata (no prazo)',
        'Sem análise': 'sem análise',
        'Sem previsão': 'aguardando novo prazo e pacote digidata',
        'Em teste - Celepar': 'aguardando celepar testar',
        'Em homologação com o cliente': 'aguardando cliente homologar'
      };

      return normalizarTexto(item.situacao) === normalizarTexto(deParaSituacoes[tipoFiltro] || tipoFiltro);
    });
  };

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '-' || dataStr === '--') return '-';
    return dataStr.includes('-') ? dataStr.split('-').reverse().join('/') : dataStr;
  };

  // Nova função de conversão robusta para evitar "Invalid Date"
  const criarObjetoData = (dataStr) => {
    if (!dataStr || dataStr === '-' || dataStr === '--') return null;
    
    // Se a data já contiver '/', assume formato DD/MM/AAAA e converte para o construtor
    if (dataStr.includes('/')) {
      const [dia, mes, ano] = dataStr.split('/');
      return new Date(parseInt(ano), parseInt(mes) - 1, parseInt(dia));
    }
    
    // Se contiver '-', assume formato AAAA-MM-DD
    if (dataStr.includes('-')) {
      const [ano, mes, dia] = dataStr.split('-');
      // Corta possíveis strings de hora/timestamp caso venham juntas do banco
      return new Date(parseInt(ano), parseInt(mes) - 1, parseInt(dia.substring(0, 2)));
    }

    const tentativaDireta = new Date(dataStr);
    return isNaN(tentativaDireta.getTime()) ? null : tentativaDireta;
  };

  // Função que realiza a subtração: (Analisado em - Aberto em)
  const calcularDiferencaDias = (dataAbertoStr, dataAnalisadoStr) => {
    const dataInicio = criarObjetoData(dataAbertoStr);
    const dataFim = criarObjetoData(dataAnalisadoStr);
    
    if (!dataInicio || !dataFim) return '';
    
    // Zera as horas para calcular apenas dias inteiros (evita quebras por fusos horários)
    dataInicio.setHours(0, 0, 0, 0);
    dataFim.setHours(0, 0, 0, 0);
    
    const diferencaTempo = dataFim.getTime() - dataInicio.getTime();
    const diferencaDias = Math.ceil(diferencaTempo / (1000 * 60 * 60 * 24));
    
    return diferencaDias < 0 ? 0 : diferencaDias;
  };

  const gerarExcelAgrupado = async () => {
    if (demandasReais.length === 0) return;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Resumo de Demandas');

    const cabecalhoColunas = [
      "PDS", "Aberto em", "Analisado em", "Dias para análise", 
      "Previsão de ent", "Quantidade de Testes", "Observação", 
      "Analista", "Cliente", "OS SGAT", "PF"
    ];

    const blocosRelatorio = [
      { titulo: 'Atrasado', corHex: 'FF0000' },
      { titulo: 'Sem análise', corHex: '0066CC' },
      { titulo: 'Sem previsão', corHex: '4F46E5' },
      { titulo: 'Em teste - Celepar', corHex: 'D97706' },
      { titulo: 'Em homologação com o cliente', corHex: '7C3AED' }     
    ];

    let linhaAtual = 1;
    blocosRelatorio.forEach(bloco => {
      const itensDoBloco = obterDemandasFiltradasPorCategoria(bloco.titulo);
      const totalItens = itensDoBloco.length;

      const linhaTitulo = worksheet.getRow(linhaAtual);
      linhaTitulo.getCell(1).value = `${bloco.titulo} (${totalItens})`;
      linhaTitulo.getCell(1).font = { bold: true, color: { argb: bloco.corHex }, size: 12 };
      linhaAtual++;

      const linhaCabecalho = worksheet.getRow(linhaAtual);
      cabecalhoColunas.forEach((col, index) => {
        const celula = linhaCabecalho.getCell(index + 1);
        celula.value = col;
        celula.font = { bold: true, size: 10, color: { argb: '000000' } };
        celula.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'F1F5F9' } };
        celula.border = { top: { style: 'thin', color: { argb: 'CBD5E1' } }, bottom: { style: 'thin', color: { argb: '000000' } } };
      });
      linhaAtual++;

      if (totalItens > 0) {
        itensDoBloco.forEach(item => {
          const row = worksheet.getRow(linhaAtual);
          
          const dataAberturaOriginal = item.abertura || item.pdsabertoem || '';
          const dataAnalisadoOriginal = item.analisado || '';

          row.getCell(1).value = item.pdsdigidata || '';
          row.getCell(2).value = formatarData(dataAberturaOriginal);
          row.getCell(3).value = formatarData(dataAnalisadoOriginal);
          
          // Cálculo direto da diferença inserido na célula correspondente
          row.getCell(4).value = calcularDiferencaDias(dataAberturaOriginal, dataAnalisadoOriginal);
          
          row.getCell(5).value = formatarData(item.previsao);
          row.getCell(6).value = item.testes ? parseInt(item.testes) : 0;
          row.getCell(7).value = item.observacao || '';
          row.getCell(8).value = item.responsavel || '';
          row.getCell(9).value = item.cliente || '';
          row.getCell(10).value = item.sgat || item.ossgat || '';
          row.getCell(11).value = (item.pf && !isNaN(parseFloat(item.pf))) ? parseFloat(item.pf) : '';

          row.getCell(1).font = { color: { argb: '2563EB' }, underline: true };

          for (let i = 1; i <= cabecalhoColunas.length; i++) {
            row.getCell(i).border = {
              bottom: { style: 'thin', color: { argb: 'E2E8F0' } },
              left: { style: 'thin', color: { argb: 'E2E8F0' } },
              right: { style: 'thin', color: { argb: 'E2E8F0' } }
            };
          }
          linhaAtual++;
        });
      }
      linhaAtual += 2;
    });

    worksheet.columns.forEach(column => { column.width = 22; });
    const dataBuffer = await workbook.xlsx.writeBuffer();
    const dataBlob = new Blob([dataBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    saveAs(dataBlob, `Relatorio_Sincronizado_Dashboard_${new Date().toLocaleDateString('pt-BR').replace(/\//g, '-')}.xlsx`);
  };

  return (
    <div className="container-geral">
      <Sidebar />

      <main className="container-main">
        <header className="relatorios-header">
          <h1>Relatório Consolidado por Situação</h1>          
        </header>

        <div className="card-controle">          
          {loading ? (
            <div className="loading-container">
              <Loader2 className="animate-spin loader-icon"/>
              <span>Conectando à API e mapeando coleções...</span>
            </div>
          ) : erro ? (
            <div className="error-box">
              <AlertCircle className="error-icon"/>
              <div className="error-content">
                <strong className="error-title">Erro de Conexão</strong>
                <span>{erro}</span>
              </div>
            </div>
          ) : (
            <div className="card-content">
              <div className="info-header">
                <div className="icon-wrapper">
                  <FileSpreadsheet size={28} />
                </div>
                <div className="info-text-container">
                  <h3>Relatório Demandas x Situação</h3>                                                
                </div>
              </div>

              <p className="descritivo-texto">Este relatório apresenta as demandas que se encontram nas seguintes situações:</p>
              <ul className="lista-descritiva">
                <li>Em teste com a Celepar;</li>
                <li>Sem previsão de entrega pela Digidata;</li>
                <li>Em homologação com o cliente;</li>
                <li>Atrasadas por responsabilidade da Digidata.</li>
              </ul>
              <p className="descritivo-texto">O relatório será gerado em formato Excel e tem como objetivo fornecer uma visão consolidada das demandas pendentes que requerem acompanhamento.</p>
              <p className="descritivo-texto">Não serão consideradas neste relatório as demandas que, embora tenham passado por uma das situações acima, já tenham sido concluídas, resolvidas e faturadas.</p>                

              <button
                onClick={gerarExcelAgrupado}
                disabled={demandasReais.length === 0}
                className="btn-download"
              >
                <Download size={18} />
                Baixar Planilha Excel (.xlsx)
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}