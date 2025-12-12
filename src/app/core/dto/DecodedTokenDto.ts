/**
 * Dto para moldear los campos que se encuentran en el jwt
 */
export interface DecodedTokenDto {

  /**
   * Nick del usuario
   */
  sub: string;

  /**
   * Nombre del usuario
   */
  nombre: string;


}
