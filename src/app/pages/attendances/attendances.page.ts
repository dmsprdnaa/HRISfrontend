import { Component, OnInit } from '@angular/core';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { ThemeService } from '../../services/theme.service';
import { SwalService } from '../../services/swal.service';
import { AuthService } from '../../services/auth.service';

export interface Attendance {
  id: number;
  user_id: number;
  user?: {
    id: number;
    name: string;
    email?: string;
  } | null;
  date: string;
  check_in_time: string | null;
  check_in_latitude: number | null;
  check_in_longitude: number | null;
  check_out_time: string | null;
  check_out_latitude: number | null;
  check_out_longitude: number | null;
  status: string;
  notes: string | null;
}

interface TeamAttendanceUser {
  id: number;
  name: string;
  email: string;
  position?: { name?: string } | null;
  today_attendance?: Attendance | null;
}

interface MonthOption {
  label: string;
  value: string;
}

@Component({
  selector: 'app-attendances',
  templateUrl: './attendances.page.html',
  styleUrls: ['./attendances.page.scss'],
  standalone: false,
})
export class AttendancesPage implements OnInit {
  userRole: string = '';
  attendances: Attendance[] = [];
  teamTodayAttendances: TeamAttendanceUser[] = [];
  isLoading = false;
  selectedMonth = '';
  monthOptions: MonthOption[] = [];

  private apiUrl = environment.apiUrl;

  constructor(
    public themeService: ThemeService,
    private swalService: SwalService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.userRole = user?.role || '';

    this.generateMonthOptions();
    const now = new Date();
    this.selectedMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    this.loadAttendances();
  }

  generateMonthOptions() {
    const months: MonthOption[] = [];
    const now = new Date();
    const monthNames = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      months.push({ label, value });
    }

    this.monthOptions = months;
  }

  async loadAttendances() {
    this.isLoading = true;
    try {
      if (this.userRole === 'manager') {
        const [year, month] = this.selectedMonth.split('-').map(Number);
        const [todayRes, historyRes] = await Promise.all([
          axios.get(`${this.apiUrl}/attendances/team`),
          axios.get(`${this.apiUrl}/attendances/team-history`, {
            params: { month, year }
          })
        ]);

        this.teamTodayAttendances = todayRes.data.data || [];
        this.attendances = historyRes.data.data || historyRes.data || [];
      } else {
        const response = await axios.get(`${this.apiUrl}/attendances`, {
          params: { month: this.selectedMonth }
        });
        this.attendances = response.data.data || response.data || [];
        this.teamTodayAttendances = [];
      }
    } catch (error: any) {
      console.error('Failed to load attendances:', error);
      this.swalService.error('Error', this.userRole === 'manager' ? 'Gagal memuat data absensi tim' : 'Gagal memuat riwayat kehadiran');
      this.attendances = [];
      this.teamTodayAttendances = [];
    } finally {
      this.isLoading = false;
    }
  }

  onMonthChange() {
    this.loadAttendances();
  }

  async handleRefresh(event: any) {
    await this.loadAttendances();
    event.target.complete();
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
      'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
    ];
    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  }

  formatTime(timeStr: string | null): string {
    if (!timeStr) return '--:--';
    // Handle both "HH:mm:ss" and full datetime formats
    if (timeStr.includes('T') || timeStr.includes(' ')) {
      const date = new Date(timeStr);
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
    return timeStr.substring(0, 5);
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'present':
      case 'hadir':
        return 'success';
      case 'late':
      case 'terlambat':
        return 'warning';
      case 'absent':
      case 'tidak hadir':
      case 'alpha':
        return 'danger';
      case 'leave':
      case 'cuti':
      case 'izin':
        return 'tertiary';
      default:
        return 'medium';
    }
  }

  getStatusLabel(status: string): string {
    switch (status?.toLowerCase()) {
      case 'present': return 'Hadir';
      case 'late': return 'Terlambat';
      case 'absent': return 'Tidak Hadir';
      case 'alpha': return 'Alpha';
      case 'leave': return 'Cuti';
      default: return status || '-';
    }
  }

  getTeamMemberStatus(member: TeamAttendanceUser): string {
    const status = member.today_attendance?.status;
    if (!status) return 'Belum Absen';
    return this.getStatusLabel(status);
  }

  getTeamMemberStatusColor(member: TeamAttendanceUser): string {
    const status = member.today_attendance?.status;
    if (!status) return 'medium';
    return this.getStatusColor(status);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}

