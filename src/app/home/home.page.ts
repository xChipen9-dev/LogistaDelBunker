import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { ItemService } from '../services/item.service';
import { ItemFormModalComponent } from '../item-form-modal/item-form-modal.component';
import { Router } from '@angular/router';
import { Item } from '../models/item';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
})
export class HomePage implements OnInit {
  search = '';
  items$ = this.itemsService.items$;

  constructor(
    private itemsService: ItemService,
    private modalCtrl: ModalController,
    private router: Router
  ) {}

  async ngOnInit() {
    await this.itemsService.refresh();
  }

  async onSearch() {
    await this.itemsService.refresh(this.search);
  }

  isLow(qty: number) {
    return qty < 5;
  }

  async inc(id: number) {
    await this.itemsService.inc(id);
    await this.itemsService.refresh(this.search);
  }

  async dec(id: number) {
    await this.itemsService.dec(id);
    await this.itemsService.refresh(this.search);
  }

  async remove(id: number) {
    await this.itemsService.delete(id);
    await this.itemsService.refresh(this.search);
  }

  goCategories() {
    this.router.navigateByUrl('/categories');
  }

  async openCreate() {
    const modal = await this.modalCtrl.create({
      component: ItemFormModalComponent,
      cssClass: 'stockup-modal',              
      componentProps: { mode: 'create' }
    });

    await modal.present();
    const { data } = await modal.onWillDismiss();
    if (data?.refresh) await this.itemsService.refresh(this.search);
  }

  async openEdit(item: Item) {
    const modal = await this.modalCtrl.create({
      component: ItemFormModalComponent,
      cssClass: 'stockup-modal',               
      componentProps: { mode: 'edit', item }
    });

    await modal.present();
    const { data } = await modal.onWillDismiss();
    if (data?.refresh) await this.itemsService.refresh(this.search);
  }
}
