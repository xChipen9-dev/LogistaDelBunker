import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Item } from '../models/item';
import { SQLiteService } from './sqlite.service';

@Injectable({ providedIn: 'root' })
export class ItemService {
  private _items$ = new BehaviorSubject<Item[]>([]);
  items$ = this._items$.asObservable();

  constructor(private db: SQLiteService) {}

  async refresh(search: string = ''): Promise<void> {
    const s = search.trim();
    if (!s) {
      const res = await this.db.select<Item>(
        `
        SELECT items.*, categories.name AS category_name
        FROM items
        INNER JOIN categories ON items.category_id = categories.id
        ORDER BY categories.name, items.name;
        `,
        []
      );
      this._items$.next(res ?? []);
      return;
    }

    const like = `%${s}%`;
    const res = await this.db.select<Item>(
      `
      SELECT items.*, categories.name AS category_name
      FROM items
      INNER JOIN categories ON items.category_id = categories.id
      WHERE items.name LIKE ? OR categories.name LIKE ?
      ORDER BY categories.name, items.name;
      `,
      [like, like]
    );

    this._items$.next(res ?? []);
  }

  async add(name: string, quantity: number, category_id: number): Promise<void> {
    const clean = name.trim();
    if (!clean) return;

    const qty = Number(quantity ?? 0);

    await this.db.run(
      `
      INSERT INTO items(name, quantity, category_id)
      VALUES(?,?,?)
      ON CONFLICT(name, category_id)
      DO UPDATE SET quantity = quantity + excluded.quantity;
      `,
      [clean, qty, category_id]
    );
  }

  async update(item: Item): Promise<void> {
    await this.db.run(
      `UPDATE items SET name=?, quantity=?, category_id=? WHERE id=?;`,
      [item.name.trim(), item.quantity, item.category_id, item.id]
    );
  }

  async delete(id: number): Promise<void> {
    await this.db.run(`DELETE FROM items WHERE id=?;`, [id]);
  }

  async inc(id: number): Promise<void> {
    await this.db.run(`UPDATE items SET quantity = quantity + 1 WHERE id=?;`, [id]);
  }

  async dec(id: number): Promise<void> {
    await this.db.run(
      `UPDATE items SET quantity = CASE WHEN quantity>0 THEN quantity-1 ELSE 0 END WHERE id=?;`,
      [id]
    );
  }
}
