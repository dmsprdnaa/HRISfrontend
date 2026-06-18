import { Component, OnInit } from '@angular/core';
import { LoadingController } from '@ionic/angular';
import { ActivatedRoute } from '@angular/router';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { ThemeService } from '../../services/theme.service';
import { SwalService } from '../../services/swal.service';
import Swal from 'sweetalert2';

export interface Subordinate {
  id: number;
  name: string;
  email: string;
  position: string | null;
  department: string | null;
}

export interface LeaveApproval {
  id: number;
  user_id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
  status: string;
  user?: Subordinate;
}

export interface OvertimeApproval {
  id: number;
  user_id: number;
  overtime_date: string;
  duration_hours: number;
  reason: string;
  status: string;
  user?: Subordinate;
}

@Component({
  selector: 'app-approvals',
  templateUrl: './approvals.page.html',
  styleUrls: ['./approvals.page.scss'],
  standalone: false,
})
export class ApprovalsPage implements OnInit {
  currentSegment: 'leaves' | 'overtimes' = 'leaves';
  lockedSegment: 'leaves' | 'overtimes' | null = null;
  pendingLeaves: LeaveApproval[] = [];
  pendingOvertimes: OvertimeApproval[] = [];
  isLoading = true;

  private apiUrl = environment.apiUrl;

  constructor(
    private loadingCtrl: LoadingController,
    private route: ActivatedRoute,
    public themeService: ThemeService,
    private swalService: SwalService
  ) {}

  ngOnInit() {
    this.syncSegmentFromQuery();
    this.loadData();
  }

  ionViewWillEnter() {
    this.syncSegmentFromQuery();
    this.loadData();
  }

  private syncSegmentFromQuery(): void {
    const querySegment = this.route.snapshot.queryParamMap.get('segment');
    if (querySegment === 'leaves' || querySegment === 'overtimes') {
      this.currentSegment = querySegment;
      this.lockedSegment = querySegment;
      return;
    }
    this.lockedSegment = null;
  }

  async loadData() {
    this.isLoading = true;
    try {
      await Promise.all([
        this.loadPendingLeaves(),
        this.loadPendingOvertimes()
      ]);
    } catch (error) {
      console.error('Failed to load approvals:', error);
      this.swalService.error('Error', 'Gagal memuat data persetujuan');
    } finally {
      this.isLoading = false;
    }
  }

  async loadPendingLeaves() {
    try {
      const response = await axios.get(`${this.apiUrl}/leaves/pending`);
      this.pendingLeaves = response.data.data || response.data || [];
    } catch (e) {
      console.error('Error loading pending leaves:', e);
      this.pendingLeaves = [];
    }
  }

  async loadPendingOvertimes() {
    try {
      const response = await axios.get(`${this.apiUrl}/overtimes/pending`);
      this.pendingOvertimes = response.data.data || response.data || [];
    } catch (e) {
      console.error('Error loading pending overtimes:', e);
      this.pendingOvertimes = [];
    }
  }

  async handleRefresh(event: any) {
    await this.loadData();
    event.target.complete();
  }

  // Leave Actions
  async handleLeaveApproval(leave: LeaveApproval, approve: boolean) {
    const actionText = approve ? 'menyetujui' : 'menolak';
    
    if (approve) {
      const confirmed = await this.swalService.confirm(
        'Konfirmasi',
        `Apakah Anda yakin ingin menyetujui pengajuan cuti dari ${leave.user?.name || 'Karyawan'}?`,
        'Setujui',
        'Batal'
      );
      if (confirmed) {
        this.processLeave(leave.id, true, '');
      }
    } else {
      // Rejection with input reason using a custom themed Swal input popup
      const isDark = this.themeService.isDark;
      const { value: reason } = await Swal.fire({
        title: 'Tolak Pengajuan Cuti',
        text: `Masukkan alasan penolakan pengajuan cuti dari ${leave.user?.name || 'Karyawan'}:`,
        input: 'text',
        inputPlaceholder: 'Alasan penolakan (wajib)',
        showCancelButton: true,
        confirmButtonText: 'Tolak',
        cancelButtonText: 'Batal',
        background: isDark ? '#1e293b' : '#ffffff',
        color: isDark ? '#f8fafc' : '#1e293b',
        confirmButtonColor: '#ef4444', // Red for reject/delete button
        cancelButtonColor: isDark ? '#64748b' : '#94a3b8',
        heightAuto: false,
        inputValidator: (value) => {
          if (!value || !value.trim()) {
            return 'Alasan penolakan wajib diisi!';
          }
          return null;
        }
      });

      if (reason) {
        this.processLeave(leave.id, false, reason);
      }
    }
  }

  private async processLeave(id: number, approve: boolean, reason: string) {
    const loading = await this.loadingCtrl.create({
      message: 'Memproses pengajuan...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const endpoint = approve ? `/leaves/${id}/approve` : `/leaves/${id}/reject`;
      const payload = approve ? {} : { rejection_reason: reason };

      const response = await axios.put(`${this.apiUrl}${endpoint}`, payload);
      if (response.data.success) {
        await this.swalService.success('Sukses', `Pengajuan cuti berhasil ${approve ? 'disetujui' : 'ditolak'}.`);
        await this.loadPendingLeaves();
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Gagal memproses pengajuan cuti.';
      await this.swalService.error('Error', msg);
    } finally {
      await loading.dismiss();
    }
  }

  // Overtime Actions
  async handleOvertimeApproval(overtime: OvertimeApproval, approve: boolean) {
    const actionText = approve ? 'menyetujui' : 'menolak';

    if (approve) {
      const confirmed = await this.swalService.confirm(
        'Konfirmasi',
        `Apakah Anda yakin ingin menyetujui pengajuan lembur dari ${overtime.user?.name || 'Karyawan'}?`,
        'Setujui',
        'Batal'
      );
      if (confirmed) {
        this.processOvertime(overtime.id, true, '');
      }
    } else {
      const isDark = this.themeService.isDark;
      const { value: reason } = await Swal.fire({
        title: 'Tolak Pengajuan Lembur',
        text: `Masukkan alasan penolakan pengajuan lembur dari ${overtime.user?.name || 'Karyawan'}:`,
        input: 'text',
        inputPlaceholder: 'Alasan penolakan (wajib)',
        showCancelButton: true,
        confirmButtonText: 'Tolak',
        cancelButtonText: 'Batal',
        background: isDark ? '#1e293b' : '#ffffff',
        color: isDark ? '#f8fafc' : '#1e293b',
        confirmButtonColor: '#ef4444',
        cancelButtonColor: isDark ? '#64748b' : '#94a3b8',
        heightAuto: false,
        inputValidator: (value) => {
          if (!value || !value.trim()) {
            return 'Alasan penolakan wajib diisi!';
          }
          return null;
        }
      });

      if (reason) {
        this.processOvertime(overtime.id, false, reason);
      }
    }
  }

  private async processOvertime(id: number, approve: boolean, reason: string) {
    const loading = await this.loadingCtrl.create({
      message: 'Memproses pengajuan...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const endpoint = approve ? `/overtimes/${id}/approve` : `/overtimes/${id}/reject`;
      const payload = approve ? {} : { rejection_reason: reason };

      const response = await axios.put(`${this.apiUrl}${endpoint}`, payload);
      if (response.data.success) {
        await this.swalService.success('Sukses', `Pengajuan lembur berhasil ${approve ? 'disetujui' : 'ditolak'}.`);
        await this.loadPendingOvertimes();
      }
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Gagal memproses pengajuan lembur.';
      await this.swalService.error('Error', msg);
    } finally {
      await loading.dismiss();
    }
  }

  formatDate(dateStr: string | undefined): string {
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

  getLeaveTypeLabel(type: string): string {
    switch (type?.toLowerCase()) {
      case 'sick': return 'Sakit';
      case 'annual': return 'Cuti Tahunan';
      case 'personal': return 'Keperluan Pribadi';
      default: return type || '-';
    }
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

