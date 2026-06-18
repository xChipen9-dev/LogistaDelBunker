import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import {
  CapacitorSQLite,
  SQLiteConnection,
  SQLiteDBConnection,
  CapacitorSQLitePlugin,
  capSQLiteUpgradeOptions
} from '@capacitor-community/sqlite';

@Injectable()
export class SQLiteService {
  sqliteConnection!: SQLiteConnection;
  isService: boolean = false;
  platform!: string;
  sqlitePlugin!: CapacitorSQLitePlugin;
  native: boolean = false;

  private bunkerDb!: SQLiteDBConnection;
  readonly BUNKER_DB_NAME = 'bunker_db';
  readonly BUNKER_DB_VERSION = 2;


  constructor() {}

  async initializePlugin(): Promise<boolean> {
    this.platform = Capacitor.getPlatform();
    if (this.platform === 'ios' || this.platform === 'android') this.native = true;
    this.sqlitePlugin = CapacitorSQLite;
    this.sqliteConnection = new SQLiteConnection(this.sqlitePlugin);
    this.isService = true;
    return true;
  }

  async initWebStore(): Promise<void> {
    try {
      await this.sqliteConnection.initWebStore();
    } catch (err: any) {
      return Promise.reject(`initWebStore: ${err.message || err}`);
    }
  }

  async openDatabase(
    dbName: string,
    encrypted: boolean,
    mode: string,
    version: number,
    readonly: boolean
  ): Promise<SQLiteDBConnection> {
    let db: SQLiteDBConnection;
    const retCC = (await this.sqliteConnection.checkConnectionsConsistency()).result;
    const isConn = (await this.sqliteConnection.isConnection(dbName, readonly)).result;

    if (retCC && isConn) {
      db = await this.sqliteConnection.retrieveConnection(dbName, readonly);
    } else {
      db = await this.sqliteConnection.createConnection(dbName, encrypted, mode, version, readonly);
    }

    await db.open();
    return db;
  }

  async addUpgradeStatement(options: capSQLiteUpgradeOptions): Promise<void> {
    await this.sqlitePlugin.addUpgradeStatement(options);
  }

  async initializeBunkerFull(): Promise<void> {

    await this.initializePlugin();

    if (this.platform === 'web') {
      await this.initWebStore();
    }

    this.bunkerDb = await this.openDatabase(
      this.BUNKER_DB_NAME,
      false,
      'no-encryption',
      this.BUNKER_DB_VERSION,
      false
    );

    await this.bunkerDb.execute(`PRAGMA foreign_keys = ON;`);

    await this.bunkerDb.execute(`
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE
      );
    `);

    await this.bunkerDb.execute(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        quantity INTEGER DEFAULT 0,
        category_id INTEGER NOT NULL,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
      );
    `);

    await this.bunkerDb.execute(`
      INSERT OR IGNORE INTO categories (name) VALUES
        ('Alimentación'),
        ('Medicinas'),
        ('Herramientas'),
        ('Defensa'),
        ('Energía');
    `);

    await this.bunkerDb.execute(`
      DELETE FROM items
      WHERE id NOT IN (
        SELECT MIN(id)
        FROM items
        GROUP BY name, category_id
      );
    `);

    await this.bunkerDb.execute(`
      CREATE UNIQUE INDEX IF NOT EXISTS idx_items_unique
      ON items(name, category_id);
    `);

    const check = await this.bunkerDb.query(`SELECT COUNT(*) as c FROM items;`);
    const count = Number((check.values?.[0] as any)?.c ?? 0);

    if (count === 0) {
      await this.bunkerDb.execute(`
        INSERT INTO items (name, quantity, category_id) VALUES
          ('Raciones Comida', 2, (SELECT id FROM categories WHERE name='Alimentación')),
          ('Agua', 3, (SELECT id FROM categories WHERE name='Alimentación')),
          ('Arroz', 4, (SELECT id FROM categories WHERE name='Alimentación')),

          ('Antibióticos', 6, (SELECT id FROM categories WHERE name='Medicinas')),
          ('Vendas', 10, (SELECT id FROM categories WHERE name='Medicinas')),
          ('Analgésicos', 4, (SELECT id FROM categories WHERE name='Medicinas')),

          ('Navaja', 3, (SELECT id FROM categories WHERE name='Herramientas')),
          ('Cinta americana', 3, (SELECT id FROM categories WHERE name='Herramientas')),
          ('Pilas', 2, (SELECT id FROM categories WHERE name='Herramientas')),

          ('Linterna', 1, (SELECT id FROM categories WHERE name='Defensa')),
          ('Guantes anticorte', 2, (SELECT id FROM categories WHERE name='Defensa')),
          ('Machete', 1, (SELECT id FROM categories WHERE name='Defensa')),

          ('Dínamo', 2, (SELECT id FROM categories WHERE name='Energía')),
          ('Panel solar portátil', 1, (SELECT id FROM categories WHERE name='Energía')),
          ('Gasolina', 1, (SELECT id FROM categories WHERE name='Energía'));
      `);
    }

    if (this.platform === 'web') {
      await this.sqliteConnection.saveToStore(this.BUNKER_DB_NAME);
    }
  }

  async run(sql: string, params: any[] = []): Promise<void> {
    if (!this.bunkerDb) throw new Error('Bunker DB not initialized');

    await this.bunkerDb.run(sql, params);

    if (this.platform === 'web') {
      await this.sqliteConnection.saveToStore(this.BUNKER_DB_NAME);
    }
  }

  async select<T>(sql: string, params: any[] = []): Promise<T[]> {
    if (!this.bunkerDb) throw new Error('Bunker DB not initialized');
    const res = await this.bunkerDb.query(sql, params);
    return (res.values ?? []) as T[];
  }
}
