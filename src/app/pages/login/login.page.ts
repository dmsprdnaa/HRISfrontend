import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { AuthService } from '../../services/auth.service';
import { SwalService } from '../../services/swal.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false,
})
export class LoginPage implements OnInit {
  email = '';
  password = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private swalService: SwalService
  ) { }

  ngOnInit() {
    // If already logged in, redirect to home
    if (this.authService.isLoggedIn()) {
      this.router.navigateByUrl('/home', { replaceUrl: true });
    }
  }

  async doLogin() {
    if (!this.email || !this.password) {
      this.swalService.error('Error', 'Silakan masukkan email dan password Anda.');
      return;
    }

    this.isLoading = true;
    
    const result = await this.authService.login(this.email, this.password);
    
    this.isLoading = false;

    if (result.success) {
      this.router.navigateByUrl('/home', { replaceUrl: true });
    } else {
      this.swalService.error('Login Gagal', result.message || 'Terjadi kesalahan.');
    }
  }
}

