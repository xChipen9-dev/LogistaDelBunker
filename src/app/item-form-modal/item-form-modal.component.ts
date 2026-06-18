import { Component, Input, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { Item } from '../models/item';
import { CategoryService } from '../services/categoria.service';
import { ItemService } from '../services/item.service';

@Component({
  selector: 'app-item-form-modal',
  templateUrl: './item-form-modal.component.html',
  styleUrls: ['./item-form-modal.component.scss'],
})
export class ItemFormModalComponent implements OnInit {
  @Input() mode: 'create' | 'edit' = 'create';
  @Input() item?: Item;

  name = '';
  quantity = 0;
  category_id: number | null = null;

  categories$ = this.categoryService.categories$;

  constructor(
    private modalCtrl: ModalController,
    private categoryService: CategoryService,
    private itemService: ItemService
  ) {}

  async ngOnInit() {
    await this.categoryService.refresh();

    if (this.mode === 'edit' && this.item) {
      this.name = this.item.name;
      this.quantity = this.item.quantity;
      this.category_id = this.item.category_id;
    }
  }

  close(refresh = false) {
    this.modalCtrl.dismiss({ refresh });
  }

  async save() {
    if (!this.name.trim() || !this.category_id) return;

    if (this.mode === 'create') {
      await this.itemService.add(this.name, this.quantity, this.category_id);
    } else if (this.item) {
      await this.itemService.update({
        ...this.item,
        name: this.name,
        quantity: this.quantity,
        category_id: this.category_id
      });
    }

    this.close(true);
  }
}
