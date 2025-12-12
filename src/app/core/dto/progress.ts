export interface UpdateProgressRequestDto {
  userId: number;
  courseId: number;
  status: 'INICIADO' | 'COMPLETADO';
}
