"use client";

import React, { useState } from 'react';
import { Search, Save, Trash2, XCircle, FileSearch } from 'lucide-react';
import './estilo.css';

export default function AtualizarCadastro() {
  const [pds, setPds] = useState('');
  const [carregado, setCarregado] = useState(false);
  
  const [formData, setFormData] = useState({
    pdsDigidata: '',
    pdsCliente: '',
    responsavel: '',
    cliente: '',
    abertura: '',
    analisado: '',
    estado: '',
    testes: '',
    situacao: '',
    pf: '',
    sgat: '',
    fim: '',
    faturado: '',
    observacao: ''
  });

  const handleBuscar = (e) => {
    e.preventDefault();
    
    if (!pds) {
      alert("Por favor, digite um número de PDS");
      return;
    }

    // Busca no localStorage pelo histórico da PDS digitada
    const historico = JSON.parse(localStorage.getItem(`demanda_${pds}`));

    if (historico && historico.length > 0) {
      // Pega o último item do array (a versão mais atualizada)
      const dadosMaisRecentes = historico[historico.length - 1];
      
      setFormData(dadosMaisRecentes);
      setCarregado(true);
    } else {
      // Caso não encontre nada, você pode decidir se limpa ou avisa o usuário
      alert("PDS não encontrada no sistema local.");
      setCarregado(false);
    }
  };

  const handleSalvar = (e) => {
    e.preventDefault();

    // 1. Pega o histórico atual
    const chave = `demanda_${formData.pdsDigidata || pds}`;
    const historicoAtual = JSON.parse(localStorage.getItem(chave)) || [];

    // 2. Cria a nova linha de histórico com os dados do formulário
    // Adicionamos um timestamp para saber quando essa versão foi criada
    const novaAtualizacao = { 
      ...formData, 
      dataRegistro: new Date().toLocaleString() 
    };

    // 3. Salva a lista inteira novamente com o novo dado no final
    const novoHistorico = [...historicoAtual, novaAtualizacao];
    localStorage.setItem(chave, JSON.stringify(novoHistorico));

    alert('Nova atualização salva no histórico!');
    // Opcional: Limpar após salvar
    // handleLimpar();
  };

  const handleLimpar = () => {
    setCarregado(false);
    setPds('');
    setFormData({
      pdsDigidata: '', pdsCliente: '', responsavel: '', cliente: '',
      abertura: '', analisado: '', estado: '', testes: '', situacao: '',
      pf: '', sgat: '', fim: '', faturado: '', observacao: ''
    });
  };

  return (
    <div className="atualizar-wrapper">
      <div className="busca-bar">
        <form onSubmit={handleBuscar} className="busca-form">
          <label>Consultar PDS:</label>
          <input 
            type="text" 
            placeholder="Ex: 12345" 
            value={pds}
            onChange={(e) => setPds(e.target.value)}
          />
          <button type="submit" className="btn-azul">
            <Search size={18} /> Buscar
          </button>
        </form>
      </div>

      <div className={`dados-container ${carregado ? 'ativo' : 'inativo'}`}>
        {!carregado ? (
          <div className="empty-state">
            <FileSearch size={48} />
            <p>Busque um número de PDS existente para atualizar os dados.</p>
          </div>
        ) : (
          <form className="form-atualizacao" onSubmit={handleSalvar}>
            <div className="grid-campos">
              <div className="campo">
                <label>Número PDS Mantis Digidata:</label>
                <input 
                  type="text" 
                  value={formData.pdsdigidata} 
                  onChange={(e) => setFormData({...formData, pdsdigidata: e.target.value})} 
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
                <input 
                  type="text" 
                  value={formData.estado} 
                  onChange={(e) => setFormData({...formData, estado: e.target.value})} 
                />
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
                    <option value="0">0</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                    <option value="6">6</option>
                    <option value="7">7</option>
                    <option value="8">8</option>
                    <option value="9">9</option>
                    <option value="10">10</option>
                    <option value="11">11</option>
                    <option value="12">12</option>
                    <option value="13">13</option>
                    <option value="14">14</option>
                    <option value="15">15</option> 
                </select>
                
              </div>

              <div className="campo">
                <label>Situação da demanda:</label>
                <select 
                    className="select-customizado" 
                    value={formData.situacao} 
                    onChange={(e) => setFormData({...formData, situacao: e.target.value})}                >
                    <option value="" disabled>Selecione a situação</option>
                    <option value="Aguardando prazo">Aguardando novo prazo e pacote</option>
                    <option value="Atrasado">Atrasado</option>
                    <option value="Sem analise">Sem análise</option>
                    <option value="Aguardando Celepar testar">Aguardando Celepar testar</option>
                    <option value="Aguardando cliente homologar">Aguardando cliente homologar</option>
                    <option value="Resolvido mas com pendencias">Resolvido mas com pendências</option>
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

              <div className="campo">
                <label>Observação desta atualização:</label>
                <input 
                  type="text" 
                  value={formData.observacao} 
                  onChange={(e) => setFormData({...formData, observacao: e.target.value})} 
                />
              </div>
              
              {/* ... Outros campos do seu grid seguindo o mesmo padrão ... */}

            </div>

            <div className="rodape-botoes">
              <button type="submit" className="btn-verde">
                <Save size={18} /> Salvar Nova Atualização
              </button>
              <button type="button" className="btn-cinza" onClick={handleLimpar}>
                <Trash2 size={18} /> Limpar
              </button>
              <button type="button" className="btn-vermelho" onClick={() => setCarregado(false)}>
                <XCircle size={18} /> Cancelar
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}