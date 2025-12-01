import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ApiService } from './services/api.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  // Título que ya tenías
  protected readonly title = signal('trueque-app');

  // Nuevo: mensaje que viene del backend
  pingMessage = signal('Conectando con el backend...');

  // Inyectamos el servicio que llama a /ping
  private api = inject(ApiService);

  // Se ejecuta cuando se carga el componente
  ngOnInit() {
    this.api.ping().subscribe({
      next: (msg) => {
        // msg es el texto que devuelve Nest: "pong from Nest"
        this.pingMessage.set(msg);
      },
      error: (err) => {
        console.error('Error llamando /ping', err);
        this.pingMessage.set('Error conectando al backend');
      }
    });
  }
}
