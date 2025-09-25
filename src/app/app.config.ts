import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app'; // Assurez-vous que c'est le bon chemin vers votre composant racine 'App'
import { provideRouter } from '@angular/router';
import { routes } from './app.routes'; // Votre fichier de routes principal
import { provideHttpClient, withInterceptorsFromDi, HTTP_INTERCEPTORS } from '@angular/common/http';
import { AuthInterceptor } from '../app/core/interceptors/auth-interceptor'; // Ajustez le chemin si nécessaire
import { importProvidersFrom } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

bootstrapApplication(AppComponent, { // Utilisez 'AppComponent' qui est votre classe 'App' renommée pour la clarté
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptorsFromDi()), // Pour que HTTP_INTERCEPTORS fonctionne
    importProvidersFrom(FormsModule, ReactiveFormsModule), // Importez les modules de formulaires
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    }
  ]
}).catch(err => console.error(err));