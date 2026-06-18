import { APP_INITIALIZER, CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';  
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';

import { SQLiteService } from './services/sqlite.service';
import { FormsModule } from '@angular/forms';
import { ItemFormModalComponent } from './item-form-modal/item-form-modal.component';

export function startApp(sqlite: SQLiteService) {
  return () => sqlite.initializeBunkerFull();
}

@NgModule({
  declarations: [AppComponent, ItemFormModalComponent],
  imports: [
    BrowserModule,
    CommonModule,          
    FormsModule,
    IonicModule.forRoot(),
    AppRoutingModule
  ],
  providers: [
    SQLiteService,
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    {
      provide: APP_INITIALIZER,
      useFactory: startApp,
      deps: [SQLiteService],
      multi: true
    }
  ],
  bootstrap: [AppComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class AppModule { }
