import {AsyncPipe} from '@angular/common';
import {Component} from '@angular/core';
import {NavigationEnd, Router, RouterOutlet, RouterLink} from '@angular/router';
import {catchError, filter, finalize, map, Observable, of, tap} from 'rxjs';
import {SessionService} from '../../../../../core/services/session.service';
import {ModuleService} from '../../../../../core/services/module.service';
import {ModuleDto} from '../../../../../core/dto/module.dto';
import {CourseService} from '../../../../../core/services/course.service';
import {courseeDto} from '../../../../../core/dto/course.dto';
import {ProgressDto} from '../../../../../core/dto/progress.dto';
import {AddCourseRequestDto} from '../../../../../core/dto/add-course.dto';

@Component({
  selector: 'app-home-admin',
  imports: [
    RouterOutlet,
    RouterLink,
    AsyncPipe
  ],
  templateUrl: './home-admin.component.html',
  styleUrl: './home-admin.component.scss'
})
export class HomeAdminComponent {

  public openSection: string | null = null;
  public fullNameUser: string;
  public showTitle = false;
  public modules$!: Observable<ModuleDto[]>;
  public courses$: Observable<courseeDto[]> = of([]);
  public selectedModuleId: number | null = null;
  public selectedModuleName: string | null = null;
  public selectedCourseId: number | null = null;
  public progressByCourse: Record<number, string | null> = {};
  public loadingCourseId: number | null = null;
  public statusProgress: string | null | undefined;
  public isAdmin: boolean = false;
  public addingCourseForModule: number | null = null;
  public editingCourseId: number | null = null;

  constructor(
    private readonly router: Router,
    private readonly sessionService: SessionService,
    private readonly moduleService: ModuleService,
    private readonly courseService: CourseService
  ) {
    this.fullNameUser = this.sessionService.getFullNameUser();
    this.isAdmin = this.sessionService.isAdmin();

    this.modules$ = this.moduleService.getFindAllModules().pipe(
      map(res => res.detail ?? []),
      catchError(() => of([]))
    );

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.showTitle = event.url === '/' || event.url === '/home';
    });
  }

  public toggleModule(module: ModuleDto): void {
    if (this.selectedModuleId === module.id) {
      this.selectedModuleId = null;
      this.selectedModuleName = null;
      this.courses$ = of([]);
      return;
    }
    this.selectModule(module);
  }

  private selectModule(module: ModuleDto): void {
    this.selectedModuleId = module.id;
    this.selectedModuleName = module.nombre;
    this.selectedCourseId = null;
    this.progressByCourse = {};
    this.courses$ = this.courseService.getCoursesByModule(module.id).pipe(
      map(res => res.detail ?? []),
      catchError(() => of([]))
    );
  }

  public openAddCourse(module: ModuleDto): void {
    if (!this.isAdmin) {
      return;
    }
    const name = window.prompt('Nombre del curso:');
    if (!name || !name.trim()) {
      return;
    }
    const description = window.prompt('Descripción del curso:') ?? '';
    const dto: AddCourseRequestDto = {
      name: name.trim(),
      description: description.trim(),
      moduleId: module.id
    };
    this.addingCourseForModule = module.id;
    this.courseService.addCourse(dto).pipe(
      finalize(() => this.addingCourseForModule = null)
    ).subscribe({
      next: () => {
        // refrescar cursos del módulo actual
        if (this.selectedModuleId === module.id) {
          this.selectModule(module);
        }
      },
      error: () => {
        // opcional: manejar error
      }
    });
  }

  public openEditCourse(course: courseeDto): void {
    if (!this.isAdmin) {
      return;
    }
    const name = window.prompt('Nuevo nombre del curso:', course.name);
    if (!name || !name.trim()) {
      return;
    }
    const description = window.prompt('Nueva descripción:', course.description ?? '') ?? '';

    const dto = {
      id: course.id,
      name: name.trim(),
      description: description.trim(),
      moduleId: this.selectedModuleId
    };

    this.editingCourseId = course.id;
    this.courseService.editCourse(dto).pipe(
      finalize(() => this.editingCourseId = null)
    ).subscribe({
      next: () => {
        if (this.selectedModuleId) {
          this.selectModule({ id: this.selectedModuleId, nombre: this.selectedModuleName || '' } as ModuleDto);
        }
      },
      error: () => {
        // opcional: manejar error
      }
    });
  }

  public selectCourse(course: courseeDto): void {
    this.selectedCourseId = course.id;

    const cached = this.progressByCourse[course.id];
    if (cached !== undefined) return;

    const userId = this.sessionService.getUserId();
    if (userId == null) return;

    const isAdmin = this.sessionService.isAdmin();
    if (!isAdmin) {
    }

    this.loadingCourseId = course.id;

    this.courseService.getProgressCourse(userId, course.id)
      .pipe(finalize(() => (this.loadingCourseId = null)))
      .subscribe({
        next: (res) => {
          const status = this.normalizeStatus(res.detail?.status ?? null);
          this.progressByCourse[course.id] = status;
        },
        error: () => this.progressByCourse[course.id] = null
      });
  }

  public startCourse(course: courseeDto): void {
    const userId = this.sessionService.getUserId();
    if (userId == null) return;
    this.loadingCourseId = course.id;
    this.progressByCourse[course.id] = 'INICIADO';
    this.courseService.startCourse({ userId, courseId: course.id, status: 'INICIADO' }).pipe(
      tap(() => this.progressByCourse[course.id] = 'INICIADO'),
      catchError(() => {
        this.progressByCourse[course.id] = null;
        return of(null as unknown as ProgressDto);
      }),
      finalize(() => this.loadingCourseId = null)
    ).subscribe();
  }


  public updateProgress(courseId: number, status: 'INICIADO' | 'COMPLETADO'): void {
    const userId = this.sessionService.getUserId();
    if (userId == null) return;

    this.loadingCourseId = courseId;
    this.progressByCourse[courseId] = status;

    this.courseService.updateProgressCourse({ userId, courseId, status }).pipe(
      tap(res => this.progressByCourse[courseId] = this.normalizeStatus(res.detail?.status || status)),
      catchError(() => of(null as unknown as ProgressDto)),
      finalize(() => this.loadingCourseId = null)
    ).subscribe();
  }

  private normalizeStatus(status: string | null): 'INICIADO' | 'COMPLETADO' | null {
    if (!status) {
      return null;
    }
    const s = String(status).toUpperCase();
    if (s.includes('INICIADO')) return 'INICIADO';
    if (s.includes('COMPLETADO') || s.includes('TERMINADO') || s.includes('FINALIZADO')) return 'COMPLETADO';
    return null;
  }


  public toggleSection(section: string): void {
    this.openSection = this.openSection === section ? null : section;
  }

  public closedSession(): void {
    this.sessionService.clearSession();
    this.sessionService.setAuthenticated(false);
  }

  public logout(): void {
    this.closedSession();
    this.router.navigate(['/autenticacion']);
  }

}
