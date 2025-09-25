import { Routes } from '@angular/router';
import { LayoutGuard } from './core/guards/layout-guard';
import { Home } from './components/home/home'; // Added import
import { ListeArticle } from './components/articles/liste-article/liste-article'; // Added import
import { MyArticle } from './components/articles/my-article/my-article'; // Added import
import { ViewArticle } from './components/articles/view-article/view-article'; // Added import

export const routes: Routes = [
    { path: '', redirectTo: 'auth', pathMatch: 'full' },
    {
        path: 'auth',
        loadChildren: () => import('./components/auth/auth-module').then(m => m.AuthModule),
    },
    // Added home route
    { 
        path: 'home', 
        component: Home 
    },
       { 
        path: 'articles', 
        component: ListeArticle 
    },
           { 
        path: 'my-articles', 
        component: MyArticle 
    },
 { 
        path: 'details-article/:id', 
        component: ViewArticle 
    },

    // { 
    //     path: 'new-article', 
    //     component:  CreateArticle
    // },
    { path: '**', redirectTo: 'auth' }
];