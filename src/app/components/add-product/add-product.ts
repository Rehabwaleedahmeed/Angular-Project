import { Component, inject, signal } from '@angular/core';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-product',
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './add-product.html',
  styleUrl: './add-product.css',
})
export class AddProduct {
  private productService = inject(ProductService);
  private router = inject(Router);

  product: Product = {
    name: '',
    price: 0,
    image: '',
    category: ''
  };

  isSaving = signal<boolean>(false);
  errorMessage = signal<string>('');

  addProduct() {
    this.isSaving.set(true);
    this.errorMessage.set('');

    this.productService.addProduct(this.product).subscribe({
      next: () => {
        this.router.navigate(['/products']);
      },
      error: (err) => {
        console.error('Failed to add product', err);
        this.errorMessage.set('Failed to save product. Please verify the details and try again.');
        this.isSaving.set(false);
      }
    });
  }
}
