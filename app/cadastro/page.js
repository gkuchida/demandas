"use client";

import React, { useState, useEffect } from 'react';
import { Save, Eraser, XCircle } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';
import { useRouter } from 'next/navigation';

export default function Cadastrar() {
  const router = useRouter();

  // --- ESTADOS DO FORMULÁRIO ---
  const [pdsdigidata, setPdsDigidata] = useState('');
  const [pdscliente, setPdsCliente] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [cliente, setCliente] = useState('');
  const [abertura, setAbertura] = useState('');
  //const [analisado, setAnalisado] = useState('');
  const [estado, setEstado] = useState('');
  //const [testes, setTestes] = useState('');
  //const [pf, setPf] = useState('');
  const [sgat, setSgat] = useState('');
  const [fim, setFim] = useState('');
  const [faturado, setFaturado] = useState('');
  const [observacao, setObservacao] = useState('');

  // --- ESTADO PARA A SIDEBAR ---
  const [demandasParaSidebar, setDemandasParaSidebar] = useState([]);

  // --- CARREGAMENTO DE DADOS (SIDEBAR) ---
  useEffect(() => {
    const carregarDados = () => {
      if (typeof window !== 'undefined') {
        const chaves = Object.keys(localStorage);
        const lista = chaves
          .filter(key => key.startsWith('demanda_'))
          .map(key => {
            try {
              const dadoRaw = localStorage.getItem(key);
              const dado = JSON.parse(dadoRaw);
              return Array.isArray(dado) ? dado[dado.length - 1] : dado;
            } catch (e) { return null; }
          })
          .filter(Boolean);
        setDemandasParaSidebar(lista);
      }
    };
    carregarDados();
  }, []);

  // --- LÓGICA DE ATUALIZAÇÕES RECENTES ---
  const ultimasAtualizacoes = [...demandasParaSidebar]
    .sort((a, b) => {
      //const dataA = new Date(a.analisado || a.abertura || 0);
      //const dataB = new Date(b.analisado || b.abertura || 0);
      const dataA = new Date(a.abertura || 0);
      const dataB = new Date(b.abertura || 0);
      return dataB - dataA;
    })
    .slice(0, 5);

  const formatarData = (dataStr) => {
    if (!dataStr || dataStr === '-') return '--';
    if (dataStr.includes('/')) return dataStr;
    const partes = dataStr.split('-');
    if (partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  // --- FUNÇÕES DE AÇÃO ---
  const handleLimpar = () => {
    setPdsDigidata(''); setPdsCliente(''); setResponsavel('');
    setCliente(''); setAbertura(''); 
    setEstado('');  setSgat('');setObservacao('');
    //setTestes(''); setAnalisado('');setPf('');setFim(''); setFaturado('');
  };

  const handleCancelar = () => router.push('/dashboard');

  const handleSalvar = (e) => {
    e.preventDefault();
    const usuarioLogado = localStorage.getItem('usuario_logado') || 'Sistema';

    if (!pdsdigidata) return alert("Por favor, insira o número da PDS.");
    
    const novaDemanda = {
      pdsdigidata, 
      pdscliente, 
      responsavel, 
      cliente, 
      abertura,
      //analisado, 
      estado, 
      //testes, 
      //pf, 
      sgat, 
      fim, 
      faturado, 
      observacao,
      situacao: estado, 
      criadoPor: usuarioLogado, 
      dataRegistro: new Date().toLocaleString(), 
      ultimaAlteracao: new Date().toISOString()
    };

    // 2. CORREÇÃO: Salvar como um ARRAY de histórico    
    const historicoInicial = [novaDemanda];

    localStorage.setItem(`demanda_${pdsdigidata}`, JSON.stringify(historicoInicial));
    
    alert(`Sucesso! Demanda registrada por: ${usuarioLogado}`);
    router.push('/dashboard');
  };

  return (
    <div className="container-geral">
      <Sidebar />
      
      <main className="main-layout">
        <section className="coluna-cadastro">
          <header className="page-header">
            <h1>Cadastro Demanda</h1>
            <p>DIGIDATA • Gerenciamento de Fluxo Operacional</p>
            <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>
              Usuário(a): <strong>{localStorage.getItem('usuario_logado') || 'Sistema'}</strong>
            </p>
          </header>

          <form onSubmit={handleSalvar} className="formulario-demanda">
            <div className="grid-form">
              <div className="campo">
                <label>Número PDS Mantis Digidata:</label>
                <input type="text" value={pdsdigidata} onChange={(e) => setPdsDigidata(e.target.value)} placeholder="Ex: 12345" />
              </div>

              <div className="campo">
                <label>Número da demanda do cliente:</label>
                <input type="text" value={pdscliente} onChange={(e) => setPdsCliente(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>Analista responsável Celepar:</label>
                <input type="text" value={responsavel} onChange={(e) => setResponsavel(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>Cliente:</label>
                <select className="select-customizado" value={cliente} onChange={(e) => setCliente(e.target.value)} required>
                  <option value="" disabled hidden>Selecione</option>
                  <option value="seap">SEAP</option>
                  <option value="prprev">PRPREV</option>
                </select>
              </div>

              <div className="campo">
                <label>Data abertura PDS:</label>
                <input type="date" value={abertura} onChange={(e) => setAbertura(e.target.value)} />
              </div>
{/*
              <div className="campo">
                <label>Analisado pela Digidata em:</label>
                <input type="date" value={analisado} onChange={(e) => setAnalisado(e.target.value)} />
              </div>
*/}
              <div className="campo">
                <label>Estado:</label>
                <select className="select-customizado" value={estado} onChange={(e) => setEstado(e.target.value)} required>
                  <option value="" disabled hidden>Selecione</option>
                  <option value="atribuido">Atribuído</option>
                  <option value="admitido">Admitido</option>
                  <option value="cancelado">Cancelado</option>
                  <option value="homologacao">Em homologação</option>
                  <option value="homologado">Homologado</option>
                  <option value="novo">Novo</option>
                  <option value="paralisado">Paralisado</option>
                  <option value="resolvido">Resolvido</option>
                  <option value="retorno">Retorno</option>
                </select>
              </div>
{/*
              <div className="campo">
                <label>Quantidade de testes:</label>
                <select className="select-customizado" value={testes} onChange={(e) => setTestes(e.target.value)}>
                  <option value="">Selecione</option>
                  {[...Array(16).keys()].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>

              <div className="campo">
                <label>PFs:</label>
                <input type="text" value={pf} onChange={(e) => setPf(e.target.value)} placeholder="0" />
              </div>

              <div className="campo">
                <label>OS SGAT:</label>
                <input type="text" value={sgat} onChange={(e) => setSgat(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>PDS finalizado em:</label>
                <input type="date" value={fim} onChange={(e) => setFim(e.target.value)} />
              </div>

              <div className="campo">
                <label>PDS faturado em:</label>
                <input type="date" value={faturado} onChange={(e) => setFaturado(e.target.value)} />
              </div>
*/}
              <div className="campo campo-cheio">
                <label>Observação:</label>
                <textarea value={observacao} onChange={(e) => setObservacao(e.target.value)} placeholder="Detalhes..." rows={5} />
              </div>
            </div>

            <div className="botoes-acoes">
              <button type="submit" className="btn-salvar"><Save size={18}/> Salvar</button>
              <button type="button" className="btn-limpar" onClick={handleLimpar}><Eraser size={18}/> Limpar</button>
              <button type="button" className="btn-cancelar" onClick={handleCancelar}><XCircle size={18}/> Cancelar</button>
            </div>
          </form>
        </section>

        <aside className="coluna-recentes">
          <h2>Últimas Atualizações</h2>
          <div className="lista-recentes">
            {ultimasAtualizacoes.length > 0 ? (
              ultimasAtualizacoes.map((item) => (
                <div key={item.pdsdigidata} className="recent-card-link" onClick={() => router.push(`/visualizar?pds=${item.pdsdigidata}`)}>
                  <RecentCard 
                    id={item.pdsdigidata} 
                    status={item.situacao || item.estado} 
                    //data={formatarData(item.analisado || item.abertura)} 
                    data={formatarData(item.abertura)} 
                    dotClass={item.estado?.toLowerCase().replace(/\s+/g, '-')} 
                  />
                </div>
              ))
            ) : (
              <p className="msg-vazia">Nenhuma atualização encontrada.</p>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

// Sub-componente interno
function RecentCard({ id, status, data, dotClass }) {
  return (
    <div className="card-recente">
      <div className="card-header">
        <span className="pds-tag">PDS #{id}</span>
        <span className={`status-dot ${dotClass}`}></span>
      </div>
      <div className="card-body">
        <p><strong>Estado:</strong> {status}</p>
        <p><strong>Data:</strong> {data}</p>
      </div>
    </div>
  );
}