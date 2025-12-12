import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin, map, catchError, of, switchMap } from 'rxjs';
import { CourseService } from '../../../../../core/services/course.service';
import { SessionService } from '../../../../../core/services/session.service';
import { ModuleService } from '../../../../../core/services/module.service';
import { ModuleDto } from '../../../../../core/dto/module.dto';

interface ProgressView {
  courseId: number;
  courseName?: string;
  moduleName?: string;
  status: string | null;
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  public loading = false;
  public error: string | null = null;
  public progresses: ProgressView[] = [];
  private courseMap: Record<number, { name: string; moduleName: string }> = {};

  constructor(
    private readonly courseService: CourseService,
    private readonly sessionService: SessionService,
    private readonly moduleService: ModuleService
  ) {}

  ngOnInit(): void {
    const userId = this.sessionService.getUserId();
    if (!userId) {
      this.error = 'No hay usuario autenticado.';
      return;
    }
    this.fetchProgress(userId);
  }

  private fetchProgress(userId: number): void {
    this.loading = true;
    this.error = null;
    forkJoin({
      progress: this.courseService.getUserProgress(userId),
      courseMap: this.buildCourseMap()
    }).subscribe({
      next: ({ progress, courseMap }) => {
        this.courseMap = courseMap;
        const detail = progress?.detail ?? [];
        this.progresses = detail.map((p: any) => {
          const courseId = p.courseId ?? p.id ?? 0;
          const meta = this.courseMap[courseId];
          return {
            courseId,
            courseName: meta?.name ?? p.courseName ?? p.name ?? 'Curso',
            moduleName: meta?.moduleName ?? p.moduleName ?? 'Módulo',
            status: p.status ?? null
          };
        });
      },
      error: () => this.error = 'No se pudo obtener el historial.',
      complete: () => this.loading = false
    });
  }

  private buildCourseMap() {
    return this.moduleService.getFindAllModules().pipe(
      map(res => res.detail ?? [] as ModuleDto[]),
      switchMap((modules) => {
        if (!modules.length) {
          return of([] as { id: number; name: string; moduleName: string }[]);
        }
        const calls = modules.map(m =>
          this.courseService.getCoursesByModule(m.id).pipe(
            map(res => (res.detail ?? []).map(c => ({
              id: c.id,
              name: c.name,
              moduleName: m.nombre
            })))
          )
        );
        return forkJoin(calls).pipe(
          map(list => list.flat())
        );
      }),
      map(list => {
        const mapObj: Record<number, { name: string; moduleName: string }> = {};
        list.forEach(c => mapObj[c.id] = { name: c.name, moduleName: c.moduleName });
        return mapObj;
      }),
      catchError(() => of({} as Record<number, { name: string; moduleName: string }>))
    );
  }

  public completedCount(): number {
    return this.progresses.filter(p => (p.status ?? '').toUpperCase().includes('COMPLET')).length;
  }

  public badges(): number[] {
    const count = this.completedCount();
    return Array.from({length: count}, (_, i) => i);
  }
}

