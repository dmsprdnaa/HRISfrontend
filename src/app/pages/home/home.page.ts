import { Component, OnInit, OnDestroy, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { LoadingController } from '@ionic/angular';
import { ApiService, DashboardData, TodayAttendance } from '../../services/api.service';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { SwalService } from '../../services/swal.service';
import { Geolocation } from '@capacitor/geolocation';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: false,
})
export class HomePage implements OnInit, OnDestroy {
  userName: string = '';
  userRole: string = '';
  currentDate: string = '';
  currentTime: string = '';
  currentDay: string = '';

  todayAttendance: TodayAttendance | null = null;
  isCheckedIn: boolean = false;
  isCheckedOut: boolean = false;

  totalHadir: number = 0;
  totalCuti: number = 0;
  totalLembur: number = 0;

  // Manager dashboard fields
  subordinatesCount: number = 0;
  pendingLeavesCount: number = 0;
  pendingOvertimesCount: number = 0;
  presentTodayCount: number = 0;
  teamAttendanceRate: number = 0;

  isLoading: boolean = true;

  private clockInterval: ReturnType<typeof setInterval> | null = null;

  private readonly dayNames: string[] = [
    'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'
  ];

  private readonly monthNames: string[] = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router,
    private loadingCtrl: LoadingController,
    private ngZone: NgZone,
    public themeService: ThemeService,
    private swalService: SwalService
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.startClock();
    this.loadDashboard();
  }

  ngOnDestroy(): void {
    this.stopClock();
  }

  ionViewWillEnter(): void {
    this.loadDashboard();
  }

  private loadUserData(): void {
    const user = this.authService.getUser();
    if (user) {
      this.userName = user.name;
      this.userRole = user.role;
    }
  }

  private startClock(): void {
    this.updateClock();
    this.clockInterval = setInterval(() => {
      this.ngZone.run(() => this.updateClock());
    }, 1000);
  }

  private stopClock(): void {
    if (this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }
  }

  private updateClock(): void {
    const now = new Date();
    this.currentDay = this.dayNames[now.getDay()];
    this.currentDate = `${now.getDate()} ${this.monthNames[now.getMonth()]} ${now.getFullYear()}`;
    this.currentTime = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });
  }

  async loadDashboard(): Promise<void> {
    this.isLoading = true;
    try {
      const response = await this.apiService.getDashboard();
      if (response.success) {
        const data: any = response.data;

        this.todayAttendance = data.today_attendance || data.attendance_today || null;
        this.isCheckedIn = !!this.todayAttendance?.check_in_time;
        this.isCheckedOut = !!this.todayAttendance?.check_out_time;

        this.totalHadir = data.stats?.total_hadir || 0;
        this.totalCuti = data.stats?.total_cuti || 0;
        this.totalLembur = data.stats?.total_lembur || 0;

        if (data.user) {
          this.userName = data.user.name;
          this.userRole = data.user.role;
        }

        // Map manager specific dashboard data.
        if (this.userRole === 'manager') {
          this.subordinatesCount = data.subordinates_count || 0;
          this.pendingLeavesCount = data.pending_leaves_count || 0;
          this.pendingOvertimesCount = data.pending_overtimes_count || 0;
          this.presentTodayCount = data.present_today_count || 0;
          this.teamAttendanceRate = data.team_attendance_rate || 0;
        }
      }
    } catch (error: any) {
      console.error('Dashboard load error:', error);
      this.swalService.error('Error', 'Gagal memuat data dashboard');
    } finally {
      this.isLoading = false;
    }
  }

  get attendanceButtonLabel(): string {
    if (!this.isCheckedIn) {
      return 'Check In';
    }
    if (this.isCheckedIn && !this.isCheckedOut) {
      return 'Check Out';
    }
    return 'Selesai';
  }

  get attendanceButtonIcon(): string {
    if (!this.isCheckedIn) {
      return 'log-in-outline';
    }
    if (this.isCheckedIn && !this.isCheckedOut) {
      return 'log-out-outline';
    }
    return 'checkmark-circle-outline';
  }

  get attendanceStatus(): string {
    if (!this.isCheckedIn) {
      return 'Belum Check In';
    }
    if (this.isCheckedIn && !this.isCheckedOut) {
      return 'Sedang Bekerja';
    }
    return 'Sudah Check Out';
  }

  get isAttendanceComplete(): boolean {
    return this.isCheckedIn && this.isCheckedOut;
  }

  async onAttendanceAction(): Promise<void> {
    if (this.isAttendanceComplete) {
      this.swalService.warning('Peringatan', 'Anda sudah menyelesaikan absensi hari ini');
      return;
    }

    const action = this.isCheckedIn ? 'Check Out' : 'Check In';
    const confirmed = await this.swalService.confirm(
      `Konfirmasi ${action}`,
      `Apakah Anda yakin ingin melakukan ${action}?`,
      'Ya',
      'Batal'
    );
    
    if (confirmed) {
      this.performAttendanceAction();
    }
  }

  private readonly UBP_LAT = -6.3262;
  private readonly UBP_LNG = 107.2974;
  private readonly MAX_DISTANCE_METERS = 600; // Radius geofence 600 meter (400m + 200m toleransi GPS/luas area)

  private getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Radius bumi dalam meter
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private async performAttendanceAction(): Promise<void> {
    const loading = await this.loadingCtrl.create({
      message: 'Mendapatkan lokasi...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const position = await this.getCurrentPosition();
      const { latitude, longitude } = position.coords;

      // Geofence check
      const distance = this.getDistance(latitude, longitude, this.UBP_LAT, this.UBP_LNG);
      if (distance > this.MAX_DISTANCE_METERS) {
        await loading.dismiss();
        
        // Show informative alert that user is outside campus area using themed swalService
        await this.swalService.error(
          'Di Luar Area Kampus',
          `Maaf, Anda harus berada di kawasan Kampus UBP Karawang untuk melakukan absensi.\n\nJarak Anda: ${Math.round(distance)} meter\nBatas Maksimal: ${this.MAX_DISTANCE_METERS} meter.`
        );
        return;
      }

      loading.message = this.isCheckedIn ? 'Memproses Check Out...' : 'Memproses Check In...';

      let response;
      if (!this.isCheckedIn) {
        response = await this.apiService.checkIn(latitude, longitude);
      } else {
        response = await this.apiService.checkOut(latitude, longitude);
      }

      if (response.success) {
        this.todayAttendance = response.data;
        this.isCheckedIn = !!this.todayAttendance?.check_in_time;
        this.isCheckedOut = !!this.todayAttendance?.check_out_time;

        const action = this.isCheckedOut ? 'Check Out' : 'Check In';
        await this.swalService.success('Absensi Sukses', `${action} berhasil dilakukan!`);
      } else {
        await this.swalService.error('Gagal Absen', response.message || 'Gagal melakukan absensi');
      }
    } catch (error: any) {
      console.error('Attendance error:', error);
      let msg = 'Terjadi kesalahan saat melakukan absensi';
      if (error.code === 1) {
        msg = 'Izin lokasi ditolak. Mohon aktifkan GPS Anda.';
      } else if (error.code === 2) {
        msg = 'Lokasi tidak tersedia. Mohon periksa GPS Anda.';
      } else if (error.code === 3) {
        msg = 'Waktu mendapatkan lokasi habis. Coba lagi.';
      } else if (error.response?.data?.message) {
        msg = error.response.data.message;
      }
      await this.swalService.error('Error', msg);
    } finally {
      await loading.dismiss();
    }
  }

  private async getCurrentPosition(): Promise<{coords: {latitude: number, longitude: number}}> {
    try {
      try {
        const permissions = await Geolocation.requestPermissions();
        if (permissions.location !== 'granted') {
          throw new Error('Izin lokasi ditolak. Mohon aktifkan izin lokasi di pengaturan aplikasi.');
        }
      } catch (permError: any) {
        if (!permError.message?.includes('Not implemented on web')) {
          throw permError;
        }
      }
      
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      });
      
      return {
        coords: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        }
      };
    } catch (error: any) {
      console.error('Geolocation Error:', error);
      if (error.message && error.message.includes('Location services are not enabled')) {
        throw new Error('GPS tidak aktif. Mohon nyalakan GPS / Lokasi pada perangkat Anda.');
      }
      throw new Error(error.message || 'Gagal mendapatkan lokasi');
    }
  }

  formatDate(timeStr: string | null | undefined): string {
    if (!timeStr) return '-';
    if (timeStr.includes('T')) {
      const dateObj = new Date(timeStr);
      if (!isNaN(dateObj.getTime())) {
        return dateObj.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
      }
    }
    // If the API returns just 'HH:mm:ss', fallback to current date or todayAttendance date
    if (this.todayAttendance && this.todayAttendance.date) {
        const d = new Date(this.todayAttendance.date);
        if (!isNaN(d.getTime())) return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    return this.currentDate;
  }

  formatTime(timeStr: string | null | undefined): string {
    if (!timeStr) return '--:--';
    if (timeStr.includes('T')) {
      const dateObj = new Date(timeStr);
      if (!isNaN(dateObj.getTime())) {
        return dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
      }
    }
    // Handle 'HH:mm:ss'
    const timePart = timeStr.includes(' ') ? timeStr.split(' ')[1] : timeStr;
    const parts = timePart.split(':');
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}`;
    }
    return timeStr;
  }

  async onLogout(): Promise<void> {
    const confirmed = await this.swalService.confirm(
      'Konfirmasi Logout',
      'Apakah Anda yakin ingin keluar dari aplikasi?',
      'Keluar',
      'Batal'
    );

    if (confirmed) {
      const loading = await this.loadingCtrl.create({
        message: 'Logging out...',
        spinner: 'crescent'
      });
      await loading.present();

      try {
        await this.authService.logout();
        this.router.navigateByUrl('/login', { replaceUrl: true });
      } finally {
        await loading.dismiss();
      }
    }
  }

  navigateTo(path: string): void {
    this.router.navigateByUrl(path);
  }

  navigateToApprovals(segment: 'leaves' | 'overtimes'): void {
    this.router.navigate(['/approvals'], { queryParams: { segment } });
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }

  async doRefresh(event: any): Promise<void> {
    await this.loadDashboard();
    event.target.complete();
  }
}

