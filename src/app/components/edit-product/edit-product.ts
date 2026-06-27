import { Component, OnInit, inject, signal } from '@angular/core';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-edit-product',
  imports: [FormsModule, RouterLink, CommonModule],
  templateUrl: './edit-product.html',
  styleUrl: './edit-product.css',
})
export class EditProduct implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private router = inject(Router);

  product: Product = {
    name: '',
    price: 0,
    image: '',
    category: ''
  };

  isLoading = signal<boolean>(true);
  isSaving = signal<boolean>(false);
  errorMessage = signal<string>('');

  ngOnInit() {
    this.loadProduct();
  }

  loadProduct() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMessage.set('No product ID provided.');
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    this.productService.getProduct(id).subscribe({
      next: (res) => {
        this.product = res;
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load product details for editing', err);
        this.errorMessage.set('Failed to load product details.');
        this.isLoading.set(false);
      }
    });
  }

  updateProduct() {
    if (!this.product.id) return;

    this.isSaving.set(true);
    this.errorMessage.set('');

    this.productService.updateProduct(this.product.id, this.product).subscribe({
      next: () => {
        this.router.navigate(['/products', this.product.id]);
      },
      error: (err) => {
        console.error('Failed to update product', err);
        this.errorMessage.set('Failed to update product. Please verify the details.');
        this.isSaving.set(false);
      }
    });
  }

  deleteProduct() {
    if (!this.product.id) return;

    if (confirm(`Are you sure you want to delete "${this.product.name}"?`)) {
      this.isSaving.set(true);
      this.productService.deleteProduct(this.product.id).subscribe({
        next: () => {
          this.router.navigate(['/products']);
        },
        error: (err) => {
          console.error('Failed to delete product', err);
          this.errorMessage.set('Failed to delete product. Please try again.');
          this.isSaving.set(false);
        }
      });
    }
  }
}
