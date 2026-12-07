import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlanoService, Plano } from './plano.service';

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
}