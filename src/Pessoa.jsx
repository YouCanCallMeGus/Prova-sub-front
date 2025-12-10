import { useAuth0 } from "@auth0/auth0-react";
import React, { useEffect, useState } from "react";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";

// const BASE_URL = "http://18.229.143.89:8080";
const BASE_URL = "/api";

export default function ViagensApp() {
  const [viagens, setViagens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState("");

  const [origem, setOrigem] = useState("");
  const [destino, setDestino] = useState("");
  const [descricao, setDescricao] = useState("");
  const [transporte, setTransporte] = useState("");
  const [idViagem, setIdViagem] = useState(0);

  const { user, isAuthenticated, getAccessTokenSilently } = useAuth0();

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const accessToken = await getAccessTokenSilently();
        console.log('Token obtido:', accessToken);
        setToken(accessToken);
      } catch (e) {
        console.error('Erro ao buscar token:', e);
      }
    };

    if (isAuthenticated) {
      fetchToken();
    }
  }, [isAuthenticated, getAccessTokenSilently]);

  useEffect(() => {
    if (token) {
      fetchViagens();
    }
  }, [token]);

  if (!isAuthenticated) {
    return <LoginButton />;
  }

  async function fetchViagens() {
    if (!token) {
      setError("Token não disponível");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      console.log('Fazendo request com token:', token);
      const res = await fetch(`${BASE_URL}/viagem`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log('Response status:', res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erro ${res.status}: ${errorText}`);
      }
      
      const data = await res.json();
      console.log('Dados recebidos:', data);
      setViagens(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Erro na requisição:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    
    if (!token) {
      setError("Token não disponível. Aguarde a autenticação.");
      return;
    }

    setError(null);

    const dto = {
      origem: origem || null,
      destino: destino || null,
      descricao: descricao || null,
      transporte: transporte || null
    };

    console.log('Enviando DTO:', dto);
    console.log('Token usado:', token);

    try {
      const res = await fetch(`${BASE_URL}/viagem`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify(dto)
      });

      console.log('Response status POST:', res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erro ${res.status}: ${errorText}`);
      }

      const created = await res.json();
      console.log('Criado com sucesso:', created);
      
      setViagens(prev => [created, ...prev]);

      setOrigem("");
      setDestino("");
      setDescricao("");
      setTransporte("");
      
    } catch (err) {
      console.error('Erro ao criar:', err);
      setError(err.message);
    }
  }

  async function handleDelete(e) {
    e.preventDefault();
    if (!token) {
      setError("Token não disponível. Aguarde a autenticação.");
      return;
    }

    setError(null);

     try {
      const res = await fetch(`${BASE_URL}/viagem/${idViagem}`, {
        method: "DELETE",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        }
      });

      console.log('Response status POST:', res.status);
      
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erro ${res.status}: ${errorText}`);
      }

      console.log('Deletado com sucesso:');

      setOrigem("");
      setDestino("");
      setDescricao("");
      setTransporte("");
      
    } catch (err) {
      console.error('Erro ao criar:', err);
      setError(err.message);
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
        <h1 className="text-2xl font-bold mb-4">Sistema de Viagens</h1>

        <form onSubmit={handleCreate} className="space-y-3 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <input 
              value={origem} 
              onChange={e => setOrigem(e.target.value)} 
              placeholder="Origem" 
              className="p-2 border rounded" 
            />
            <input 
              value={destino} 
              onChange={e => setDestino(e.target.value)} 
              placeholder="Destino" 
              className="p-2 border rounded" 
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <input 
              value={descricao} 
              onChange={e => setDescricao(e.target.value)} 
              placeholder="Descrição" 
              className="p-2 border rounded" 
            />
          </div>

          <div className="grid grid-cols-1 gap-3">
            <input 
              value={transporte} 
              onChange={e => setTransporte(e.target.value)} 
              placeholder="Transporte" 
              className="p-2 border rounded" 
            />
          </div>

          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">
              Criar Viagem
            </button>
            <button type="button" onClick={fetchViagens} className="px-4 py-2 bg-gray-200 rounded">
              Recarregar
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3">
            <input 
              value={idViagem} 
              onChange={e => setIdViagem(e.target.value)} 
              placeholder="Id para deletar" 
              className="p-2 border rounded" 
            />
          </div>
          <button type="button" onClick={handleDelete} className="px-4 py-2 bg-gray-200 rounded">
              Recarregar
            </button>
        </form>

        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}

        <div>
          <h2 className="text-xl font-semibold mb-2">Lista de Viagens</h2>

          {loading ? (
            <div>Carregando...</div>
          ) : viagens.length === 0 ? (
            <div>Nenhuma viagem encontrada.</div>
          ) : (
            <ul className="space-y-3">
              {viagens.map((viagem) => (
                <li key={viagem.id} className="p-3 border rounded">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-semibold">Origem: {viagem.origem} → Destino: {viagem.destino}</div>
                      {viagem.descricao && (
                        <div className="text-sm text-gray-600">{viagem.descricao}</div>
                      )}
                      {viagem.transporte && (
                        <div className="text-sm text-gray-500">Transporte: {viagem.transporte}</div>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}