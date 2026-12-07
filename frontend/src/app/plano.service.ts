import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Plano {
  id: number;
  titulo: string;
  etapa: string;
  ano: string;
  tema: string;
  habilidades: {
    codigo: string;
    descricao: string;
  }[];
  objetivo: string;
}

@Injectable({
  providedIn: 'root'
})
export class PlanoService {
  private apiUrl = 'http://localhost:3000/api/planos';

  constructor(private http: HttpClient) {}

  listar(): Observable<Plano[]> {
    return this.http.get<Plano[]>(this.apiUrl);
  }

  cadastrar(plano: Omit<Plano, 'id'>): Observable<any> {
    return this.http.post<any>(this.apiUrl, plano);
  }

  excluir(id: number): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`);
  }
}