// Componente para criar uma nova enquete
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CriarEnquete.css';

function CriarEnquete() {
  const [pergunta, setPergunta] = useState('');
  const [opcoes, setOpcoes] = useState(['', '']); // Começa com 2 campos vazios
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');
  const navigate = useNavigate();

  // Função para adicionar um novo campo de opção
  const adicionarOpcao = () => {
    setOpcoes([...opcoes, '']);
  };

  // Função para remover um campo de opção
  const removerOpcao = (indice) => {
    if (opcoes.length > 2) {
      const novasOpcoes = opcoes.filter((_, i) => i !== indice);
      setOpcoes(novasOpcoes);
    }
  };

  // Função para atualizar o texto de uma opção
  const atualizarOpcao = (indice, valor) => {
    const novasOpcoes = [...opcoes];
    novasOpcoes[indice] = valor;
    setOpcoes(novasOpcoes);
  };

  // Função para enviar o formulário e criar a enquete
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      // Validação: verifica se pergunta foi preenchida
      if (!pergunta.trim()) {
        setErro('Por favor, digite uma pergunta');
        setCarregando(false);
        return;
      }

      // Validação: verifica se todas as opções foram preenchidas
      const opcoesValidas = opcoes.filter(op => op.trim() !== '');
      if (opcoesValidas.length < 2) {
        setErro('Por favor, adicione pelo menos 2 opções');
        setCarregando(false);
        return;
      }

      // Envia requisição POST para criar a enquete
      const resposta = await fetch('/api/enquetes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pergunta: pergunta.trim(),
          opcoes: opcoesValidas
        })
      });

      // Verifica se a requisição foi bem-sucedida
      if (!resposta.ok) {
        const dadosErro = await resposta.json();
        throw new Error(dadosErro.erro || 'Erro ao criar enquete');
      }

      // Obtém os dados da enquete criada
      const dadosEnquete = await resposta.json();
      
      // Redireciona para a página de visualização da enquete
      navigate(`/enquete/${dadosEnquete.id}`);
    } catch (erro) {
      console.error('Erro ao criar enquete:', erro);
      setErro(erro.message || 'Erro ao criar enquete. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="criar-enquete">
      <h2>Criar Nova Enquete</h2>
      
      <form onSubmit={handleSubmit} className="formulario-enquete">
        {/* Campo para a pergunta */}
        <div className="campo-formulario">
          <label htmlFor="pergunta">Pergunta da Enquete:</label>
          <input
            type="text"
            id="pergunta"
            value={pergunta}
            onChange={(e) => setPergunta(e.target.value)}
            placeholder="Ex: Qual sua linguagem de programação favorita?"
            required
          />
        </div>

        {/* Campos para as opções */}
        <div className="campo-formulario">
          <label>Opções de Resposta:</label>
          {opcoes.map((opcao, indice) => (
            <div key={indice} className="grupo-opcao">
              <input
                type="text"
                value={opcao}
                onChange={(e) => atualizarOpcao(indice, e.target.value)}
                placeholder={`Opção ${indice + 1}`}
                required
              />
              {opcoes.length > 2 && (
                <button
                  type="button"
                  onClick={() => removerOpcao(indice)}
                  className="botao-remover"
                >
                  Remover
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={adicionarOpcao}
            className="botao-adicionar"
          >
            + Adicionar Opção
          </button>
        </div>

        {/* Mensagem de erro */}
        {erro && <div className="mensagem-erro">{erro}</div>}

        {/* Botão de submit */}
        <button
          type="submit"
          disabled={carregando}
          className="botao-submit"
        >
          {carregando ? 'Criando...' : 'Criar Enquete'}
        </button>
      </form>
    </div>
  );
}

export default CriarEnquete;

