import { Component, OnInit } from '@angular/core';
import { LoadingController } from '@ionic/angular';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { SwalService } from '../../services/swal.service';

interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  address: string | null;
  join_date: string;
  position?: { name: string } | null;
  department?: { name: string } | null;
}

@Component({
  selector: 'app-app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: false,
})
export class ProfilePage implements OnInit {
  user: UserProfile | null = null;
  isLoading = true;
  isSavingProfile = false;
  isSavingPassword = false;

  profileForm = {
    name: '',
    phone: '',
    address: ''
  };

  passwordForm = {
    old_password: '',
    new_password: '',
    new_password_confirmation: ''
  };

  private apiUrl = environment.apiUrl;

  constructor(
    private authService: AuthService,
    private loadingCtrl: LoadingController,
    public themeService: ThemeService,
    private swalService: SwalService
  ) {}

  ngOnInit() {
    this.loadProfile();
  }

  async loadProfile() {
    this.isLoading = true;
    try {
      const response = await axios.get(`${this.apiUrl}/auth/profile`);
      if (response.data.success) {
        this.user = response.data.data.user;
        this.profileForm.name = this.user?.name || '';
        this.profileForm.phone = this.user?.phone || '';
        this.profileForm.address = this.user?.address || '';
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
      this.swalService.error('Error', 'Gagal memuat profil.');
    } finally {
      this.isLoading = false;
    }
  }

  async handleRefresh(event: any) {
    await this.loadProfile();
    event.target.complete();
  }

  isProfileFormValid(): boolean {
    return !!(this.profileForm.name.trim());
  }

  isPasswordFormValid(): boolean {
    return !!(
      this.passwordForm.old_password &&
      this.passwordForm.new_password &&
      this.passwordForm.new_password_confirmation &&
      this.passwordForm.new_password === this.passwordForm.new_password_confirmation
    );
  }

  async updateProfile() {
    if (!this.isProfileFormValid() || this.isSavingProfile) return;

    this.isSavingProfile = true;
    const loading = await this.loadingCtrl.create({
      message: 'Menyimpan profil...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const response = await axios.put(`${this.apiUrl}/auth/profile`, {
        name: this.profileForm.name.trim(),
        phone: this.profileForm.phone.trim(),
        address: this.profileForm.address.trim()
      });

      if (response.data.success) {
        this.user = response.data.data.user;
        // Update local storage user name too
        const localUser = this.authService.getUser();
        if (localUser) {
          localUser.name = response.data.data.user.name;
          localStorage.setItem('hris_user', JSON.stringify(localUser));
        }
        await this.swalService.success('Sukses', 'Profil berhasil diperbarui.');
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Gagal memperbarui profil.';
      await this.swalService.error('Error', msg);
    } finally {
      this.isSavingProfile = false;
      await loading.dismiss();
    }
  }

  async changePassword() {
    if (!this.isPasswordFormValid() || this.isSavingPassword) return;

    this.isSavingPassword = true;
    const loading = await this.loadingCtrl.create({
      message: 'Mengubah password...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const response = await axios.put(`${this.apiUrl}/auth/change-password`, {
        old_password: this.passwordForm.old_password,
        new_password: this.passwordForm.new_password,
        new_password_confirmation: this.passwordForm.new_password_confirmation
      });

      if (response.data.success) {
        await this.swalService.success('Sukses', 'Password berhasil diubah.');
        this.passwordForm = {
          old_password: '',
          new_password: '',
          new_password_confirmation: ''
        };
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Gagal mengubah password. Pastikan password lama benar.';
      await this.swalService.error('Error', msg);
    } finally {
      this.isSavingPassword = false;
      await loading.dismiss();
    }
  }

  formatDate(dateStr: string | undefined): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  }

  getRoleLabel(role: string | undefined): string {
    switch (role?.toLowerCase()) {
      case 'admin': return 'Super Admin';
      case 'manager': return 'Manager';
      case 'employee': return 'Karyawan';
      default: return role || '-';
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

