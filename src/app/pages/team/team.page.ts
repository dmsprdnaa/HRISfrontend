import { Component, OnInit } from '@angular/core';
import axios from 'axios';
import { environment } from '../../../environments/environment';
import { ThemeService } from '../../services/theme.service';
import { SwalService } from '../../services/swal.service';
import { AuthService } from '../../services/auth.service';

interface TeamMember {
  id: number;
  name: string;
  email: string;
  position?: { name?: string } | null;
  department?: { name?: string } | null;
  today_attendance?: {
    status: string;
    check_in_time: string | null;
  } | null;
}

@Component({
  selector: 'app-team',
  templateUrl: './team.page.html',
  styleUrls: ['./team.page.scss'],
  standalone: false,
})
export class TeamPage implements OnInit {
  teamMembers: TeamMember[] = [];
  isLoading = false;
  managerName = '';

  private apiUrl = environment.apiUrl;

  constructor(
    public themeService: ThemeService,
    private swalService: SwalService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    const user = this.authService.getUser();
    this.managerName = user?.name || '';
    this.loadTeam();
  }

  ionViewWillEnter() {
    this.loadTeam();
  }

  async loadTeam() {
    this.isLoading = true;
    try {
      const response = await axios.get(`${this.apiUrl}/attendances/team`);
      this.teamMembers = response.data.data || [];
    } catch (error: any) {
      console.error('Failed to load team:', error);
      this.swalService.error('Error', 'Gagal memuat data tim');
      this.teamMembers = [];
    } finally {
      this.isLoading = false;
    }
  }

  async handleRefresh(event: any) {
    await this.loadTeam();
    event.target.complete();
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
