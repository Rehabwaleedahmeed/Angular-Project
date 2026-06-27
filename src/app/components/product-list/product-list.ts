import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Product } from '../../models/product.model';
import { ProductService } from '../../services/product';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-product-list',
  imports: [RouterLink, FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css',
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);

  products = signal<Product[]>([]);
  searchTerm = signal<string>('');
  selectedCategory = signal<string>('');
  sortBy = signal<string>('name-asc');
  isLoading = signal<boolean>(true);
  errorMsg = signal<string>('');

  categories = computed(() => {
    const allCategories = this.products().map(p => p.category);
    return Array.from(new Set(allCategories)).filter(Boolean);
  });

  filteredProducts = computed(() => {
    let list = [...this.products()];
    const search = this.searchTerm().trim().toLowerCase();
    const category = this.selectedCategory();
    const sort = this.sortBy();

    if (search) {
      list = list.filter(
        p =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search)
      );
    }

  
    if (category) {
      list = list.filter(p => p.category === category);
    }

    // 3. Sort
    if (sort === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === 'name-asc') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === 'name-desc') {
      list.sort((a, b) => b.name.localeCompare(a.name));
    }

    return list;
  });

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.isLoading.set(true);
    this.errorMsg.set('');
    this.productService.getProducts().subscribe({
      next: (res) => {
        this.products.set(res);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load products', err);
        this.errorMsg.set('Could not load products. Please try again later.');
        this.isLoading.set(false);
      }
    });
  }
}
