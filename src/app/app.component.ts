import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, RouterOutlet } from '@angular/router';
import { Router, NavigationEnd } from '@angular/router';
import { SidebarContainerComponent } from './sidebar/sidebar-container/sidebar-container.component';
import { NavbarComponent } from './navbar/navbar.component';


@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, FormsModule, CommonModule, RouterModule,SidebarContainerComponent,NavbarComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'] 
  
})
export class AppComponent {
  showSidebar = false;
    showNavbar = false;
  constructor(private router: Router) {
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
                const path = event.urlAfterRedirects.split('?')[0];

        const routesWithSidebar = [
          '/file-upload',
          '/edit-field',
          '/save-destination',
          '/summary',
          '/user-management'
        ];

        const routesWithNavbar = [
          '/file-upload',
          '/edit-field',
          '/save-destination',
          '/summary',
          '/user-management'
        ];

        this.showNavbar = routesWithNavbar.includes(path);
        this.showSidebar = routesWithSidebar.includes(path);
      }
    });
  }
}
