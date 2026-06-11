"use client";
import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LabelList, PieChart, Pie, Cell, Legend
} from 'recharts';
import './estilo.css';

export default function GraficosDashboard({ dados }) {    
  const obterMesAno = (dataStr) => {
    if (!dataStr || dataStr === '--' || dataStr === '-') return null;
    try {
      let ano, mes;
      const apenasData = String(dataStr).split(' ')[0].split('T')[0].trim();

      if (apenasData.includes('/')) {
        const partes = apenasData.split('/');
        if (partes.length < 3) return null;
        mes = parseInt(partes[1], 10) - 1;
        ano = parseInt(partes[2], 10);
      } else if (apenasData.includes('-')) {
        const partes = apenasData.split('-');
        if (partes.length < 3) return null;
        ano = parseInt(partes[0], 10);
        mes = parseInt(partes[1], 10) - 1;
      } else {
        return null;
      }

      const dataObjeto = new Date(ano, mes, 12);
      if (isNaN(dataObjeto.getTime())) return null;
      const mm = String(dataObjeto.getMonth() + 1).padStart(2, '0');
      const aa = String(dataObjeto.getFullYear()).slice(-2);
      return `${mm}/${aa}`;      
    } catch (e) {
      return null;
    }
  };

  // =========================================================================
  // 1. Gráfico por Cliente (SEAP vs PRPREV)
  // =========================================================================
  const contagemClientes = dados.reduce((acc, item) => {
    const clienteOriginal = String(item.cliente || '').trim().toUpperCase();
    
    if (clienteOriginal === 'SEAP') {
      acc.SEAP += 1;
    } else if (
      clienteOriginal === 'PRPREV' || 
      clienteOriginal === 'PARANAPREVIDENCIA' || 
      clienteOriginal === 'PARANÁ PREVIDÊNCIA'
    ) {
      acc.PRPREV += 1;
    }
    
    return acc;
  }, { SEAP: 0, PRPREV: 0 });

  const dadosCliente = [
    { name: 'SEAP', quantidade: contagemClientes.SEAP },
    { name: 'PRPREV', quantidade: contagemClientes.PRPREV }
  ];

  // =========================================================================
  // 2. Quantidade por Estado/Status do Fluxo
  // =========================================================================
  const normalizarTexto = (txt) => {
    return String(txt || '')
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toUpperCase();
  };

  const contagemEstados = dados.reduce((acc, item) => {
    const estadoLimpo = normalizarTexto(item.estado);

    if (estadoLimpo === 'RESOLVIDO') acc['RESOLVIDO'] += 1;
    else if (estadoLimpo === 'EM HOMOLOGACAO') acc['EM HOMOLOGAÇÃO'] += 1;
    else if (estadoLimpo === 'EM TESTE') acc['EM TESTE'] += 1;
    else if (estadoLimpo === 'HOMOLOGADO') acc['HOMOLOGADO'] += 1;
    else if (estadoLimpo === 'CANCELADO') acc['CANCELADO'] += 1;
    else if (estadoLimpo === 'ATRIBUIDO') acc['ATRIBUÍDO'] += 1;
    else if (estadoLimpo === 'ADMITIDO') acc['ADMITIDO'] += 1;
    else if (estadoLimpo === 'NOVO') acc['NOVO'] += 1;
    else if (estadoLimpo === 'RETORNO') acc['RETORNO'] += 1;
    else if (estadoLimpo === 'PARALISADO') acc['PARALISADO'] += 1;
    
    return acc;
  }, {
    'RESOLVIDO': 0,
    'EM HOMOLOGAÇÃO': 0,
    'EM TESTE': 0,
    'HOMOLOGADO': 0,
    'CANCELADO': 0,
    'ATRIBUÍDO': 0,
    'ADMITIDO': 0,
    'NOVO': 0,
    'RETORNO': 0,
    'PARALISADO': 0
  });

  const dadosEstado = Object.keys(contagemEstados)
    .map(key => ({
      name: key,
      quantidade: contagemEstados[key]
    }))
    .filter(item => item.quantidade > 0)
    .sort((a, b) => b.quantidade - a.quantidade);

  // =========================================================================
  // 3, 4 e 5. TEMPORAL (Abertos, Finalizados e Faturamento PF)
  // =========================================================================
  const agrupadoPorMes = dados.reduce((acc, item) => {
    const mesAbertura = obterMesAno(item.abertura || item.pdsabertoem);
    const mesFinalizacao = obterMesAno(item.fim); 
    
    const ehFinalizado = String(item.estado || '').toLowerCase().trim() === 'resolvido';

    const pdsTexto = String(item.pdsdigidata || '').trim();
    const temPdsValido = pdsTexto !== '' && pdsTexto !== '-' && pdsTexto !== '--' && pdsTexto.toLowerCase() !== 'sem pds';

    let valorPF = 0;
    const pfBruto = item.pf || item.pfs;
    if (pfBruto !== undefined && pfBruto !== null && pfBruto !== '-' && pfBruto !== '--') {
      const stringLimpa = String(pfBruto).replace(/\./g, '').replace(',', '.').trim();
      valorPF = parseFloat(stringLimpa) || 0;
    }

    if (mesAbertura && temPdsValido) {
      if (!acc[mesAbertura]) acc[mesAbertura] = { name: mesAbertura, abertos: 0, finalizados: 0, pfFaturado: 0 };
      acc[mesAbertura].abertos += 1;
    }

    if (mesFinalizacao && temPdsValido && ehFinalizado) {
      if (!acc[mesFinalizacao]) acc[mesFinalizacao] = { name: mesFinalizacao, abertos: 0, finalizados: 0, pfFaturado: 0 };
      acc[mesFinalizacao].finalizados += 1;
      acc[mesFinalizacao].pfFaturado += valorPF;
    }

    return acc;
  }, {});

  const ordemMeses = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date();    
    d.setMonth(d.getMonth() - i);    
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const aa = String(d.getFullYear()).slice(-2);
    const label = `${mm}/${aa}`;
    ordemMeses.push(label);
  }

  const dadosMensaisOrdenados = ordemMeses.map(mesNome => {
    if (agrupadoPorMes[mesNome]) {
      return {
        ...agrupadoPorMes[mesNome],
        name: mesNome.toUpperCase(),
        pfFaturado: Math.round(agrupadoPorMes[mesNome].pfFaturado * 100) / 100
      };
    }
    return { name: mesNome.toUpperCase(), abertos: 0, finalizados: 0, pfFaturado: 0 };
  });

  const textoPeriodo = ordemMeses.length > 0 ? `(Período: de ${ordemMeses[0]} a ${ordemMeses[ordemMeses.length - 1]})` : '';

  return (
    <div className="container">      
      {/* Gráfico 1: PF Faturado */}
      <div className="cardGrafico">        
        <h3 className="titulo">
          PF Faturado por Mês <span className="subtitulo">{textoPeriodo}</span>
        </h3>
        <div className="wrapperGrafico">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dadosMensaisOrdenados} margin={{ top: 25, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" style={{ fontSize: '12px' }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="pfFaturado" radius={[4, 4, 0, 0]} name="Total de Pontos de Função (PF)">
                {dadosMensaisOrdenados.map((entry, index) => {
                  const cores = [
                    '#2B5B84', '#EB684C', '#1B8A5A', '#F2A900', '#6A4C93',
                    '#22A7F0', '#EF476F', '#06D6A0', '#A0522D', '#606C38',
                    '#FFD166', '#475569'
                  ];
                  return <Cell key={`cell-${index}`} fill={cores[index % cores.length]} />;
                })}
                <LabelList dataKey="pfFaturado" position="top" style={{ fill: '#475569', fontSize: '12px', fontWeight: 'bold' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Gráfico 2: Por Estado */}
      <div className={"cardGrafico"}>          
        <h3 className={"titulo"}>
          Quantidade PDS por Estado <span className={"subtitulo"}>{textoPeriodo}</span>
        </h3>
        <div className={"wrapperGrafico"}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dadosEstado} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" interval={0} style={{ fontSize: '10px', fontWeight: '500' }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="quantidade" radius={[4, 4, 0, 0]} name="Demandas">
                {dadosEstado.map((entry, index) => {
                  const cores = [
                    '#2B5B84', '#EB684C', '#1B8A5A', '#F2A900', '#6A4C93',
                    '#22A7F0', '#EF476F', '#06D6A0', '#FFD166', '#475569'
                  ];
                  return <Cell key={`cell-${index}`} fill={cores[index % cores.length]} />;
                })}
                <LabelList dataKey="quantidade" position="top" style={{ fill: '#475569', fontSize: '12px', fontWeight: 'bold' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Gráfico 3: PDS Abertos */}
      <div className={"cardGrafico"}>          
        <h3 className={"titulo"}>
          PDS Abertos por Mês <span className={"subtitulo"}>{textoPeriodo}</span>
        </h3>
        <div className={"wrapperGrafico"}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dadosMensaisOrdenados} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" interval={0} style={{ fontSize: '12px' }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="abertos" radius={[4, 4, 0, 0]} name="Qtd. Abertos">
                {dadosMensaisOrdenados.map((entry, index) => {
                  const cores = [                      
                    '#2B5B84', '#EB684C', '#1B8A5A', '#F2A900', '#6A4C93', '#22A7F0',
                    '#EF476F', '#06D6A0', '#A0522D', '#606C38', '#FFD166', '#475569'
                  ];
                  return <Cell key={`cell-${index}`} fill={cores[index % cores.length]} />;
                })}
                <LabelList dataKey="abertos" position="top" style={{ fill: '#475569', fontSize: '12px', fontWeight: 'bold' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfico 4: PDS Finalizados */}
      <div className={"cardGrafico"}>          
        <h3 className={"titulo"}>
          PDS Finalizados por Mês <span className={"subtitulo"}>{textoPeriodo}</span>
        </h3>
        <div className={"wrapperGrafico"}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dadosMensaisOrdenados} margin={{ top: 20, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" interval={0} style={{ fontSize: '12px' }} />
              <YAxis hide />
              <Tooltip />
              <Bar dataKey="finalizados" radius={[4, 4, 0, 0]} name="Qtd. Finalizados">
                {dadosMensaisOrdenados.map((entry, index) => {
                  const cores = [                      
                    '#2B5B84', '#EB684C', '#1B8A5A', '#F2A900', '#6A4C93', '#22A7F0',
                    '#EF476F', '#06D6A0', '#A0522D', '#606C38', '#FFD166', '#475569'
                  ];
                  return <Cell key={`cell-${index}`} fill={cores[index % cores.length]} />;
                })}
                <LabelList dataKey="finalizados" position="top" style={{ fill: '#475569', fontSize: '12px', fontWeight: 'bold' }} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      {/* Gráfico 5: Por Cliente */}      
      <div className={"cardGrafico"}>          
        <h3 className={"titulo"}>
          Quantidade PDS por Cliente <span className={"subtitulo"}>{textoPeriodo}</span>
        </h3>
        <div className={"wrapperGrafico"}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={dadosCliente}
                dataKey="quantidade"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ name, value }) => `${name}: ${value}`}
                style={{ fontSize: '12px', fontWeight: 'bold' }}
              >
                <Cell fill="#1F4E79" />
                <Cell fill="#EB684C" />
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/*Gráfico 6: Demandas ativas*/}
     
      
    </div>
  );
}