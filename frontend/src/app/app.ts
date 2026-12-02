import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface Plano {
  id: number;
  titulo: string;
  ano: string;
  tema: string;
  habilidade: string;
  objetivo: string;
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

  novoPlano: Plano = this.planoVazio();

  planos: Plano[] = [
    {
      id: 1,
      titulo: 'Rei da Esquiva',
      ano: '3º ao 5º ano',
      tema: 'Jogos e brincadeiras',
      habilidade: 'EF35EF01',
      objetivo: 'Desenvolver agilidade, equilíbrio, atenção e velocidade de reação.'
    },
    {
      id: 2,
      titulo: 'Balão no Ar',
      ano: '1º e 2º ano',
      tema: 'Esportes',
      habilidade: 'EF12EF05',
      objetivo: 'Experimentar movimentos de lançar, receber e manter o balão no ar.'
    },
    {
      id: 3,
      titulo: 'Circuito de Aventuras',
      ano: '1º ao 5º ano',
      tema: 'Ginástica',
      habilidade: 'EF12EF07',
      objetivo: 'Explorar diferentes movimentos corporais e desenvolver coordenação motora.'
    }
  ];

  habilidades = [
    { codigo: 'EF12EF01', descricao: 'Experimentar, fruir e recriar diferentes brincadeiras e jogos.' },
    { codigo: 'EF12EF05', descricao: 'Experimentar e fruir esportes de marca e precisão.' },
    { codigo: 'EF12EF07', descricao: 'Experimentar e fruir elementos básicos da ginástica.' },
    { codigo: 'EF35EF01', descricao: 'Experimentar e fruir brincadeiras e jogos populares.' },
    { codigo: 'EF35EF02', descricao: 'Planejar e utilizar estratégias para possibilitar a participação de todos.' },
    { codigo: 'EF35EF05', descricao: 'Experimentar e fruir esportes de campo e taco, rede/parede e invasão.' }
  ];

  planoVazio(): Plano {
    return {
      id: 0,
      titulo: '',
      ano: '',
      tema: '',
      habilidade: '',
      objetivo: ''
    };
  }

  get planosFiltrados(): Plano[] {
    const termo = this.busca.toLowerCase();

    return this.planos.filter(plano =>
      plano.titulo.toLowerCase().includes(termo) ||
      plano.tema.toLowerCase().includes(termo) ||
      plano.habilidade.toLowerCase().includes(termo)
    );
  }

  abrirPagina(pagina: string): void {
    this.pagina = pagina;
  }

  salvarPlano(): void {
    if (
      !this.novoPlano.titulo.trim() ||
      !this.novoPlano.ano ||
      !this.novoPlano.tema ||
      !this.novoPlano.habilidade ||
      !this.novoPlano.objetivo.trim()
    ) {
      alert('Preencha todos os campos.');
      return;
    }

    this.planos.push({
      ...this.novoPlano,
      id: Date.now()
    });

    this.novoPlano = this.planoVazio();
    this.pagina = 'biblioteca';

    alert('Plano cadastrado com sucesso!');
  }

  excluirPlano(id: number): void {
    if (confirm('Deseja realmente excluir este plano?')) {
      this.planos = this.planos.filter(plano => plano.id !== id);
    }
  }
}