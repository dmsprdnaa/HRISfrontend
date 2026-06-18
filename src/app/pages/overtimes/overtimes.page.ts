import { Component, OnInit, ViewChild } from '@angular/core';
import { IonModal } from '@ionic/angular';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { ThemeService } from '../../services/theme.service';
import { SwalService } from '../../services/swal.service';

export interface Overtime {
  id: number;
  user_id: number;
  overtime_date: string;
  duration_hours: number;
  reason: string;
  status: string;
  approved_by: number | null;
  approved_at: string | null;
  rejection_reason: string | null;
}

interface OvertimeForm {
  overtime_date: string;
  duration_hours: number | null;
  reason: string;
}

@Component({
  selector: 'app-overtimes',
  templateUrl: './overtimes.page.html',
  styleUrls: ['./overtimes.page.scss'],
  standalone: false,
})
export class OvertimesPage implements OnInit {
  @ViewChild('overtimeModal') overtimeModal!: IonModal;

  overtimes: Overtime[] = [];
  isLoading = false;
  isSubmitting = false;
  isModalOpen = false;

  overtimeForm: OvertimeForm = {
    overtime_date: '',
    duration_hours: null,
    reason: ''
  };

  private apiUrl = environment.apiUrl;

  constructor(
    public themeService: ThemeService,
    private swalService: SwalService
  ) {}

  ngOnInit() {
    this.loadOvertimes();
  }

  async loadOvertimes() {
    this.isLoading = true;
    try {
      const response = await axios.get(`${this.apiUrl}/overtimes`);
      this.overtimes = response.data.data || response.data || [];
    } catch (error: any) {
      console.error('Failed to load overtimes:', error);
      this.overtimes = [];
    } finally {
      this.isLoading = false;
    }
  }

  async handleRefresh(event: any) {
    await this.loadOvertimes();
    event.target.complete();
  }

  openModal() {
    this.resetForm();
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
    this.resetForm();
  }

  resetForm() {
    this.overtimeForm = {
      overtime_date: '',
      duration_hours: null,
      reason: ''
    };
  }

  isFormValid(): boolean {
    return !!(
      this.overtimeForm.overtime_date &&
      this.overtimeForm.duration_hours &&
      this.overtimeForm.duration_hours > 0 &&
      this.overtimeForm.reason.trim()
    );
  }

  async submitOvertime() {
    if (!this.isFormValid() || this.isSubmitting) return;

    this.isSubmitting = true;
    try {
      const payload = {
        overtime_date: this.formatDateForApi(this.overtimeForm.overtime_date),
        duration_hours: this.overtimeForm.duration_hours,
        reason: this.overtimeForm.reason.trim()
      };

      await axios.post(`${this.apiUrl}/overtimes`, payload);
      await this.swalService.success('Sukses', 'Pengajuan lembur berhasil dikirim.');
      this.closeModal();
      await this.loadOvertimes();
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Gagal mengirim pengajuan lembur.';
      await this.swalService.error('Error', msg);
    } finally {
      this.isSubmitting = false;
    }
  }

  private formatDateForApi(dateStr: string): string {
    if (!dateStr) return '';
    return dateStr.substring(0, 10);
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'disetujui':
        return 'success';
      case 'pending':
      case 'menunggu':
        return 'warning';
      case 'rejected':
      case 'ditolak':
        return 'danger';
      default:
        return 'medium';
    }
  }

  getStatusLabel(status: string): string {
    switch (status?.toLowerCase()) {
      case 'approved': return 'Disetujui';
      case 'pending': return 'Menunggu';
      case 'rejected': return 'Ditolak';
      default: return status || '-';
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

