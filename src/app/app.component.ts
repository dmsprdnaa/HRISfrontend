import { Component, OnInit } from '@angular/core';
import { ThemeService } from './services/theme.service';
import { Platform } from '@ionic/angular';
import { App } from '@capacitor/app';
import { Location } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  showSplash: boolean = true;

  constructor(
    public themeService: ThemeService,
    private platform: Platform,
    private location: Location
  ) {
    this.initializeApp();
  }

  initializeApp() {
    this.platform.ready().then(() => {
      // Handle physical back button on Android
      this.platform.backButton.subscribeWithPriority(10, (processNextHandler) => {
        const path = this.location.path();
        // Cek apakah user sedang berada di halaman root (seperti login, home, atau dashboard)
        if (path === '/login' || path === '/dashboard' || path === '/home' || path === '') {
          this.confirmExitApp();
        } else {
          // Jika tidak di root, biarkan Ionic melakukan aksi back normal ke halaman sebelumnya
          processNextHandler();
        }
      });
    });
  }

  confirmExitApp() {
    Swal.fire({
      title: 'Tutup Aplikasi?',
      text: 'Apakah Anda yakin ingin keluar dari aplikasi?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal',
      heightAuto: false // mencegah SweetAlert mengubah layout Ionic
    }).then((result) => {
      if (result.isConfirmed) {
        App.exitApp();
      }
    });
  }

  ngOnInit() {
    this.themeService.initializeTheme();
    
    // Defer hiding the splash screen for a smooth 2-second initial loading feel
    setTimeout(() => {
      this.showSplash = false;
    }, 2000);
  }
}
