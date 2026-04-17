"use client";

import React, { useState } from 'react';
import { Save, Eraser, XCircle } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';
import { useRouter } from 'next/navigation';

export default function Cadastrar() {
  const router = useRouter();

  // Estados para os campos do formulário
  const [pdsdigidata, setPdsDigidata] = useState('');
  const [pdscliente, setPdsCliente] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [cliente, setCliente] = useState('');
  const [abertura, setAbertura] = useState('');
  const [analisado, setAnalisado] = useState(''); // Corrigido para bater com o input
  const [estado, setEstado] = useState('');
  const [teste, setTeste] = useState('');
  const [pf, setPf] = useState('');
  const [sgat, setSgat] = useState('');
  const [fim, setFim] = useState('');
  const [faturado, setFaturado] = useState('');
  const [observacao, setObservacao] = useState('');

  // Função para Limpar os campos manualmente através do estado
  const handleLimpar = () => {
    setPdsDigidata('');
    setPdsCliente('');
    setResponsavel('');
    setCliente('');
    setAbertura('');
    setAnalisado('');
    setEstado('');
    setTeste('');
    setPf('');
    setSgat('');
    setFim('');
    setFaturado('');
    setObservacao('');
  };

  // Função para Cancelar
  const handleCancelar = () => {
    router.push('/dashboard');
  };

  // Função para Salvar
  const handleSalvar = (e) => {
    e.preventDefault();
    
    const novaDemanda = {
      pdsdigidata, pdscliente, responsavel, cliente, abertura,
      analisado, estado, teste, pf, sgat, fim, faturado, observacao
    };

    localStorage.setItem(`demanda_${pdsdigidata}`, JSON.stringify(novaDemanda));
    alert("Dados salvos com sucesso!");
  };

  return (
    <div className="container-geral">
      <Sidebar />
      
      <main className="main-layout">
        {/* COLUNA ESQUERDA - FORMULÁRIO */}
        <section className="coluna-cadastro">
          <header className="page-header">
            <h1>Cadastro Demanda</h1>
            <p>DIGIDATA • Gerenciamento de Fluxo Operacional</p>
          </header>

          <form onSubmit={handleSalvar} className="formulario-demanda">
            <div className="grid-form">
              <div className="campo">
                <label>Número PDS Mantis Digidata:</label>
                <input type="text" value={pdsdigidata} onChange={(e) => setPdsDigidata(e.target.value)} placeholder="-" />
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
                <select 
                  className="select-customizado" 
                  value={cliente} 
                  onChange={(e) => setCliente(e.target.value)} 
                  required
                >
                  <option value="" disabled hidden>Selecione</option>
                  <option value="seap">SEAP</option>
                  <option value="prprev">PRPREV</option>
                </select>
              </div>

              <div className="campo">
                <label>Data abertura PDS:</label>
                <input type="text" value={abertura} onChange={(e) => setAbertura(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>Analisado pela Digidata em:</label>
                <input type="text" value={analisado} onChange={(e) => setAnalisado(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>Estado:</label>
                <select 
                  className="select-customizado" 
                  value={estado} 
                  onChange={(e) => setEstado(e.target.value)} 
                  required
                >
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

              <div className="campo">
                <label>Quantidade de testes:</label>
                <select 
                  className="select-customizado" 
                  value={teste} 
                  onChange={(e) => setTeste(e.target.value)} 
                  required
                >
                  <option value="" disabled hidden>Selecione</option>
                  {[...Array(16).keys()].map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>

              <div className="campo">
                <label>PFs:</label>
                <input type="text" value={pf} onChange={(e) => setPf(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>OS SGAT:</label>
                <input type="text" value={sgat} onChange={(e) => setSgat(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>PDS finalizado em:</label>
                <input type="text" value={fim} onChange={(e) => setFim(e.target.value)} placeholder="-" />
              </div>

              <div className="campo">
                <label>PDS faturado em:</label>
                <input type="text" value={faturado} onChange={(e) => setFaturado(e.target.value)} placeholder="-" />
              </div>

              <div className="campo campo-cheio">
                <label>Observação:</label>
                <textarea 
                  value={observacao} 
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Digite aqui os detalhes da demanda..." 
                  rows={5} 
                />
              </div>
            </div>

            <div className="botoes-acoes">
              <button type="submit" className="btn-salvar"><Save size={18}/> Salvar</button>
              <button type="button" className="btn-limpar" onClick={handleLimpar}><Eraser size={18}/> Limpar</button>
              <button type="button" className="btn-cancelar" onClick={handleCancelar}><XCircle size={18}/> Cancelar</button>
            </div>
          </form>
        </section>

        {/* COLUNA DIREITA - RECENTES */}
        <aside className="coluna-recentes">
          <h2>Últimas Atualizações</h2>
          <div className="lista-recentes">
            <RecentCard id="12345" status="Em Homologação" data="07/04/2026" dotClass="homologacao" />
            <RecentCard id="12340" status="Desenvolvimento" data="06/04/2026" dotClass="desenvolvimento" />
            <RecentCard id="12338" status="Concluído" data="05/04/2026" dotClass="concluido" />
          </div>
        </aside>
      </main>
    </div>
  );
}

// Sub-componente para os cards da lateral (limpeza de código)
function RecentCard({ id, status, data, dotClass }) {
  return (
    <div className="card-recente">
      <div className="card-header">
        <span className="pds-tag">PDS #{id}</span>
        <span className={`status-dot ${dotClass}`}></span>
      </div>
      <div className="card-body">
        <p><strong>Estado:</strong> {status}</p>
        <p><strong>Última Interação:</strong> {data}</p>
      </div>
    </div>
  );
}