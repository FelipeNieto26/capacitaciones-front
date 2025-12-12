import {Injectable} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {GenericResponseDto} from '../dto/controller.dto';
import {courseeDto} from '../dto/course.dto';
import {EditCourseRequestDto} from '../dto/edit-course.dto';
import {environment} from '../../../environments/environments';
import {ProgressDto} from '../dto/progress.dto';
import {UpdateProgressRequestDto} from '../dto/progress';
import {AddCourseRequestDto} from '../dto/add-course.dto';

@Injectable({
  providedIn: 'root'
})
export class CourseService {

  constructor(private http: HttpClient) {
  }

  public getCoursesByModule(
    moduleId: number,
  ): Observable<GenericResponseDto<Array<courseeDto>>> {
    let params = new HttpParams();
    if (moduleId !== null && moduleId !== undefined) {
      params = params.set('moduleId', moduleId);
    }
    return this.http.get<GenericResponseDto<Array<courseeDto>>>
    (`${environment.adminUrl}/consultar-cursos`, {params});
  }

  public getProgressCourse(userId: number, courseId: number)
    : Observable<GenericResponseDto<ProgressDto>> {

    let params = new HttpParams();

    if (userId !== null && userId !== undefined) {
      params = params.set('userId', userId);
    }

    if (courseId !== null && courseId !== undefined) {
      params = params.set('courseId', courseId);
    }

    return this.http.get<GenericResponseDto<ProgressDto>>(
      `${environment.adminUrl}/progress`,
      {params}
    );
  }

  public updateProgressCourse(dto: UpdateProgressRequestDto)
    : Observable<GenericResponseDto<ProgressDto>> {

    return this.http.patch<GenericResponseDto<ProgressDto>>(
      `${environment.adminUrl}/actualizar-estado`,
      dto
    );
  }

  public addCourse(dto: AddCourseRequestDto): Observable<string> {
    return this.http.post(
      `${environment.adminUrl}/agregar-curso`,
      dto,
      {responseType: 'text'}
    );
  }

  public editCourse(dto: EditCourseRequestDto): Observable<string> {
    return this.http.patch(
      `${environment.adminUrl}/editar-curso`,
      dto,
      {responseType: 'text'}
    );
  }

  public getUserProgress(userId: number): Observable<GenericResponseDto<any[]>> {
    let params = new HttpParams();
    params = params.set('userId', userId);
    return this.http.get<GenericResponseDto<any[]>>(
      `${environment.adminUrl}/progreso-usuario`,
      {params}
    );
  }

  public startCourse(dto: UpdateProgressRequestDto): Observable<string> {
    return this.http.post(
      `${environment.adminUrl}/iniciar-curso`,
      dto,
      {responseType: 'text'}
    );
  }

}
