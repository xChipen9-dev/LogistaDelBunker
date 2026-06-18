import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../services/categoria.service'; 
import { Observable } from 'rxjs';
import { Categoria } from '../models/categoria';

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss'],
})
export class CategoriesPage implements OnInit {

  newName = '';
  categories$!: Observable<Categoria[]>;

  constructor(private categoryService: CategoryService) {}

  async ngOnInit() {
    this.categories$ = this.categoryService.categories$;
    await this.categoryService.refresh();
  }

  async addCategory() {
    const name = this.newName.trim();
    if (!name) return;

    await this.categoryService.add(name);
    this.newName = '';
  }

  async remove(id: number) {
    await this.categoryService.delete(id);
  }
}
