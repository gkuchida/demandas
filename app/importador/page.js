"use client";

import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { FileUp, Database, Trash2, CheckCircle } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';

export default function Importador() {
  const [status, setStatus] = useState("Aguardando arquivo...");

  const formatarData = (dataEntrada) => {    
    if (!dataEntrada || dataEntrada === '-' || dataEntrada === "" || dataEntrada === "--") return '-';

  // Se a data vier no formato M/D/YY ou MM/DD/YYYY (comum no Excel lido como string)
  if (typeof dataEntrada === 'string' && dataEntrada.includes('/')) {
    const partes = dataEntrada.split('/');
    
    // Se a primeira parte for maior que 12, já está no formato DD/MM/AAAA
    if (parseInt(partes[0]) > 12) return dataEntrada;

    // Caso contrário, assumimos que é MM/DD/YY
    if (partes.length === 3) {
      const dia = partes[1].padStart(2, '0');
      const mes = partes[0].padStart(2, '0');
      let ano = partes[2];
      
      // Corrigir ano de 2 dígitos (26 -> 2026)
      if (ano.length === 2) ano = "20" + ano;
      
      return `${dia}/${mes}/${ano}`;
    }
  }

  try {
    const d = new Date(dataEntrada);
    if (isNaN(d.getTime())) return dataEntrada;

    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();

    return `${dia}/${mes}/${ano}`;
  } catch (e) {
    return dataEntrada;
  }        
  };

  const processarExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setStatus("Processando dados...");
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const workbook = XLSX.read(bstr, { type: 'binary' });
        const sheet = workbook.Sheets[workbook.SheetNames[1]];        
        const dadosMatriz = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false });

        if (dadosMatriz.length <= 1) {
          setStatus("Erro: Planilha vazia ou sem dados.");
          return;
        }

        const dadosAgrupados = {};
        
        for (let i = 1; i < dadosMatriz.length; i++) {
          const linha = dadosMatriz[i];       
          const pdsOriginal = linha[0]; 

          if (pdsOriginal) {
            const pdsLimpo = String(pdsOriginal).replace("PDS:", "").trim();
            
            if (!dadosAgrupados[pdsLimpo]) {
              const antigo = localStorage.getItem(`demanda_${pdsLimpo}`);
              dadosAgrupados[pdsLimpo] = antigo ? JSON.parse(antigo) : [];
            }

            // Função interna para tratar o vazio por índice
            const v = (indice) => {
              const valor = linha[indice];
              return (valor !== undefined && valor !== null && String(valor).trim() !== "") ? valor : "-";
            };

            dadosAgrupados[pdsLimpo].push({
                pdsdigidata: v(0),                
                pdscliente: v(1),  
                responsavel: v(2), 
                cliente: v(3),     
                abertura: formatarData(v(4)),    
                previsao: formatarData(v(5)),    
                entrega: formatarData(v(6)),     
                testes: v(8),      
                estado: v(9),      
                pf: v(10),          
                fim: formatarData( v(11)),        
                sgat: v(12),       
                faturado: formatarData(v(14)),   
                situacao: v(18),   
                analisado: formatarData(v(19)),  
                observacao: v(20), 
                dataImportacao: new Date().toLocaleDateString()
            });
          }
        }

        // Salva no LocalStorage
        Object.keys(dadosAgrupados).forEach(pds => {
          localStorage.setItem(`demanda_${pds}`, JSON.stringify(dadosAgrupados[pds]));
        });

        setStatus(`Sucesso! Importação concluída.`);
        alert(`Planilha processada com colunas fixas!`);
        
      } catch (err) {
        console.error(err);
        setStatus("Erro na leitura.");
      }
    };

    reader.readAsBinaryString(file);
  };    

  return (
    <div className="container-geral">
      <Sidebar />
      <main className="main-layout">
        <section className="coluna-cadastro">
          <header className="page-header">
            <h1>Importador de Histórico</h1>
            <p>Status: <span style={{color: '#3182ce', fontWeight: 'bold'}}>{status}</span></p>
          </header>

          <div className="formulario-demanda">
            <div className="import-box" style={{border: '2px dashed #3182ce', padding: '40px', textAlign: 'center'}}>
              <FileUp size={48} color="#3182ce" />
              <h2 style={{margin: '15px 0'}}>Arraste ou Selecione a Planilha</h2>
              <input type="file" accept=".xlsx, .xls" onChange={processarExcel} id="fileInput" hidden />
              <label htmlFor="fileInput" className="btn-salvar" style={{cursor: 'pointer', display: 'inline-block'}}>
                CARREGAR EXCEL
              </label>
            </div>
            
            <div style={{marginTop: '20px', padding: '15px', background: '#ebf8ff', borderRadius: '8px', color: '#2c5282'}}>
              <CheckCircle size={18} style={{verticalAlign: 'middle', marginRight: '8px'}}/>
              <strong>Dica:</strong> Você pode subir várias planilhas. O sistema vai juntar os dados pelo número do PDS.
            </div>
          </div>
        </section>

        <aside className="coluna-recentes">
          <div className="card-recente" style={{borderLeft: '4px solid #e53e3e'}}>
            <h3>Limpar Tudo</h3>
            <p style={{fontSize: '12px', color: '#666'}}>Use apenas se quiser deletar todas as planilhas e começar do zero.</p>
            <button onClick={() => {if(confirm("Apagar banco?")) localStorage.clear(); window.location.reload()}} 
                    className="btn-excluir-final" style={{background: '#e53e3e', marginTop: '10px'}}>
              <Trash2 size={16} /> RESETAR SISTEMA
            </button>
          </div>
        </aside>
      </main>
    </div>
  );
}