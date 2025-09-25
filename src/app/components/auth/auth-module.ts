import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthRoutingModule } from './auth-routing-module';
import { Login } from './login/login'; // Assurez-vous d'importer et de déclarer LoginComponent et Register ici
import { Register } from './register/register';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; // Ajoutez ceci si vos composants de login/register utilisent des formulaires

@NgModule({
  
  declarations: [
   // Ajouter les composants dans declarations
  ],
  imports: [
    CommonModule,
    AuthRoutingModule,
    FormsModule, // Ajoutez FormsModule
    ReactiveFormsModule // Ajoutez ReactiveFormsModule
  ]
})
export class AuthModule { }