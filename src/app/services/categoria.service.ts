import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Categoria } from '../models/categoria';
import { SQLiteService } from './sqlite.service';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private _categories$ = new BehaviorSubject<Categoria[]>([]);
  categories$ = this._categories$.asObservable();

  constructor(private db: SQLiteService) {}

  async refresh(): Promise<void> {
    const res = await this.db.select<Categoria>(`SELECT * FROM categories ORDER BY name;`, []);
    this._categories$.next(res ?? []);
  }

  async add(name: string): Promise<void> {
    const clean = name.trim();
    if (!clean) return;
    await this.db.run(`INSERT OR IGNORE INTO categories(name) VALUES (?);`, [clean]);
    await this.refresh();
  }

  async delete(id: number): Promise<void> {
    await this.db.run(`DELETE FROM categories WHERE id=?;`, [id]);
    await this.refresh();
  }
}
