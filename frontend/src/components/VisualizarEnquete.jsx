// Componente para visualizar e votar em uma enquete
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import './VisualizarEnquete.css';

// Registra os componentes do Chart.js necessários
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

function VisualizarEnquete() {
  const { id } = useParams(); // Obtém o ID da enquete da URL
  const [enquete, setEnquete] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [votou, setVotou] = useState(false);
  const [socket, setSocket] = useState(null);
  const [linkCopiado, setLinkCopiado] = useState(false);

  // Efeito para buscar os dados da enquete quando o componente monta
  useEffect(() => {
    buscarEnquete();

    // Inicializa conexão Socket.io
    const novoSocket = io('http://localhost:3001');
    setSocket(novoSocket);

    // Entra na sala da enquete (permite receber atualizações em tempo real)
    novoSocket.emit('entrarEnquete', id);

    // Escuta atualizações de votos em tempo real
    novoSocket.on('votoAtualizado', (dados) => {
      if (dados.idEnquete === id) {
        // Atualiza as opções com os novos votos
        setEnquete(prev => ({
          ...prev,
          opcoes: dados.opcoes
        }));
      }
    });

    // Limpeza: desconecta o socket quando o componente desmonta
    return () => {
      novoSocket.disconnect();
    };
  }, [id]);

  // Função para buscar os dados da enquete do servidor
  const buscarEnquete = async () => {
    try {
      setCarregando(true);
      const resposta = await fetch(`/api/enquetes/${id}`);

      if (!resposta.ok) {
        if (resposta.status === 404) {
          throw new Error('Enquete não encontrada');
        }
        throw new Error('Erro ao buscar enquete');
      }

      const dados = await resposta.json();
      setEnquete(dados);
    } catch (erro) {
      console.error('Erro ao buscar enquete:', erro);
      setErro(erro.message || 'Erro ao carregar enquete');
    } finally {
      setCarregando(false);
    }
  };

  // Função para registrar um voto
  const votar = async (idOpcao) => {
    if (votou) {
      return; // Impede múltiplos votos
    }

    try {
      // Marca como votou imediatamente para evitar múltiplos cliques
      setVotou(true);

      const resposta = await fetch(`/api/enquetes/${id}/votar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ idOpcao })
      });

      if (!resposta.ok) {
        // Se der erro, permite votar novamente
        setVotou(false);
        throw new Error('Erro ao registrar voto');
      }

      // Não atualiza o estado aqui - aguarda o evento Socket.io
      // O evento 'votoAtualizado' será recebido e atualizará o estado automaticamente
      // Isso garante que todos os clientes (incluindo quem votou) vejam o mesmo valor
    } catch (erro) {
      console.error('Erro ao votar:', erro);
      alert('Erro ao registrar voto. Tente novamente.');
    }
  };

  // Prepara os dados para o gráfico
  const prepararDadosGrafico = () => {
    if (!enquete || !enquete.opcoes) return null;

    const labels = enquete.opcoes.map(op => op.texto);
    const dados = enquete.opcoes.map(op => op.votos);
    const cores = [
      'rgba(54, 162, 235, 0.6)',
      'rgba(255, 99, 132, 0.6)',
      'rgba(75, 192, 192, 0.6)',
      'rgba(255, 206, 86, 0.6)',
      'rgba(153, 102, 255, 0.6)',
      'rgba(255, 159, 64, 0.6)'
    ];

    return {
      labels: labels,
      datasets: [
        {
          label: 'Votos',
          data: dados,
          backgroundColor: cores.slice(0, labels.length),
          borderColor: cores.slice(0, labels.length).map(cor => cor.replace('0.6', '1')),
          borderWidth: 1
        }
      ]
    };
  };

  // Calcula o total de votos
  const totalVotos = enquete
    ? enquete.opcoes.reduce((total, op) => total + op.votos, 0)
    : 0;

  // Função para compartilhar a enquete (copiar link para área de transferência)
  const compartilharEnquete = async () => {
    try {
      // Monta a URL completa da enquete
      const urlEnquete = `${window.location.origin}/enquete/${id}`;
      
      // Tenta usar a API moderna de clipboard
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(urlEnquete);
        setLinkCopiado(true);
        
        // Remove a mensagem de sucesso após 3 segundos
        setTimeout(() => {
          setLinkCopiado(false);
        }, 3000);
      } else {
        // Fallback para navegadores mais antigos
        const textArea = document.createElement('textarea');
        textArea.value = urlEnquete;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        setLinkCopiado(true);
        setTimeout(() => {
          setLinkCopiado(false);
        }, 3000);
      }
    } catch (erro) {
      console.error('Erro ao copiar link:', erro);
      alert('Erro ao copiar link. Tente novamente.');
    }
  };

  // Renderiza estado de carregamento
  if (carregando) {
    return <div className="carregando">Carregando enquete...</div>;
  }

  // Renderiza mensagem de erro
  if (erro) {
    return <div className="erro">{erro}</div>;
  }

  // Renderiza enquete não encontrada
  if (!enquete) {
    return <div className="erro">Enquete não encontrada</div>;
  }

  const dadosGrafico = prepararDadosGrafico();

  return (
    <div className="visualizar-enquete">
      <div className="cabecalho-enquete">
        <h2>{enquete.pergunta}</h2>
        <button
          onClick={compartilharEnquete}
          className="botao-compartilhar"
          title="Copiar link da enquete"
        >
          {linkCopiado ? '✓ Link Copiado!' : '📤 Compartilhar'}
        </button>
      </div>

      {/* Área de votação */}
      <div className="area-votacao">
        <h3>Escolha sua opção:</h3>
        <div className="opcoes-votacao">
          {enquete.opcoes.map((opcao) => (
            <button
              key={opcao.id}
              onClick={() => votar(opcao.id)}
              disabled={votou}
              className={`botao-opcao ${votou ? 'desabilitado' : ''}`}
            >
              {opcao.texto}
            </button>
          ))}
        </div>
        {votou && <p className="mensagem-voto">Obrigado pelo seu voto!</p>}
      </div>

      {/* Área de resultados */}
      <div className="area-resultados">
        <h3>Resultados em Tempo Real</h3>
        <p className="total-votos">Total de votos: {totalVotos}</p>

        {/* Gráfico de barras */}
        {dadosGrafico && (
          <div className="grafico-container">
            <Bar
              data={dadosGrafico}
              options={{
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                },
                plugins: {
                  legend: {
                    display: false
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        const total = totalVotos;
                        const percentual = total > 0 
                          ? ((context.parsed.y / total) * 100).toFixed(1)
                          : 0;
                        return `${context.parsed.y} votos (${percentual}%)`;
                      }
                    }
                  }
                }
              }}
            />
          </div>
        )}

        {/* Lista de opções com contadores */}
        <div className="lista-opcoes">
          {enquete.opcoes.map((opcao) => {
            const percentual = totalVotos > 0
              ? ((opcao.votos / totalVotos) * 100).toFixed(1)
              : 0;
            return (
              <div key={opcao.id} className="item-opcao">
                <div className="texto-opcao">{opcao.texto}</div>
                <div className="barra-progresso">
                  <div
                    className="preenchimento-progresso"
                    style={{ width: `${percentual}%` }}
                  ></div>
                </div>
                <div className="contador-opcao">
                  {opcao.votos} votos ({percentual}%)
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Link para criar nova enquete */}
      <div className="link-nova-enquete">
        <a href="/">Criar Nova Enquete</a>
      </div>
    </div>
  );
}

export default VisualizarEnquete;

