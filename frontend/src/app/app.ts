import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlanoService, Plano } from './plano.service';

interface SugestaoAula {
  titulo: string;
  proposta: string;
  objetivo: string;
  materiais: string[];
  etapas: { titulo: string; descricao: string }[];
  inclusao: string;
  avaliacao: string;
  video: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  pagina = 'inicio';
  busca = '';
  filtroEtapa = '';

  codigoHabilidadeManual = '';
  descricaoHabilidadeManual = '';

  novoPlano: Plano = this.planoVazio();
  planos: Plano[] = [];

  // DADOS DO ASSISTENTE DE PLANEJAMENTO

  dadosAssistente = {
    etapa: 'Ensino Fundamental',
    ano: '1º ano',
    tema: 'Brincadeiras e jogos',
    conteudo: '',
    duracao: '50 minutos',
    espaco: 'Quadra',
    materiais: ''
  };

  sugestoes: SugestaoAula[] = [];
  sugestoesGeradas = false;

  habilidades = [
    { codigo: 'EF12EF01', descricao: 'Experimentar, fruir e recriar diferentes brincadeiras e jogos.' },
    { codigo: 'EF12EF05', descricao: 'Experimentar e fruir esportes de marca e precisão.' },
    { codigo: 'EF12EF07', descricao: 'Experimentar e fruir elementos básicos da ginástica.' },
    { codigo: 'EF35EF01', descricao: 'Experimentar e fruir brincadeiras e jogos populares.' },
    { codigo: 'EF35EF02', descricao: 'Planejar e utilizar estratégias para possibilitar a participação de todos.' },
    { codigo: 'EF35EF05', descricao: 'Experimentar e fruir esportes de campo e taco, rede/parede e invasão.' }
  ];

  constructor(private planoService: PlanoService) {
    this.carregarPlanos();
  }

  planoVazio(): Plano {
    return {
      id: 0,
      titulo: '',
      etapa: 'Ensino Fundamental',
      ano: '',
      tema: '',
      habilidades: [],
      objetivo: ''
    };
  }

  carregarPlanos(): void {
    this.planoService.listar().subscribe({
      next: (dados) => {
        this.planos = (dados as any[]).map(plano => ({
          ...plano,
          etapa: plano.etapa || 'Ensino Fundamental',
          habilidades: Array.isArray(plano.habilidades)
            ? plano.habilidades
            : plano.habilidade
              ? [{ codigo: plano.habilidade, descricao: '' }]
              : []
        }));
      },
      error: (erro) => {
        console.error('Erro ao carregar planos:', erro);
        alert('Não foi possível carregar os planos. Verifique se o backend está funcionando.');
      }
    });
  }

  get planosFiltrados(): Plano[] {
    const termo = this.busca.toLowerCase().trim();

    return this.planos.filter(plano => {
      const correspondeEtapa =
        !this.filtroEtapa ||
        (plano.etapa || 'Ensino Fundamental') === this.filtroEtapa;

      const correspondeBusca =
        plano.titulo.toLowerCase().includes(termo) ||
        plano.tema.toLowerCase().includes(termo) ||
        (plano.habilidades || []).some(habilidade =>
          habilidade.codigo.toLowerCase().includes(termo) ||
          habilidade.descricao.toLowerCase().includes(termo)
        );

      return correspondeEtapa && correspondeBusca;
    });
  }

  abrirPagina(pagina: string): void {
    this.pagina = pagina;
  }

  alterarEtapa(etapa: string): void {
    this.novoPlano.etapa = etapa;
    this.novoPlano.ano = '';
    this.novoPlano.tema = '';
    this.novoPlano.habilidades = [];

    this.codigoHabilidadeManual = '';
    this.descricaoHabilidadeManual = '';
  }

  adicionarHabilidadeManual(): void {
    const codigo = this.codigoHabilidadeManual.trim();
    const descricao = this.descricaoHabilidadeManual.trim();

    if (!codigo || !descricao) {
      alert('Informe o código e a descrição da habilidade.');
      return;
    }

    const jaExiste = this.novoPlano.habilidades.some(
      habilidade => habilidade.codigo.toLowerCase() === codigo.toLowerCase()
    );

    if (jaExiste) {
      alert('Essa habilidade já foi adicionada.');
      return;
    }

    this.novoPlano.habilidades.push({ codigo, descricao });

    this.codigoHabilidadeManual = '';
    this.descricaoHabilidadeManual = '';
  }

  removerHabilidade(indice: number): void {
    this.novoPlano.habilidades.splice(indice, 1);
  }

  salvarPlano(): void {
    if (
      !this.novoPlano.titulo.trim() ||
      !this.novoPlano.etapa ||
      !this.novoPlano.ano ||
      !this.novoPlano.tema ||
      !this.novoPlano.habilidades.length ||
      !this.novoPlano.objetivo.trim()
    ) {
      alert('Preencha todos os campos.');
      return;
    }

    const dados = {
      titulo: this.novoPlano.titulo,
      etapa: this.novoPlano.etapa,
      ano: this.novoPlano.ano,
      tema: this.novoPlano.tema,
      habilidades: this.novoPlano.habilidades,
      objetivo: this.novoPlano.objetivo
    };

    this.planoService.cadastrar(dados).subscribe({
      next: (resposta) => {
        this.planos.push(resposta.plano);
        this.novoPlano = this.planoVazio();
        this.filtroEtapa = '';
        this.busca = '';
        this.pagina = 'biblioteca';
        alert('Plano cadastrado com sucesso!');
      },
      error: (erro) => {
        console.error('Erro ao cadastrar plano:', erro);
        alert('Não foi possível cadastrar o plano. Verifique se o backend está funcionando.');
      }
    });
  }

  excluirPlano(id: number): void {
    if (confirm('Deseja realmente excluir este plano?')) {
      this.planoService.excluir(id).subscribe({
        next: () => {
          this.planos = this.planos.filter(plano => plano.id !== id);
          alert('Plano excluído com sucesso!');
        },
        error: (erro) => {
          console.error('Erro ao excluir plano:', erro);
          alert('Não foi possível excluir o plano.');
        }
      });
    }
  }

  // GERADOR DE SUGESTÕES DE AULAS

  alterarEtapaAssistente(etapa: string): void {
    this.dadosAssistente.etapa = etapa;
    this.dadosAssistente.ano = '';
    this.sugestoes = [];
    this.sugestoesGeradas = false;
  }

  gerarSugestoes(): void {
    const dados = this.dadosAssistente;

    if (!dados.etapa || !dados.ano || !dados.tema ||
        !dados.conteudo.trim() || !dados.duracao) {
      alert('Preencha a etapa, turma, conteúdo e duração da aula.');
      return;
    }

    const tema = dados.conteudo.trim();
    const materiaisInformados = dados.materiais
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);

    const materiaisBase = materiaisInformados.length
      ? materiaisInformados
      : ['Cones ou garrafas PET', 'Bolas ou bolas improvisadas', 'Fitas ou giz'];

    const infantil = dados.etapa === 'Educação Infantil';
    const medio = dados.etapa === 'Ensino Médio';

    const propostas = infantil
      ? [
          {
            titulo: 'Descobertas em movimento',
            proposta: 'Exploração corporal por meio de brincadeiras.',
            atividade: 'Explorar movimentos, objetos e possibilidades corporais.'
          },
          {
            titulo: 'Circuito da imaginação',
            proposta: 'Percurso lúdico com diferentes desafios motores.',
            atividade: 'Experimentar deslocamentos, equilíbrios e gestos variados.'
          },
          {
            titulo: 'Brincar e criar',
            proposta: 'Construção coletiva de brincadeiras.',
            atividade: 'Criar movimentos e brincadeiras com os colegas.'
          }
        ]
      : medio
        ? [
            {
              titulo: 'Prática e estratégia',
              proposta: 'Vivência corporal com tomada de decisões.',
              atividade: 'Experimentar estratégias individuais e coletivas.'
            },
            {
              titulo: 'Desafio cooperativo',
              proposta: 'Resolução de desafios por equipes.',
              atividade: 'Organizar estratégias para alcançar objetivos comuns.'
            },
            {
              titulo: 'Protagonismo em movimento',
              proposta: 'Criação e experimentação de práticas corporais.',
              atividade: 'Planejar e conduzir uma prática corporal em grupo.'
            }
          ]
        : [
            {
              titulo: 'Aprender brincando',
              proposta: 'Vivência lúdica com desafios motores.',
              atividade: 'Experimentar diferentes movimentos e participar de jogos.'
            },
            {
              titulo: 'Circuito de desafios',
              proposta: 'Estações de atividades com habilidades variadas.',
              atividade: 'Realizar desafios motores respeitando o próprio ritmo.'
            },
            {
              titulo: 'Todos participam',
              proposta: 'Jogos cooperativos e atividades em equipe.',
              atividade: 'Criar estratégias coletivas e valorizar a participação.'
            }
          ];

    this.sugestoes = propostas.map((proposta, indice) => ({
      titulo: proposta.titulo,
      proposta: proposta.proposta,
      objetivo: `${proposta.atividade} Conteúdo trabalhado: ${tema}.`,
      materiais: [...materiaisBase, 'Materiais alternativos de baixo custo'],
      etapas: [
        {
          titulo: '1. Acolhida e apresentação',
          descricao: `Apresente o tema "${tema}", explique a proposta e combine as regras de segurança e participação.`
        },
        {
          titulo: '2. Aquecimento',
          descricao: infantil
            ? 'Convide as crianças para caminhar, correr levemente, imitar animais e explorar movimentos de forma lúdica.'
            : 'Proponha movimentos leves e dinâmicos relacionados ao conteúdo da aula, preparando o corpo para a atividade.'
        },
        {
          titulo: '3. Atividade principal',
          descricao: `${proposta.atividade} Organize a turma para realizar a proposta: ${proposta.proposta.toLowerCase()} Utilize os materiais disponíveis e ofereça demonstrações práticas.`
        },
        {
          titulo: '4. Desafio e participação',
          descricao: indice === 0
            ? 'Aumente ou diminua gradualmente a dificuldade, respeitando as possibilidades dos participantes.'
            : indice === 1
              ? 'Organize pequenos grupos ou estações e permita que todos experimentem as atividades.'
              : 'Estimule a cooperação, a criatividade e a construção coletiva de soluções.'
        },
        {
          titulo: '5. Encerramento',
          descricao: 'Reúna a turma, converse sobre as experiências e peça que os alunos compartilhem o que aprenderam.'
        }
      ],
      inclusao: 'Adapte distâncias, regras, materiais e intensidade. Ofereça diferentes formas de participação, respeitando as necessidades e possibilidades de cada estudante. Evite excluir alguém da atividade.',
      avaliacao: 'Observe a participação, o envolvimento, a experimentação dos movimentos, a cooperação e o respeito às regras. Registre avanços e dificuldades para orientar as próximas aulas.',
      video: `Pesquise por vídeos educativos sobre "${tema}" para demonstrar movimentos, regras e possibilidades de adaptação. Confira o conteúdo antes de apresentar à turma.`
    }));

    this.sugestoesGeradas = true;
  }

  limparAssistente(): void {
    this.dadosAssistente = {
      etapa: 'Ensino Fundamental',
      ano: '1º ano',
      tema: 'Brincadeiras e jogos',
      conteudo: '',
      duracao: '50 minutos',
      espaco: 'Quadra',
      materiais: ''
    };

    this.sugestoes = [];
    this.sugestoesGeradas = false;
  }

}