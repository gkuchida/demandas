"use client";

import React, { useState, useEffect } from 'react';
import { Save, Eraser, XCircle } from 'lucide-react';
import Sidebar from '../componentes/sidebar/sidebar';
import './estilo.css';
import { useRouter } from 'next/navigation';

export default function Cadastrar() {
  const router = useRouter();  
  const [pdsdigidata, setPdsDigidata] = useState('');
  const [pdscliente, setPdsCliente] = useState('');
  const [responsavel, setResponsavel] = useState('');
  const [cliente, setCliente] = useState('');
  const [abertura, setAbertura] = useState('');
  const [estado, setEstado] = useState('');
  const [sgat, setSgat] = useState('');
  const [observacao, setObservacao] = useState('');
  const [demandasParaSidebar, setDemandasParaSidebar] = useState([]);
  const [usuarioLogado, setUsuarioLogado] = useState('Sistema');
  
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const usuario = localStorage.getItem('usuario_logado') || 'Sistema';
      setUsuarioLogado(usuario);
    }

    const carregarDadosSidebar = async () => {
      try {        
        const response = await fetch('http://10.15.22.19:2000/');
        if (response.ok) {
          const dados = await response.json();
          const normalizados = dados.map(item => {
            const novoItem = {};
            for (let chave in item) {
              novoItem[chave.toLowerCase()] = item[chave];
            }
            return novoItem;
          });
          setDemandasParaSidebar(normalizados);
        }
      } catch (e) {
        console.error("Erro ao carregar dados da sidebar:", e);
      }
    };
    
    carregarDadosSidebar();
  }, []);
  
  const ultimasAtualizacoes = [...demandasParaSidebar]
    .sort((a, b) => new Date(b.abertura || 0) - new Date(a.abertura || 0))
    .slice(0, 5);

  const tratarDataParaBanco = (dataStr) => {
    if (!dataStr) return '-';
    if (dataStr.includes('/')) return dataStr;
    const partes = dataStr.split('-');
    if (partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };

  const formatarDataExibicao = (dataStr) => {
    if (!dataStr || dataStr === '-') return '--';
    if (dataStr.includes('/')) return dataStr;
    const partes = dataStr.split('-');
    if (partes.length !== 3) return dataStr;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };
  
  const handleLimpar = () => {
    setPdsDigidata(''); setPdsCliente(''); setResponsavel('');
    setCliente(''); setAbertura(''); setEstado(''); setSgat(''); setObservacao('');
  };

  const handleCancelar = () => router.push('/dashboard');

  const handleSalvar = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!pdsdigidata) return alert("Por favor, insira o número da PDS.");
    
    const dataFormatada = tratarDataParaBanco(abertura);
    const statusLimpo = estado || 'novo';
    
    const payloadEnvio = {
      demanda: {
        PDSDIGIDATA: String(pdsdigidata).trim(), 
        PDSCLIENTE: String(pdscliente).trim() || '-', 
        RESPONSAVEL: String(responsavel) || '-', 
        CLIENTE: String(cliente) || '-', 
        ABERTURA: dataFormatada,
        ESTADO: statusLimpo,
        PF: '0', 
        FIM: '-', 
        SGAT: String(sgat).trim() || '-', 
        FATURADO: '-',
        ANALISADO: '-'
      },
      anotacao: {
        PREVISAO: '-',
        ENTREGA: '-',
        TESTES: '0',
        SITUACAO: statusLimpo,
        OBSERVACAO: String(observacao).trim() || '-'
      },
      meta: {
        ALTERADOPOR: String(usuarioLogado),
        DATAREGISTRO: new Date().toISOString()
      }
    };

    try {
      const response = await fetch('http://10.15.22.19:2000/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payloadEnvio),
      });

      if (response.ok) {
        alert("Sucesso! Nova demanda gravada com êxito no Banco de Dados.");
        router.push('/dashboard');
        return;
      }

      const textoErroServidor = await response.text();
      alert(`Erro no Servidor (${response.status}): ${textoErroServidor}`);

    } catch (error) {
      alert(`Erro de conexão: Não foi possível alcançar a API. ${error.message}`);
    }
  };

  return (
    <div className="container-geral">
      <Sidebar />
      
      <main className="main-layout">
        <section className="coluna-cadastro">
          <header className="page-header">
            <h1>Cadastro Demanda</h1>
            <p>DIGIDATA • Gerenciamento de Fluxo Operacional</p>
            <p className="page-header-p">Usuário(a): <strong>{usuarioLogado}</strong></p>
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
                <select 
                  className="select-customizado"
                  value={responsavel} 
                  onChange={(e) => setResponsavel(e.target.value)}
                  required
                >
                  <option value="" disabled>Selecione o responsável</option>
                  <option value="1">Alisson</option>
                  <option value="2">André</option>
                  <option value="3">Daniel</option>
                  <option value="4">Deam</option>
                  <option value="5">Eiji</option>
                  <option value="6">Gláucia</option>
                  <option value="7">Igor</option>
                  <option value="8">Jean</option>
                  <option value="9">Jefferson</option>
                  <option value="10">Julio</option>
                  <option value="11">Laurence</option>
                  <option value="12">Lisiane</option>
                  <option value="13">Marcelo</option>
                  <option value="14">Mayco</option>
                  <option value="15">Morio</option>
                  <option value="16">Nivaldo</option>
                  <option value="17">Robson</option>
                  <option value="18">Rony</option>
                  <option value="19">Rosângela</option>
                </select>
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
              ultimasAtualizacoes.map((item, idx) => (
                <div key={idx} className="recent-card-link" onClick={() => router.push(`/visualizar?pds=${item.pdsdigidata || item.PDSDIGIDATA}`)}>
                  <RecentCard 
                    id={item.pdsdigidata || item.PDSDIGIDATA} 
                    status={item.situacao || item.SITUACAO || item.estado || item.ESTADO} 
                    data={formatarDataExibicao(item.abertura || item.ABERTURA)} 
                    dotClass={String(item.estado || item.ESTADO || '').toLowerCase().replace(/\s+/g, '-')} 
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

function RecentCard({ id, status, data, dotClass }) {
  return (
    <div className="card-recente">
      <div className="card-header">
        <span className="pds-tag" title={`PDS #${id}`}>
          {id}
        </span>
        <span className={`status-dot ${dotClass}`} title={`Status: ${status}`}></span>
      </div>
      <div className="card-body">
        <p title={status}><strong>Estado:</strong> {status}</p>
        <p><strong>Data:</strong> {data}</p>
      </div>
    </div>
  );
}