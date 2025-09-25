// src/app/app.ts
import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './components/header/header'; // Assurez-vous que Header est standalone
import { Footer } from './components/footer/footer'; // Assurez-vous que Footer est standalone

@Component({
  selector: 'app-root',
  standalone: true, // Très important !
  imports: [Header, RouterOutlet, Footer], // Importez Header, RouterOutlet, Footer
  templateUrl: './app.html', // Votre template racine avec <app-header><router-outlet></router-outlet><app-footer>
  styleUrl: './app.css'
})
export class AppComponent { // Renommé 'App' en 'AppComponent' pour la convention
  protected readonly title = signal('front');
}