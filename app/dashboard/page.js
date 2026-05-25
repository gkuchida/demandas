"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '../componentes/sidebar/sidebar';
import './dashboard.css';

export default function Dashboard() {
  const router = useRouter();
  const [demandasReais, setDemandasReais] = useState([]);
  const [filtroAtivo, setFiltroAtivo] = useState('Total de demandas');
{/*
  useEffect(() => {
    const carregarDados = () => {
      try {
        console.log(Object.keys(Dadosdemandas[0]));
        //const chaves = Object.keys(localStorage);
        const chaves = Object.keys(Dadosdemandas);
        console.log(chaves);
        let lista = chaves
          .filter(key => key.startsWith('demanda_'))
          .map(key => {
            //const dadoRaw = localStorage.getItem(key);
            console.log(key);
            Dadosdemandas[key].map(dados=> {
            let dadoRaw = dados;
            console.log(dadoRaw);
            if (!dadoRaw) return null;
            //const dado = JSON.parse(dadoRaw);
            const dado = (dadoRaw);
            return Array.isArray(dado) ? dado[dado.length - 1] : dado;})
          })
          .filter(Boolean);

        // --- LÓGICA DE ORDENAÇÃO ---
        lista.sort((a, b) => {
          const converterData = (str) => {            
            if (!str || str === '-' || str === '--' || str === "") {
                return new Date(0); 
            }
            
            // Assume o formato DD/MM/AAAA
            const partes = str.split('/');
            if (partes.length === 3) {
                const [dia, mes, ano] = partes;
                return new Date(ano, mes - 1, dia);
            }
            
            // Fallback para datas que por acaso venham em formato ISO (AAAA-MM-DD)
            const dataIso = new Date(str);
            return isNaN(dataIso.getTime()) ? new Date(0) : dataIso;
          };

          // Ordena: data de B (novo) menos data de A (velho) = Decrescente
          return converterData(b.abertura) - converterData(a.abertura);
        });
        // ------------------------------------------

        setDemandasReais(lista);
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
      }
    };
    carregarDados();
  }, []);
 */}
 
 // Dentro do seu componente Dashboard:

 useEffect(() => {
  async function carregarDados() {
    try {
      const response = await fetch('http://10.15.22.19:2000/demandas');
      const dadosBrutos = await response.json();
      
      console.log("DADOS CHEGARAM:", dadosBrutos);

      // 1. Normalizar os dados (converte todas as chaves para minúsculas)
      // Isso evita o problema do Oracle mandar PDSDIGIDATA em vez de pdsdigidata
      const dadosNormalizados = dadosBrutos.map(item => {
        const novoItem = {};
        for (let chave in item) {
          novoItem[chave.toLowerCase()] = item[chave];
        }
        return novoItem;
      });

      // 2. Lógica de UNIFICAÇÃO (Usando o nome já normalizado)
      const mapaUnique = {};
      dadosNormalizados.forEach(item => {
        if (item && item.pdsdigidata) { 
          mapaUnique[item.pdsdigidata] = item;
        }
      });

      let listaFinal = Object.values(mapaUnique);

      // 3. Lógica de ORDENAÇÃO
      listaFinal.sort((a, b) => {
        const converterData = (str) => {            
          if (!str || str === '-' || str === '--' || str === "") return new Date(0); 
          const partes = str.split('/');
          if (partes.length === 3) {
              const [dia, mes, ano] = partes;
              return new Date(ano, parseInt(mes) - 1, dia);
          }
          return new Date(str);
        };
        return converterData(b.abertura) - converterData(a.abertura);
      });

      // 4. Atualiza o estado
      setDemandasReais(listaFinal);
      console.log("Sucesso! Tabela populada com", listaFinal.length, "demandas.");

    } catch (error) {
      console.error("ERRO CRÍTICO:", error);
    }
  }

  carregarDados();
}, []);

  const getValor = (texto, campo = 'estado') => {
    if (texto === 'Total') return demandasReais.length;
    return demandasReais.filter(d => {
      const valor = d && d[campo] ? String(d[campo]).trim().toLowerCase() : '';
      return valor === texto.toLowerCase();
    }).length;
  };

  const categorias = [
    { titulo: 'Total de demandas', valor: getValor('Total'), cor: 'cinza' },
    { titulo: 'Atrasado', valor: getValor('atrasado', 'situacao'), cor: 'vermelho' },
    { titulo: 'Sem análise', valor: getValor('sem análise', 'situacao'), cor: 'azul-claro' },
    { titulo: 'Aguardando entrega', valor: getValor('aguardando entrega digidata (no prazo)', 'situacao'), cor: 'creme' },
    { titulo: 'Sem previsão', valor: getValor('Aguardando novo prazo e pacote Digidata', 'situacao'), cor: 'indigo' },
    { titulo: 'Aguardando Celepar testar', valor: getValor('aguardando celepar testar', 'situacao'), cor: 'ambar' },
    { titulo: 'Aguardando Cliente', valor: getValor('aguardando cliente homologar', 'situacao'), cor: 'roxo' },
    { titulo: 'Finalizado', valor: getValor('resolvido', 'estado'), cor: 'verde-escuro' },
//    { titulo: 'Finalizado com pendências', valor: getValor('pendências', 'situacao'), cor: 'rosa' },
    { 
      titulo: 'Finalizado com pendências', 
      valor: getValor('resolvido mas aguarda homologação do cliente', 'situacao') + 
            getValor('resolvido com pendência de pf', 'situacao'), 
      cor: 'rosa' 
    },
  ];

  const demandasFiltradas = demandasReais.filter(item => {
    if (filtroAtivo === 'Total de demandas') return true;    
    
    // Mapeamento para garantir que o clique no card use o mesmo termo de busca da função getValor
    const deParaFiltros = {
      'Atrasado': { campo: 'situacao', termo: 'atrasado' },      
      'Sem análise': { campo: 'situacao', termo: 'sem análise' },
      'Aguardando entrega': { campo: 'situacao', termo: 'aguardando entrega digidata (no prazo)' },
      'Sem previsão': { campo: 'situacao', termo: 'aguardando novo prazo e pacote Digidata' },
      'Aguardando Celepar testar': { campo: 'situacao', termo: 'aguardando celepar testar' },
      'Aguardando Cliente': { campo: 'situacao', termo: 'aguardando cliente homologar' },
      'Finalizado': { campo: 'estado', termo: 'resolvido' },
      'Finalizado com pendências': { 
        campo: 'situacao',        
        termos: [
          'resolvido mas aguarda homologação do cliente', 
          'resolvido com pendencia de pf',
           'resolvido com pendência de pf' 
          ]
      },
    };

    const config = deParaFiltros[filtroAtivo] || { campo: 'estado', termo: filtroAtivo.toLowerCase() };
    const valorItem = item[config.campo] ? String(item[config.campo]).toLowerCase() : '';
    
    // Se for o card de pendências (que tem o array de termos)
    if (config.termos) {
      return config.termos.some(t => t.toLowerCase() === valorItem);
    }

    //return valorItem.includes(config.termo);
    return valorItem === (config.termo ? config.termo.toLowerCase() : '');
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