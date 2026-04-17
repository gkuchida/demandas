"use client";

import React, { useState } from 'react';
import Sidebar from '../componentes/sidebar/sidebar';
import './dashboard.css'; // Vamos criar este arquivo abaixo

const dadosDemandas = [
  { id: 1, estado: 'Em homologação', pds: '123078: 104098: Criação Tipo de Anotação de RH específico para Acúmulo de Cargos', analista: 'André', data: '24/03/2026' },
  { id: 2, estado: 'Em teste', pds: '120648: 120952 – Permitir que o usuário possa corrigir os status de disposição funcional de um servidor', analista: 'Marcelo', data: '26/03/2026' },
  { id: 3, estado: 'Atrasados', pds: '115400: Ajuste de query no banco de dados operacional', analista: 'Paula', data: '01/04/2026' },
  { id: 4, estado: 'Retorno', pds: '122100: Erro na integração de API de folha de pagamento', analista: 'André', data: '07/04/2026' },
  // Adicione quantos dados quiser aqui...
];

export default function Dashboard() {
  const [filtroAtivo, setFiltroAtivo] = useState('Total de demandas');

  // Lógica que filtra os dados baseada no card clicado
  const demandasFiltradas = dadosDemandas.filter((item) => {
    if (filtroAtivo === 'Total de demandas') return true;
    return item.estado.toLowerCase() === filtroAtivo.toLowerCase();
  });

  // Lista de cards com suas cores e títulos
  const categorias = [
    { titulo: 'Total de demandas', valor: 120, cor: 'cinza' },
    { titulo: 'Sem interação', valor: 0, cor: 'azul' },
    { titulo: 'Admitidos', valor: 50, cor: 'laranja' },
    { titulo: 'Atrasados', valor: 1, cor: 'vermelho' },
    { titulo: 'Retorno', valor: 5, cor: 'roxo' },
    { titulo: 'Em homologação', valor: 2, cor: 'azul-claro' },
    { titulo: 'Em teste', valor: 6, cor: 'verde-agua' },
  ];

  return (
    <div className="container-geral">
      <Sidebar />

      <main className="dashboard-content">
        <header className="dashboard-header">
          <h1>Demandas com a Digidata</h1>
        </header>

        {/* FILEIRA DE CARDS */}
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

        {/* CONTAINER DA TABELA */}
        <section className="tabela-container">
          <div className="tabela-header-icon">
            <span>🔍</span> {/* Ícone de filtro do seu print */}
          </div>
          <table className="tabela-demandas">
            <thead>
              <tr>
                <th>Estado</th>
                <th>PDS Mantis</th>
                <th>Analista</th>
                <th>Última atualização</th>
              </tr>
            </thead>
            <tbody>
              {demandasFiltradas.length > 0 ? (
                demandasFiltradas.map((item) => (
                  <tr key={item.id}>
                    <td>{item.estado}</td>
                    <td className="pds-text">{item.pds}</td>
                    <td>{item.analista}</td>
                    <td>{item.data}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ padding: '20px', color: '#666' }}>
                    Nenhuma demanda encontrada para este filtro.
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