"use client";

import React, { useState, useEffect } from 'react';
import { Save, Trash2, XCircle, FileSearch } from 'lucide-react';
import { useSearchParams } from 'next/navigation'; // Captura os parâmetros da URL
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

  // --- CARREGAMENTO AUTOMÁTICO VIA URL QUERY PARAMETERS ---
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
            // Encontra a PDS correspondente enviada pela página anterior
            const itemEncontrado = dadosDoBanco.find(item => {
              const vPdsDigidata = String(item.PDSDIGIDATA || item.pdsdigidata || '').trim().toLowerCase();
              return vPdsDigidata === String(pdsDaUrl).trim().toLowerCase();
            });

            if (itemEncontrado) {
              const itemFormatado = {};
              for (let chave in itemEncontrado) {
                itemFormatado[chave.toLowerCase()] = itemEncontrado[chave];
              }

              setFormData({
                id: itemFormatado.id || '',
                pdsdigidata: itemFormatado.pdsdigidata || '',
                pdscliente: itemFormatado.pdscliente || '',
                responsavel: itemFormatado.responsavel || '',
                cliente: String(itemFormatado.cliente || '').toLowerCase(),
                abertura: itemFormatado.abertura || itemFormatado.pdsabertoem || '',
                analisado: itemFormatado.analisado || '',
                previsao: itemFormatado.previsao || '',
                estado: String(itemFormatado.estado || '').toLowerCase(),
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

  // --- SALVAR ALTERAÇÕES (CRIA NOVA LINHA VIA POST) ---
  const handleSalvar = async (e) => {
    e.preventDefault();

    const usuarioLogado = typeof window !== 'undefined' ? (localStorage.getItem('usuario_logado') || 'Sistema') : 'Sistema';

    // Objeto formatado com chaves correspondentes para inserção de novas linhas no Oracle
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
    <div className="atualizar-wrapper" style={{ paddingTop: '20px' }}>
      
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
            <h2>ATUALIZANDO PDS</h2>
            <h2 style={{ marginBottom: '20px', color: '#1e293b', fontSize: '20px' }}>{formData.pdsdigidata}</h2>            
            <div className="grid-campos">
              <div className="campo">
                <label>Número PDS Mantis Digidata:</label>
                <input 
                  type="text" 
                  value={formData.pdsdigidata} 
                  disabled // Mantido desabilitado para garantir a integridade da PDS selecionada
                  style={{ backgroundColor: '#f1f5f9', cursor: 'not-allowed' }}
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
                <input 
                  type="text" 
                  value={formData.responsavel} 
                  onChange={(e) => setFormData({...formData, responsavel: e.target.value})} 
                />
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
              <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px', width: '100%', textAlign: 'center' }}>
                Registrando alteração : <strong>{typeof localStorage.getItem('usuario_logado')}</strong>
              </p>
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