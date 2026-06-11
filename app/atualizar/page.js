"use client";

import React, { useState, useEffect } from 'react';
import { Save, Trash2, XCircle, FileSearch } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import './estilo.css';

export default function AtualizarCadastro() {
  const searchParams = useSearchParams();
  const [carregado, setCarregado] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    id: '', 
    pdsdigidata: '',
    pdscliente: '',
    responsavel: '',
    cliente: '',
    abertura: '',
    analisado: '',
    previsao: '',
    estado: '',
    testes: '',
    situacao: '',
    pf: '',
    sgat: '',
    fim: '',
    faturado: '',
    observacao: ''    
  });

  useEffect(() => {
    const pdsDaUrl = searchParams.get('pds');
    
    if (pdsDaUrl) {
      const carregarDadosAutomatico = async () => {
        setLoading(true);
        try {
          const resposta = await fetch(`http://10.15.22.19:2000/`);
          if (!resposta.ok) throw new Error(`Erro: ${resposta.status}`);

          const dadosDoBanco = await resposta.json();
          
          if (Array.isArray(dadosDoBanco)) {            
            const itemEncontrado = dadosDoBanco.find(item => {
              const vPdsDigidata = String(item.PDSDIGIDATA || item.pdsdigidata || '').trim().toLowerCase();
              return vPdsDigidata === String(pdsDaUrl).trim().toLowerCase();
            });

            if (itemEncontrado) {
              const itemFormatado = {};
              for (let chave in itemEncontrado) {
                itemFormatado[chave.toLowerCase()] = itemEncontrado[chave];
              }
              
              const normalizarEstado = (est) => {
                const texto = String(est || '').trim().toLowerCase();
                if (!texto || texto === '-' || texto === '--') return '';
                
                if (texto.includes('homologacao') || texto.includes('homologação')) return 'homologacao';
                if (texto.includes('teste')) return 'teste';
                if (texto.includes('atribuido') || texto.includes('atribuído')) return 'atribuido';
                if (texto.includes('admitido')) return 'admitido';
                if (texto.includes('cancelado')) return 'cancelado';
                if (texto.includes('homologado')) return 'homologado';
                if (texto.includes('novo')) return 'novo';
                if (texto.includes('paralisado')) return 'paralisado';
                if (texto.includes('resolvido')) return 'resolvido';
                if (texto.includes('retorno')) return 'retorno';
                
                return texto; 
              };

              setFormData({
                id: itemFormatado.id || '',
                pdsdigidata: itemFormatado.pdsdigidata || '',
                pdscliente: itemFormatado.pdscliente || '',
                responsavel: itemFormatado.responsavel || '',
                cliente: String(itemFormatado.cliente || '').toLowerCase(),
                abertura: itemFormatado.abertura || itemFormatado.pdsabertoem || '',
                analisado: itemFormatado.analisado || '',
                previsao: itemFormatado.previsao || '',
                estado: normalizarEstado(itemFormatado.estado), 
                testes: String(itemFormatado.testes || '0'),
                situacao: itemFormatado.situacao || '',
                pf: itemFormatado.pf || itemFormatado.pfs || '0',
                sgat: itemFormatado.sgat || itemFormatado.ossgat || '',
                fim: itemFormatado.fim || '',
                faturado: itemFormatado.faturado || '',
                observacao: '' 
              });

              setCarregado(true);
            }
          }
        } catch (erro) {
          console.error("Falha ao recuperar dados da PDS:", erro);
          alert("Não foi possível pré-carregar os dados desta PDS automaticamente.");
        } finally {
          setLoading(false);
        }
      };

      carregarDadosAutomatico();
    }
  }, [searchParams]);
  
  const handleSalvar = async (e) => {
    e.preventDefault();

    const usuarioLogado = typeof window !== 'undefined' ? (localStorage.getItem('usuario_logado') || 'Sistema') : 'Sistema';    
    const dadosParaSalvar = {
      demanda: {
        ID: formData.id ? Number(formData.id) : null,
        PDSDIGIDATA: formData.pdsdigidata,
        PDSCLIENTE: formData.pdscliente,
        RESPONSAVEL: formData.responsavel,
        CLIENTE: formData.cliente ? formData.cliente.toUpperCase() : '',
        ABERTURA: formData.abertura,
        ANALISADO: formData.analisado,
        ESTADO: formData.estado,
        PF: formData.pf,
        SGAT: formData.sgat,
        FATURADO: formData.faturado
      },
      anotacao: {
        DEMANDA_ID: formData.id ? Number(formData.id) : null, 
        PREVISAO: formData.previsao,
        ENTREGA: formData.fim, 
        TESTES: formData.testes,
        SITUACAO: formData.situacao,
        OBSERVACAO: formData.observacao
      },
      meta: {
        ALTERADOPOR: usuarioLogado,
        DATAREGISTRO: new Date().toISOString()
      }
    };

    setLoading(true);
    try {
      const resposta = await fetch(`http://10.15.22.19:2000/`, {
        method: 'POST', 
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(dadosParaSalvar)
      });

      const resultadoApi = await resposta.json();

      if (resposta.ok && resultadoApi.sucesso) {
        alert(`Nova atualização registrada no Banco de Dados com sucesso por: ${usuarioLogado}`);
        handleLimpar();
      } else {
        alert(`Falha ao salvar no banco de dados: ${resultadoApi.erro || 'Erro desconhecido'}`);
      }
    } catch (erro) {
      console.error(erro);
      alert("Erro de conexão. Não foi possível comunicar com o servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleLimpar = () => {
    setCarregado(false);
    setFormData({
      id: '', pdsdigidata: '', pdscliente: '', responsavel: '', cliente: '',
      abertura: '', analisado: '', previsao: '', estado: '', testes: '', situacao: '',
      pf: '', sgat: '', fim: '', faturado: '', observacao: ''
    });
  };

  return (
    <div className="atualizar-wrapper" style={{ paddingTop: '20px' }}><h2 className="atualiza-h2">Formulário de atualização</h2>
      
      <div className={`dados-container ${carregado ? 'ativo' : 'inativo'}`}>
        {loading ? (
          <div className="empty-state">
            <p>Carregando e preparando dados do PDS...</p>
          </div>
        ) : !carregado ? (
          <div className="empty-state">
            <FileSearch size={48} />
            <p>Nenhum PDS ativo enviado para atualização. Acesse pela tela de visualização.</p>
          </div>
        ) : (          
          <form className="form-atualizacao" onSubmit={handleSalvar}>           
            <h2 className="atualizacao-h2">{formData.pdsdigidata}</h2>            
            <div className="grid-campos">
              <div className="campo">
                <label>Número PDS Mantis Digidata:</label>
                <input 
                  type="text" 
                  value={formData.pdsdigidata} 
                  disabled                   
                />
              </div>

              <div className="campo">
                <label>Número da demanda do cliente:</label>
                <input 
                  type="text" 
                  value={formData.pdscliente} 
                  onChange={(e) => setFormData({...formData, pdscliente: e.target.value})} 
                />
              </div>
              
              <div className="campo">
                <label>Analista responsável:</label>
                <select 
                  className="select-customizado"
                  value={formData.responsavel} 
                  onChange={(e) => setFormData({...formData, responsavel: e.target.value})}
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
                <select 
                  className="select-customizado"
                  value={formData.cliente} 
                  onChange={(e) => setFormData({...formData, cliente: e.target.value})}
                  required
                >
                  <option value="" disabled>Selecione o cliente</option>
                  <option value="seap">SEAP</option>
                  <option value="prprev">PRPREV</option>
                </select>
              </div>

              <div className="campo">
                <label>Data abertura do PDS:</label>
                <input 
                  type="date" 
                  value={formData.abertura} 
                  onChange={(e) => setFormData({...formData, abertura: e.target.value})} 
                />
              </div>

              <div className="campo">
                <label>Analisado pela Digidata em:</label>
                <input 
                  type="date" 
                  value={formData.analisado} 
                  onChange={(e) => setFormData({...formData, analisado: e.target.value})} 
                />
              </div>    

              <div className="campo">
                <label>Previsão de entrega:</label>
                <input 
                  type="date" 
                  value={formData.previsao} 
                  onChange={(e) => setFormData({...formData, previsao: e.target.value})} 
                />
              </div> 
          
              <div className="campo">
                <label>Estado:</label>
                <select 
                  className="select-customizado" 
                  value={formData.estado} 
                  onChange={(e) => setFormData({...formData, estado: e.target.value})} 
                  required
                >
                  <option value="" disabled hidden>Selecione</option>
                  <option value="atribuido">Atribuído</option>
                  <option value="admitido">Admitido</option>
                  <option value="cancelado">Cancelado</option>
                  <option value="homologacao">Em homologação</option>
                  <option value="teste">Em teste</option>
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
                  value={formData.testes} 
                  onChange={(e) => setFormData({...formData, testes: e.target.value})}
                  required
                >
                  <option value="" disabled>Selecione</option>
                  {[...Array(16).keys()].map(n => (
                    <option key={n} value={String(n)}>{n}</option>
                  ))}
                </select>
              </div>

              <div className="campo">
                <label>Situação da demanda:</label>
                <select 
                  className="select-customizado" 
                  value={formData.situacao} 
                  onChange={(e) => setFormData({...formData, situacao: e.target.value})}
                >
                  <option value="" disabled>Selecione a situação</option>                    
                  <option value="Aguardando Celepar testar">Aguardando Celepar testar</option>
                  <option value="Aguardando cliente homologar">Aguardando cliente homologar</option>
                  <option value="Aguardando entrega">Aguardando entrega pacote (no prazo)</option>
                  <option value="Aguardando prazo">Aguardando novo prazo e pacote Digidata</option>                                                         
                  <option value="Atrasado">Atrasado</option>       
                  <option value="Finalizado">Finalizado</option>
                  <option value="Reprogramado adiantado">Reprogramado adiantado</option>
                  <option value="Reprogramado atrasado">Reprogramado atrasado</option>
                  <option value="Resolvido mas com pendencias">Resolvido mas com pendências</option>
                  <option value="Sem analise">Sem análise</option>
                  <option value="Sem informar data de entrega">Sem informar data de entrega</option>
                </select>
              </div>

              <div className="campo">
                <label>PFs:</label>
                <input 
                  type="text" 
                  value={formData.pf} 
                  onChange={(e) => setFormData({...formData, pf: e.target.value})} 
                />
              </div>

              <div className="campo">
                <label>OS SGAT:</label>
                <input 
                  type="text" 
                  value={formData.sgat} 
                  onChange={(e) => setFormData({...formData, sgat: e.target.value})} 
                />
              </div>

              <div className="campo">
                <label>PDS finalizado em:</label>
                <input 
                  type="date" 
                  value={formData.fim} 
                  onChange={(e) => setFormData({...formData, fim: e.target.value})} 
                />
              </div>

              <div className="campo">
                <label>Faturado em:</label>
                <input 
                  type="date" 
                  value={formData.faturado} 
                  onChange={(e) => setFormData({...formData, faturado: e.target.value})} 
                />
              </div>

              <div className="campo" style={{ gridColumn: 'span 2' }}>
                <label>Observação desta atualização:</label>
                <input 
                  type="text" 
                  placeholder="Escreva o andamento atualizado aqui..."
                  value={formData.observacao} 
                  onChange={(e) => setFormData({...formData, observacao: e.target.value})} 
                  
                />
              </div>       
            </div>

            <div className="rodape-botoes">
              <p>Alterado por: <strong>{typeof localStorage.getItem('usuario_logado')}</strong></p>
              <button type="submit" className="btn-verde" disabled={loading}>
                <Save size={18} /> {loading ? 'Salvando...' : 'Salvar'}
              </button>
              <button type="button" className="btn-cinza" onClick={handleLimpar} disabled={loading}>
                <Trash2 size={18} /> Limpar
              </button>
              <button type="button" className="btn-vermelho" onClick={() => setCarregado(false)} disabled={loading}>
                <XCircle size={18} /> Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}