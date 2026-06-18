import { Component, OnInit, ViewChild } from '@angular/core';
import { IonModal } from '@ionic/angular';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { ThemeService } from '../../services/theme.service';
import { SwalService } from '../../services/swal.service';

export interface Leave {
  id: number;
  user_id: number;
  start_date: string;
  end_date: string;
  type: string;
  reason: string;
  status: string;
  approved_by: number | null;
  approved_at: string | null;
  rejection_reason: string | null;
}

interface LeaveForm {
  start_date: string;
  end_date: string;
  type: string;
  reason: string;
}

@Component({
  selector: 'app-leaves',
  templateUrl: './leaves.page.html',
  styleUrls: ['./leaves.page.scss'],
  standalone: false,
})
export class LeavesPage implements OnInit {
  @ViewChild('leaveModal') leaveModal!: IonModal;

  leaves: Leave[] = [];
  isLoading = false;
  isSubmitting = false;
  isModalOpen = false;

  selectedFile: File | null = null;
  selectedFilePreview: string | null = null;

  leaveForm: LeaveForm = {
    start_date: '',
    end_date: '',
    type: '',
    reason: ''
  };

  leaveTypes = [
    { value: 'sick', label: 'Sakit' },
    { value: 'annual', label: 'Cuti Tahunan' },
    { value: 'personal', label: 'Keperluan Pribadi' }
  ];

  private apiUrl = environment.apiUrl;

  constructor(
    public themeService: ThemeService,
    private swalService: SwalService
  ) {}

  ngOnInit() {
    this.loadLeaves();
  }

  async loadLeaves() {
    this.isLoading = true;
    try {
      const response = await axios.get(`${this.apiUrl}/leaves`);
      this.leaves = response.data.data || response.data || [];
    } catch (error: any) {
      console.error('Failed to load leaves:', error);
      this.leaves = [];
    } finally {
      this.isLoading = false;
    }
  }

  async handleRefresh(event: any) {
    await this.loadLeaves();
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
    this.leaveForm = {
      start_date: '',
      end_date: '',
      type: '',
      reason: ''
    };
    this.removeSelectedFile();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.selectedFilePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeSelectedFile() {
    this.selectedFile = null;
    this.selectedFilePreview = null;
    const fileInput = document.getElementById('photoFile') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  }

  isFormValid(): boolean {
    return !!(
      this.leaveForm.start_date &&
      this.leaveForm.end_date &&
      this.leaveForm.type &&
      this.leaveForm.reason.trim()
    );
  }

  async submitLeave() {
    // Crucial warning if user has not uploaded photo proof!
    if (!this.selectedFile) {
      await this.swalService.warning('Peringatan', 'Anda wajib melampirkan bukti foto untuk mengajukan cuti!');
      return;
    }

    if (!this.isFormValid() || this.isSubmitting) return;

    this.isSubmitting = true;
    try {
      // Send as multipart FormData
      const formData = new FormData();
      formData.append('start_date', this.formatDateForApi(this.leaveForm.start_date));
      formData.append('end_date', this.formatDateForApi(this.leaveForm.end_date));
      formData.append('leave_type', this.leaveForm.type);
      formData.append('reason', this.leaveForm.reason.trim());
      formData.append('attachment', this.selectedFile);

      await axios.post(`${this.apiUrl}/leaves`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      await this.swalService.success('Sukses', 'Pengajuan cuti berhasil dikirim.');
      this.closeModal();
      await this.loadLeaves();
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Gagal mengirim pengajuan cuti.';
      await this.swalService.error('Error', msg);
    } finally {
      this.isSubmitting = false;
    }
  }

  private formatDateForApi(dateStr: string): string {
    if (!dateStr) return '';
    // ion-datetime may return ISO format — extract YYYY-MM-DD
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

  formatDateRange(start: string, end: string): string {
    return `${this.formatDate(start)} — ${this.formatDate(end)}`;
  }

  getDayCount(start: string, end: string): number {
    if (!start || !end) return 0;
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.abs(e.getTime() - s.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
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

  getTypeLabel(type: string): string {
    const found = this.leaveTypes.find(t => t.value === type?.toLowerCase());
    return found ? found.label : type || '-';
  }

  getTypeIcon(type: string): string {
    switch (type?.toLowerCase()) {
      case 'sick': return 'medkit-outline';
      case 'annual': return 'sunny-outline';
      case 'personal': return 'person-outline';
      default: return 'document-outline';
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

