import { Component, OnInit, inject, signal } from '@angular/core';
import { Product } from '../../models/product.model';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-details',
  imports: [RouterLink, CommonModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private productService = inject(ProductService);
  private router = inject(Router);

  product = signal<Product | null>(null);
  isLoading = signal<boolean>(true);
  errorMsg = signal<string>('');
  isDeleting = signal<boolean>(false);

  ngOnInit() {
    this.loadProduct();
  }

  loadProduct() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.errorMsg.set('No product ID provided.');
      this.isLoading.set(false);
      return;
    }

    this.isLoading.set(true);
    this.errorMsg.set('');
    
    this.productService.getProduct(id).subscribe({
      next: (res) => {
        this.product.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load product details', err);
        this.errorMsg.set('Failed to load product. It may have been deleted.');
        this.isLoading.set(false);
      }
    });
  }

  deleteProduct() {
    const prod = this.product();
    if (!prod || !prod.id) return;

    if (confirm(`Are you sure you want to delete "${prod.name}"?`)) {
      this.isDeleting.set(true);
      this.productService.deleteProduct(prod.id).subscribe({
        next: () => {
          this.router.navigate(['/products']);
        },
        error: (err) => {
          console.error('Failed to delete product', err);
          alert('Failed to delete product. Please try again.');
          this.isDeleting.set(false);
        }
      });
    }
  }
}
