import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router'; // Added import

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule], // Added RouterOutlet
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  // You can add component logic here later
  // For example, data fetching, state management, etc.
}