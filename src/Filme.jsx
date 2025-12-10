import { useAuth0 } from "@auth0/auth0-react";
import React, { useEffect, useState } from "react";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";

// const API_URL = "http://18.229.143.89:8080";
const API_URL = "/api"

export default function FilmesApp() {
  const [lista, setLista] = useState([]);
  const [carregando, setCarregando] = useState(false);
  const [problema, setProblema] = useState(null);
  const [jwt, setJwt] = useState("");

  const [nome, setNome] = useState(""); // nome
  const [descricao, setDescricao] = useState(""); // descricao
  const [nota, setNota] = useState(""); // nota
  const [nomeDiretor, setNomeDiretor] = useState(""); // diretor
  const [itemId, setItemId] = useState(0);

  const { user, isAuthenticated, getAccessTokenSilently } = useAuth0();

  useEffect(() => {
    const obterToken = async () => {
      try {
        const t = await getAccessTokenSilently();
        setJwt(t);
      } catch (e) {}
    };

    if (isAuthenticated) {
      obterToken();
    }
  }, [isAuthenticated, getAccessTokenSilently]);

  useEffect(() => {
    if (jwt) {
      carregarLista();
    }
  }, [jwt]);

  if (!isAuthenticated) {
    return <LoginButton />;
  }

  async function carregarLista() {
    if (!jwt) {
      setProblema("Token indisponível");
      return;
    }

    setCarregando(true);
    setProblema(null);
    try {
      const resposta = await fetch(`${API_URL}/filme`, {
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(`Erro ${resposta.status}: ${texto}`);
      }

      const dados = await resposta.json();
      setLista(Array.isArray(dados) ? dados : []);
    } catch (err) {
      setProblema(err.message);
    } finally {
      setCarregando(false);
    }
  }

  async function criarItem(e) {
    e.preventDefault();

    setProblema(null);

    const objeto = {
      nome: nome || null,
      descricao: descricao || null,
      nota: nota || null,
      nomeDiretor: nomeDiretor || null
    };

    try {
      const resposta = await fetch(`${API_URL}/filme`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwt}`,
        },
        body: JSON.stringify(objeto)
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(`Erro ${resposta.status}: ${texto}`);
      }

      const novo = await resposta.json();
      setLista(prev => [novo, ...prev]);

      setNome("");
      setDescricao("");
      setNota("");
      setNomeDiretor("");
      
    } catch (err) {
      setProblema(err.message);
    }
  }

  async function deletarItem(e) {
    e.preventDefault();

    if (!jwt) {
      setProblema("Token indisponível");
      return;
    }

    setProblema(null);

    try {
      const resposta = await fetch(`${API_URL}/filme/${itemId}`, {
        method: "DELETE",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwt}`,
        }
      });

      if (!resposta.ok) {
        const texto = await resposta.text();
        throw new Error(`Erro ${resposta.status}: ${texto}`);
      }

      setNome("");
      setDescricao("");
      setNota("");
      setNomeDiretor("");
      
    } catch (err) {
      setProblema(err.message);
    }
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50 font-sans">
      <div className="mb-6 p-4 bg-white rounded shadow">
        <img src={user.picture} alt={user.name} className="w-16 h-16 rounded-full" />
        <h2 className="text-xl font-bold">{user.name}</h2>
        <p className="text-gray-600">{user.email}</p>
        <LogoutButton />
      </div>

      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Sistema de Filmes</h1>

        <form onSubmit={criarItem} className="space-y-3 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <input 
              value={nome} 
              onChange={e => setNome(e.target.value)} 
              placeholder="Nome do Filme" 
              className="p-2 border rounded" 
            />
            <input 
              value={descricao} 
              onChange={e => setDescricao(e.target.value)} 
              placeholder="Descrição" 
              className="p-2 border rounded" 
            />
          </div>

          <input 
            value={nota} 
            type="number"
            min={0}
            max={5}
            onChange={e => setNota(e.target.value)} 
            placeholder="Nota" 
            className="p-2 border rounded w-full" 
          />

          <input 
            value={nomeDiretor} 
            onChange={e => setNomeDiretor(e.target.value)} 
            placeholder="Diretor" 
            className="p-2 border rounded w-full" 
          />

          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
              Criar Filme
            </button>
            <button type="button" onClick={carregarLista} className="px-4 py-2 bg-gray-200 rounded">
              Recarregar
            </button>
          </div>

          <input 
            value={itemId} 
            onChange={e => setItemId(e.target.value)} 
            placeholder="Id para deletar" 
            className="p-2 border rounded w-full" 
          />

          <button type="button" onClick={deletarItem} className="px-4 py-2 bg-gray-200 rounded">
            Deletar
          </button>
        </form>

        {problema && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {problema}
          </div>
        )}

        <div>
          <h2 className="text-xl font-semibold mb-2">Lista de Filmes</h2>

          {carregando ? (
            <div>Carregando...</div>
          ) : lista.length === 0 ? (
            <div>Nenhum filme encontrado.</div>
          ) : (
            <ul className="space-y-3">
              {lista.map((item) => (
                <li key={item.id} className="p-3 border rounded">
                  <div className="font-semibold">
                    Nome: {item.nome}
                  </div>
                  {item.descricao && (
                    <div className="text-sm text-gray-600">{item.descricao}</div>
                  )}
                  {item.nota && (
                    <div className="text-sm text-gray-500">Nota: {item.nota}</div>
                  )}
                  {item.nomeDiretor && (
                    <div className="text-sm text-gray-500">Diretor: {item.nomeDiretor}</div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
